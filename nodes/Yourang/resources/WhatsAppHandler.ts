import { IDataObject, NodeOperationError } from 'n8n-workflow';
import { BaseResourceHandler } from './BaseResourceHandler';

/**
 * Handler for WhatsApp resource operations
 */
export class WhatsAppHandler extends BaseResourceHandler {
	async execute(operation: string, itemIndex: number): Promise<IDataObject> {
		switch (operation) {
			case 'getConversations':
				return this.getConversations(itemIndex);
			case 'getMessages':
				return this.getMessages(itemIndex);
			case 'getTemplates':
				return this.getTemplates(itemIndex);
			case 'sendTemplate':
				return this.sendTemplate(itemIndex);
			case 'sendText':
				return this.sendText(itemIndex);
			default:
				throw new NodeOperationError(this.context.getNode(), `Unknown operation: ${operation}`);
		}
	}

	private async getConversations(itemIndex: number): Promise<IDataObject> {
		const { limit } = this.getPaginationParams(itemIndex);
		const filters = this.getParameter<IDataObject>('conversationFilters', itemIndex, {});

		return this.httpRequestCursor({
			url: `${this.baseUrl}/whatsapp/conversations`,
			qs: { ...filters, updated_since: this.toApiDateTime(filters.updated_since) },
			pageSize: 500,
			limit,
		});
	}

	private async getMessages(itemIndex: number): Promise<IDataObject> {
		const { limit } = this.getPaginationParams(itemIndex);
		const filters = this.getParameter<IDataObject>('messageFilters', itemIndex, {});

		return this.httpRequestCursor({
			url: `${this.baseUrl}/whatsapp/messages`,
			qs: { ...filters, since: this.toApiDateTime(filters.since) },
			pageSize: 500,
			limit,
		});
	}

	private async getTemplates(itemIndex: number): Promise<IDataObject> {
		const { returnAll, limit } = this.getPaginationParams(itemIndex);
		const qs = this.buildQueryParams(
			this.getParameter<IDataObject>('templateFilters', itemIndex, {}),
		);
		const url = `${this.baseUrl}/whatsapp/templates`;

		if (returnAll) return this.httpRequestAll({ url, qs, pageSize: 500 });
		return this.httpRequest({ method: 'GET', url, qs: { ...qs, limit } });
	}

	private async sendText(itemIndex: number): Promise<IDataObject> {
		const byConversation = this.getParameter<string>('sendTo', itemIndex) === 'conversation';
		const options = this.getParameter<IDataObject>('sendOptions', itemIndex, {});
		const body = this.buildBody(
			[
				{ param: 'text', required: true },
				byConversation
					? { param: 'conversationId', bodyKey: 'conversation_id', required: true }
					: { param: 'toPhone', bodyKey: 'to_phone', required: true },
			],
			itemIndex,
		);
		// A conversation already names the number it is on, so the API refuses both
		if (!byConversation && options.from_number) body.from_number = options.from_number;

		return this.send('text', body, options);
	}

	private async sendTemplate(itemIndex: number): Promise<IDataObject> {
		const options = this.getParameter<IDataObject>('sendOptions', itemIndex, {});
		const body = this.buildBody(
			[
				{ param: 'toPhone', bodyKey: 'to_phone', required: true },
				{ param: 'templateName', bodyKey: 'template_name', required: true },
				{ param: 'templateLanguage', bodyKey: 'template_language', required: true },
			],
			itemIndex,
		);
		const parameters = this.parseJson(
			this.getParameter('templateParameters', itemIndex, '[]'),
			'Template Parameters',
		);
		if (parameters && Object.keys(parameters).length > 0) body.template_parameters = parameters;
		if (options.from_number) body.from_number = options.from_number;

		return this.send('template', body, options);
	}

	private async send(kind: string, body: IDataObject, options: IDataObject): Promise<IDataObject> {
		return this.httpRequest({
			method: 'POST',
			url: `${this.baseUrl}/whatsapp/messages/${kind}`,
			body,
			headers: options.idempotencyKey ? { 'Idempotency-Key': options.idempotencyKey } : undefined,
		});
	}
}
