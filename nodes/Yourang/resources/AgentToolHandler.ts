import { IDataObject, NodeOperationError } from 'n8n-workflow';
import { BaseResourceHandler } from './BaseResourceHandler';

export class AgentToolHandler extends BaseResourceHandler {
	async execute(operation: string, itemIndex: number): Promise<IDataObject> {
		if (operation === 'getAll') {
			const agentId = this.getParameter<string>('agentId', itemIndex);

			return await this.httpRequest({
				method: 'GET',
				url: `${this.baseUrl}/agents/${agentId}/tools`,
			});
		} else if (operation === 'get') {
			const agentId = this.getParameter<string>('agentId', itemIndex);
			const toolName = this.getParameter<string>('toolName', itemIndex);

			return await this.httpRequest({
				method: 'GET',
				url: `${this.baseUrl}/agents/${agentId}/tools/${toolName}`,
			});
		} else if (operation === 'update') {
			const agentId = this.getParameter<string>('agentId', itemIndex);
			const toolName = this.getParameter<string>('toolName', itemIndex);

			// Define fields for each tool
			const toolFieldsMap: Record<
				string,
				Array<{ param: string; bodyKey?: string; required?: boolean }>
			> = {
				'make-reservation': [
					{ param: 'is_enabled' },
					{ param: 'send_sms' },
					{ param: 'allow_overlapping_reservations' },
					{ param: 'include_guests' },
					{ param: 'sms_text' },
					{ param: 'reservation_duration_minutes' },
					{ param: 'reservation_hours' },
					{ param: 'default_checkin_time' },
					{ param: 'default_checkout_time' },
				],
				'transfer-to-operator': [{ param: 'is_enabled' }, { param: 'available_hours' }],
				'transfer-to-phone': [
					{ param: 'is_enabled' },
					{ param: 'phone_destinations' },
					{ param: 'transfer_message' },
				],
			};

			// Node version 1.1 sends only the fields chosen in "Update Fields".
			// Place Order arrived later, so it works this way in every version.
			if (toolName === 'place-order' || this.context.getNode().typeVersion >= 1.1) {
				return this.httpRequest({
					method: 'PATCH',
					url: `${this.baseUrl}/agents/${agentId}/tools/${toolName}`,
					body: this.buildUpdateBody(itemIndex),
				});
			}

			const fields = toolFieldsMap[toolName] || [{ param: 'is_enabled' }];
			const body = this.buildBody(fields, itemIndex);

			// buildBody leaves out false. These two are on by default, so false was chosen.
			for (const param of ['is_enabled', 'send_sms']) {
				if (this.getParameter<unknown>(param, itemIndex, '') === false) body[param] = false;
			}

			// Transform UI structures to API expected format
			if (toolName === 'make-reservation') {
				const scheduleUi = this.getParameter<IDataObject>('reservation_hours_ui', itemIndex, {});
				if (scheduleUi.scheduleValues) {
					body.reservation_hours = this.transformSchedule(
						scheduleUi.scheduleValues as IDataObject[],
					);
				}
			} else if (toolName === 'transfer-to-operator') {
				const scheduleUi = this.getParameter<IDataObject>('available_hours_ui', itemIndex, {});
				if (scheduleUi.scheduleValues) {
					body.available_hours = this.transformSchedule(scheduleUi.scheduleValues as IDataObject[]);
				}
				const departments = this.parseDepartments(
					this.getParameter('enabled_departments', itemIndex, '[]'),
				);
				if (departments.length > 0) body.enabled_departments = departments;
			} else if (toolName === 'transfer-to-phone') {
				const destinationsUi = this.getParameter<IDataObject>(
					'phone_destinations_ui',
					itemIndex,
					{},
				);
				if (destinationsUi.destinationValues) {
					body.phone_destinations = this.transformDestinations(
						destinationsUi.destinationValues as IDataObject[],
					);
				}
			}

			return await this.httpRequest({
				method: 'PATCH',
				url: `${this.baseUrl}/agents/${agentId}/tools/${toolName}`,
				body,
			});
		}

		throw new NodeOperationError(this.context.getNode(), `Unknown operation: ${operation}`);
	}

	/**
	 * Build the body from "Update Fields": what is not there stays as it is
	 */
	private buildUpdateBody(itemIndex: number): IDataObject {
		const {
			reservation_hours_ui,
			available_hours_ui,
			phone_destinations_ui,
			enabled_departments,
			reservation_custom_fields,
			...body
		} = this.getParameter<IDataObject>('updateFields', itemIndex, {});

		const values = (collection: unknown, key: string) =>
			((collection as IDataObject)?.[key] ?? []) as IDataObject[];

		if (reservation_hours_ui) {
			body.reservation_hours = this.transformSchedule(
				values(reservation_hours_ui, 'scheduleValues'),
			);
		}
		if (available_hours_ui) {
			body.available_hours = this.transformSchedule(values(available_hours_ui, 'scheduleValues'));
		}
		if (phone_destinations_ui) {
			body.phone_destinations = this.transformDestinations(
				values(phone_destinations_ui, 'destinationValues'),
			);
		}
		if (enabled_departments !== undefined) {
			body.enabled_departments = this.parseDepartments(enabled_departments);
		}
		if (reservation_custom_fields) {
			body.custom_fields = values(reservation_custom_fields, 'field');
		}

		if (Object.keys(body).length === 0) {
			throw new NodeOperationError(
				this.context.getNode(),
				'Add at least one field in Update Fields',
			);
		}
		return body;
	}

	private parseDepartments(value: unknown): string[] {
		const departments = this.parseJson(value, 'Enabled Departments') ?? [];
		if (!Array.isArray(departments)) {
			throw new NodeOperationError(
				this.context.getNode(),
				'Enabled Departments must be a JSON array of department IDs',
			);
		}
		return departments;
	}

	/**
	 * Transform n8n schedule collection to API dictionary format
	 * From: [{ day: 'monday', ranges: '09:00 - 12:00, 14:00 - 18:00' }]
	 * To: { "monday": ["09:00 - 12:00", "14:00 - 18:00"] }
	 */
	private transformSchedule(scheduleItems: IDataObject[]): Record<string, string[] | string> {
		const result: Record<string, string[] | string> = {};
		for (const item of scheduleItems) {
			if (item.day) {
				const day = item.day as string;
				const mode = (item.mode as string) || 'hours';

				if (mode === 'open') {
					result[day] = 'Open all day';
				} else if (mode === 'closed') {
					result[day] = [];
				} else if (mode === 'hours' && item.ranges) {
					const ranges = (item.ranges as string)
						.split(',')
						.map((r) => r.trim().replace(/\s*-\s*/, ' - '))
						.filter((r) => r.length > 0);
					result[day] = ranges;
				}
			}
		}
		return result;
	}

	/**
	 * Transform n8n destinations collection to API list format
	 */
	private transformDestinations(destinationItems: IDataObject[]): IDataObject[] {
		return destinationItems.map((item) => {
			const destination: IDataObject = {
				name: item.name,
				phone_number: item.phone_number,
				description: item.description,
			};

			if ((item.available_hours_ui as IDataObject)?.scheduleValues) {
				destination.available_hours = this.transformSchedule(
					(item.available_hours_ui as IDataObject).scheduleValues as IDataObject[],
				);
			}

			return destination;
		});
	}
}
