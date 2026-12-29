import { IDataObject, NodeOperationError } from 'n8n-workflow';
import { BaseResourceHandler } from './BaseResourceHandler';

export class AgentHandler extends BaseResourceHandler {
	async execute(operation: string, itemIndex: number): Promise<IDataObject> {
		if (operation === 'getAll') {
			const filters = this.getParameter<IDataObject>('filters', itemIndex, {});
			const agentType = filters.agent_type as string;

			const { returnAll, limit } = this.getPaginationParams(itemIndex);
			const qs = this.buildQueryParams({ agent_type: agentType });

			if (returnAll) {
				return this.httpRequestAll({ url: `${this.baseUrl}/agents`, qs, pageSize: 100 });
			}

			return await this.httpRequest({
				method: 'GET',
				url: `${this.baseUrl}/agents`,
				qs: { ...qs, limit },
			});
		} else if (operation === 'get') {
			const agentId = this.getParameter<string>('agentId', itemIndex);

			return await this.httpRequest({
				method: 'GET',
				url: `${this.baseUrl}/agents/${agentId}`,
			});
		} else if (operation === 'update') {
			return this.update(itemIndex);
		}

		throw new NodeOperationError(this.context.getNode(), `Unknown operation: ${operation}`);
	}

	/**
	 * Update an agent: only the fields added in "Update Fields" are changed
	 */
	private async update(itemIndex: number): Promise<IDataObject> {
		const agentId = this.getParameter<string>('agentId', itemIndex);
		const { conversation_style, supported_languages, ...fields } = this.getParameter<IDataObject>(
			'updateFields',
			itemIndex,
			{},
		);
		const body = this.buildQueryParams(fields);

		const languages = String(supported_languages ?? '')
			.split(',')
			.map((language) => language.trim())
			.filter(Boolean);
		if (languages.length > 0) body.supported_languages = languages;

		const style = (conversation_style as IDataObject)?.style;
		if (style) body.conversation_style = style;

		if (Object.keys(body).length === 0) {
			throw new NodeOperationError(
				this.context.getNode(),
				'Add at least one field with a value in Update Fields',
			);
		}

		return this.httpRequest({
			method: 'PATCH',
			url: `${this.baseUrl}/agents/${agentId}`,
			body,
		});
	}
}
