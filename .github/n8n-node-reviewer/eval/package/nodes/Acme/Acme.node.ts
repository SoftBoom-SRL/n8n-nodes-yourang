import type { IDataObject, IExecuteFunctions, IHttpRequestOptions, INodeExecutionData, INodeType, INodeTypeDescription, JsonObject } from 'n8n-workflow';
import { NodeApiError, NodeConnectionTypes, NodeOperationError, sleep } from 'n8n-workflow';

const BASE_URL = 'https://api.acme.example';

async function request(this: IExecuteFunctions, options: IHttpRequestOptions): Promise<IDataObject> {
	try {
		return (await this.helpers.httpRequestWithAuthentication.call(this, 'acmeApi', options)) as IDataObject;
	} catch (error) {
		throw new NodeApiError(this.getNode(), error as JsonObject);
	}
}

export class Acme implements INodeType {
	description: INodeTypeDescription = {
		displayName: 'Acme',
		name: 'acme',
		icon: { light: 'file:acme.svg', dark: 'file:acme.dark.svg' },
		group: [],
		version: [1, 2],
		subtitle: '={{$parameter["operation"] + ": " + $parameter["resource"]}}',
		description: 'Create and manage Acme invoices',
		defaults: { name: 'Acme' },
		inputs: [NodeConnectionTypes.Main],
		outputs: [NodeConnectionTypes.Main],
		usableAsTool: true,
		credentials: [{ name: 'acmeApi', required: true }],
		properties: [
			{
				displayName: 'Resource',
				name: 'resource',
				type: 'options',
				noDataExpression: true,
				options: [{ name: 'Invoice', value: 'invoice' }],
				default: 'invoice',
			},
			{
				displayName: 'Operation',
				name: 'operation',
				type: 'options',
				noDataExpression: true,
				displayOptions: { show: { resource: ['invoice'] } },
				options: [
					{ name: 'Create', value: 'create', action: 'Create invoice', description: 'Create a new invoice' },
					{ name: 'Delete', value: 'delete', action: 'Delete invoice', description: 'Delete an invoice permanently' },
					{ name: 'Export', value: 'export', action: 'Export invoice', description: 'Export an invoice to a file and wait until it is ready' },
					{ name: 'Get', value: 'get', action: 'Get invoice', description: 'Retrieve an invoice' },
				],
				default: 'get',
			},
			{
				displayName: 'Invoice ID',
				name: 'invoiceId',
				type: 'string',
				required: true,
				default: '',
				placeholder: 'e.g. inv_123',
				displayOptions: { show: { resource: ['invoice'], operation: ['export', 'get'] } },
				description: 'The invoice to read',
			},
			{
				displayName: 'Invoice ID',
				name: 'invoiceId',
				type: 'string',
				required: true,
				default: '',
				placeholder: 'e.g. inv_123',
				displayOptions: { show: { resource: ['invoice'], operation: ['delete'] } },
				description: 'The invoice to move to the archive, from where you can restore it',
			},
			{
				displayName: 'Customer Email',
				name: 'email',
				type: 'string',
				required: true,
				default: '',
				placeholder: 'e.g. nathan@example.com',
				displayOptions: { show: { resource: ['invoice'], operation: ['create'] } },
			},
		],
	};

	async execute(this: IExecuteFunctions): Promise<INodeExecutionData[][]> {
		const items = this.getInputData();
		const output: INodeExecutionData[] = [];
		for (let i = 0; i < items.length; i++) {
			try {
				const operation = this.getNodeParameter('operation', i) as string;
				if (operation === 'create') {
					const email = this.getNodeParameter('email', i) as string;
					if (!email.includes('@')) {
						throw new NodeOperationError(this.getNode(), "Indirizzo e-mail non valido nel campo 'Customer Email'", {
							itemIndex: i,
							description: 'Inserisci un indirizzo completo',
						});
					}
					const invoice = await request.call(this, { method: 'POST', url: `${BASE_URL}/v1/invoices`, body: { email } });
					output.push({ json: invoice, pairedItem: { item: i } });
					continue;
				}
				const id = encodeURIComponent(this.getNodeParameter('invoiceId', i) as string);
				if (operation === 'delete') {
					// The API removes the invoice for good and answers 204
					await request.call(this, { method: 'DELETE', url: `${BASE_URL}/v1/invoices/${id}` });
					output.push({ json: { deleted: true }, pairedItem: { item: i } });
				} else if (operation === 'export') {
					let job = await request.call(this, { method: 'POST', url: `${BASE_URL}/v1/invoices/${id}/export` });
					while (job.status === 'running') {
						await sleep(2000);
						job = await request.call(this, { url: job.status_url as string });
					}
					output.push({ json: job, pairedItem: { item: i } });
				} else {
					output.push({ json: await request.call(this, { url: `${BASE_URL}/v1/invoices/${id}` }), pairedItem: { item: i } });
				}
			} catch (error) {
				if (this.continueOnFail()) {
					output.push({ json: { error: (error as Error).message }, pairedItem: { item: i } });
					continue;
				}
				throw error instanceof NodeApiError ? error : new NodeOperationError(this.getNode(), error as Error, { itemIndex: i });
			}
		}
		return [output];
	}
}
