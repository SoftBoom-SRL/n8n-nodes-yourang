import { IDataObject, NodeOperationError } from 'n8n-workflow';
import { BaseResourceHandler } from './BaseResourceHandler';

/**
 * Handler for Call History resource operations
 */
export class CallHistoryHandler extends BaseResourceHandler {
	/**
	 * Execute a Call History operation
	 */
	async execute(operation: string, itemIndex: number): Promise<IDataObject> {
		switch (operation) {
			case 'get':
				return this.getCall(itemIndex);
			case 'getAll':
				return this.getAllCalls(itemIndex);
			case 'getTranscript':
				return this.getTranscript(itemIndex);
			case 'getReasons':
				return this.httpRequest({ method: 'GET', url: `${this.baseUrl}/call-history/reasons` });
			case 'getSummary':
				return this.getSummary(itemIndex);
			default:
				throw new NodeOperationError(this.context.getNode(), `Unknown operation: ${operation}`);
		}
	}

	/**
	 * Get a single call by ID
	 */
	private async getCall(itemIndex: number): Promise<IDataObject> {
		const callId = this.getParameter<string>('callId', itemIndex);

		return this.httpRequest({
			method: 'GET',
			url: `${this.baseUrl}/call-history/${callId}`,
		});
	}

	/**
	 * Get all calls with filters
	 */
	private async getAllCalls(itemIndex: number): Promise<IDataObject> {
		const { returnAll, limit } = this.getPaginationParams(itemIndex);
		const filters = this.getParameter<IDataObject>('filters', itemIndex, {});

		const qs = this.buildQueryParams({
			sort: filters.sort,
			call_status: filters.call_status,
			is_outbound: filters.is_outbound,
			phone_number: filters.phone_number,
			contact_id: filters.contact_id,
			from_number: filters.from_number,
			to_number: filters.to_number,
			created_after: this.toApiDateTime(filters.created_after),
		});

		if (returnAll) {
			return this.httpRequestAll({ url: `${this.baseUrl}/call-history`, qs, pageSize: 500 });
		}

		return this.httpRequest({
			method: 'GET',
			url: `${this.baseUrl}/call-history`,
			qs: { ...qs, limit },
		});
	}

	/**
	 * Get call transcript
	 */
	private async getTranscript(itemIndex: number): Promise<IDataObject> {
		const callId = this.getParameter<string>('callId', itemIndex);

		return this.httpRequest({
			method: 'GET',
			url: `${this.baseUrl}/call-history/${callId}/transcript`,
		});
	}

	/**
	 * Get call AI summary
	 */
	private async getSummary(itemIndex: number): Promise<IDataObject> {
		const callId = this.getParameter<string>('callId', itemIndex);

		return this.httpRequest({
			method: 'GET',
			url: `${this.baseUrl}/call-history/${callId}/summary`,
		});
	}
}
