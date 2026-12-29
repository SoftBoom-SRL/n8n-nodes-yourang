import { IDataObject, NodeOperationError } from 'n8n-workflow';
import { BaseResourceHandler } from './BaseResourceHandler';

/**
 * Handler for Report resource operations
 */
export class ReportHandler extends BaseResourceHandler {
	async execute(operation: string, itemIndex: number): Promise<IDataObject> {
		if (operation !== 'get') {
			throw new NodeOperationError(this.context.getNode(), `Unknown operation: ${operation}`);
		}

		const period = this.getParameter<string>('period', itemIndex);
		const date = (name: string) => this.extractDate(this.getParameter<string>(name, itemIndex, ''));
		const qs: IDataObject = { period };

		if (period === 'custom') {
			qs.start_date = date('startDate');
			qs.end_date = date('endDate');
		} else if (period !== 'all_time') {
			qs.reference_date = date('referenceDate');
		}

		const agentIds = this.getParameter<string>('agentIds', itemIndex, '')
			.split(',')
			.map((id) => id.trim())
			.filter(Boolean);
		if (agentIds.length > 0) qs.agent_ids = agentIds;

		return this.httpRequest({
			method: 'GET',
			url: `${this.baseUrl}/report`,
			qs: this.buildQueryParams(qs),
		});
	}
}
