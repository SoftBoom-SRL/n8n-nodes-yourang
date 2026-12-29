import { IDataObject, NodeOperationError } from 'n8n-workflow';
import { BaseResourceHandler } from './BaseResourceHandler';

/**
 * Handler for Event resource operations
 */
export class EventHandler extends BaseResourceHandler {
	/**
	 * Execute an Event operation
	 */
	async execute(operation: string, itemIndex: number): Promise<IDataObject> {
		switch (operation) {
			case 'create':
				return this.create(itemIndex);
			case 'get':
				return this.get(itemIndex);
			case 'getAll':
				return this.getAll(itemIndex);
			case 'getByDate':
				return this.getByDate(itemIndex);
			case 'update':
				return this.update(itemIndex);
			case 'updateStatus':
				return this.updateStatus(itemIndex);
			case 'delete':
				return this.delete(itemIndex);
			default:
				throw new NodeOperationError(this.context.getNode(), `Unknown operation: ${operation}`);
		}
	}

	/**
	 * Create an event. The API confirms it at once, without an availability check.
	 */
	private async create(itemIndex: number): Promise<IDataObject> {
		const body = this.buildBody(
			[
				{ param: 'summary', required: true },
				{ param: 'client_full_name', required: true },
				{ param: 'starting_date', required: true },
				{ param: 'ending_date', required: true },
			],
			itemIndex,
		);

		return this.httpRequest({
			method: 'POST',
			url: `${this.baseUrl}/events`,
			body: this.withAdditionalFields(body, itemIndex),
		});
	}

	/**
	 * Add the optional fields, the custom fields and the dates' timezone to a body
	 */
	private withAdditionalFields(body: IDataObject, itemIndex: number): IDataObject {
		const { custom_fields, party_size, ...fields } = this.getParameter<IDataObject>(
			'additionalFields',
			itemIndex,
			{},
		);
		const result: IDataObject = { ...body, ...this.buildQueryParams(fields) };

		const extras = this.buildQueryParams({
			party_size: party_size || undefined,
			custom_field_values: this.parseCustomFields(custom_fields),
		});
		if (Object.keys(extras).length > 0) result.extras = extras;

		for (const key of ['starting_date', 'ending_date']) {
			if (result[key]) result[key] = this.toApiDateTime(result[key]);
		}
		return result;
	}

	/**
	 * Get a single event by ID
	 */
	private async get(itemIndex: number): Promise<IDataObject> {
		const eventId = this.getParameter<string>('eventId', itemIndex);

		return this.httpRequest({
			method: 'GET',
			url: `${this.baseUrl}/events/${eventId}`,
		});
	}

	/**
	 * Get all events grouped by date
	 */
	private async getAll(itemIndex: number): Promise<IDataObject> {
		const startDate = this.getParameter<string>('startDate', itemIndex, '');
		const endDate = this.getParameter<string>('endDate', itemIndex, '');
		const eventsPerDay = this.getParameter<number>('eventsPerDay', itemIndex, 50);

		const qs = this.buildQueryParams({
			events_per_day: eventsPerDay,
			start_date: startDate ? this.extractDate(startDate) : undefined,
			end_date: endDate ? this.extractDate(endDate) : undefined,
		});

		return this.httpRequest({
			method: 'GET',
			url: `${this.baseUrl}/events`,
			qs,
		});
	}

	/**
	 * Get events for a specific date
	 */
	private async getByDate(itemIndex: number): Promise<IDataObject> {
		const targetDate = this.getParameter<string>('targetDate', itemIndex);
		const { returnAll, limit } = this.getPaginationParams(itemIndex);

		const qs = this.buildQueryParams({
			target_date: this.extractDate(targetDate),
			// API documents limit=-1 to return all records without pagination
			limit: returnAll ? -1 : limit,
		});

		return this.httpRequest({
			method: 'GET',
			url: `${this.baseUrl}/events/date`,
			qs,
		});
	}

	/**
	 * Update an event
	 */
	private async update(itemIndex: number): Promise<IDataObject> {
		const eventId = this.getParameter<string>('eventId', itemIndex);

		const body = this.buildBody(
			[
				{ param: 'client_full_name' },
				{ param: 'client_email' },
				{ param: 'client_phone_number' },
				{ param: 'details' },
				{ param: 'starting_date' },
				{ param: 'ending_date' },
				{ param: 'status' },
			],
			itemIndex,
		);

		return this.httpRequest({
			method: 'PATCH',
			url: `${this.baseUrl}/events/${eventId}`,
			body: this.withAdditionalFields(body, itemIndex),
		});
	}

	/**
	 * Update event status (approve/reject)
	 */
	private async updateStatus(itemIndex: number): Promise<IDataObject> {
		const eventId = this.getParameter<string>('eventId', itemIndex);
		const isApproved = this.getParameter<boolean>('isApproved', itemIndex);

		return this.httpRequest({
			method: 'PATCH',
			url: `${this.baseUrl}/events/${eventId}/status`,
			qs: { is_approved: isApproved },
		});
	}

	/**
	 * Delete an event
	 */
	private async delete(itemIndex: number): Promise<IDataObject> {
		const eventId = this.getParameter<string>('eventId', itemIndex);

		return this.httpRequest({
			method: 'DELETE',
			url: `${this.baseUrl}/events/${eventId}`,
		});
	}
}
