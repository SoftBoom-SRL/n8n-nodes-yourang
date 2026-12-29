import { IDataObject, NodeOperationError } from 'n8n-workflow';
import { BaseResourceHandler } from './BaseResourceHandler';

/**
 * Handler for Website Chat resource operations
 */
export class WebchatHandler extends BaseResourceHandler {
	async execute(operation: string, itemIndex: number): Promise<IDataObject> {
		const url = `${this.baseUrl}/webchat/conversations`;

		switch (operation) {
			case 'get': {
				const conversationId = this.getParameter<string>('webchatConversationId', itemIndex);
				return this.httpRequest({ method: 'GET', url: `${url}/${conversationId}` });
			}
			case 'getAll': {
				const { returnAll, limit } = this.getPaginationParams(itemIndex);
				const filters = this.getParameter<IDataObject>('filters', itemIndex, {});
				const qs = this.buildQueryParams({
					...filters,
					updated_since: this.toApiDateTime(filters.updated_since),
				});

				if (returnAll) return this.httpRequestAll({ url, qs, pageSize: 500 });
				return this.httpRequest({ method: 'GET', url, qs: { ...qs, limit } });
			}
			default:
				throw new NodeOperationError(this.context.getNode(), `Unknown operation: ${operation}`);
		}
	}
}
