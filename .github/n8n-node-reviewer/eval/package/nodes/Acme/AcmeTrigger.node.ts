import type { IHookFunctions, INodeType, INodeTypeDescription, IWebhookFunctions, IWebhookResponseData, JsonObject } from 'n8n-workflow';
import { NodeApiError, NodeConnectionTypes } from 'n8n-workflow';

const HOOKS_URL = 'https://api.acme.example/v1/webhooks';

export class AcmeTrigger implements INodeType {
	description: INodeTypeDescription = {
		displayName: 'Acme Trigger',
		name: 'acmeTrigger',
		icon: { light: 'file:acme.svg', dark: 'file:acme.dark.svg' },
		group: ['trigger'],
		version: 1,
		subtitle: 'Invoice Paid',
		description: 'Starts the workflow when an Acme invoice is paid',
		defaults: { name: 'Acme Trigger' },
		inputs: [],
		outputs: [NodeConnectionTypes.Main],
		credentials: [{ name: 'acmeApi', required: true }],
		webhooks: [{ name: 'default', httpMethod: 'POST', responseMode: 'onReceived', path: 'webhook' }],
		properties: [],
	};

	webhookMethods = {
		default: {
			async checkExists(this: IHookFunctions): Promise<boolean> {
				const { hookId } = this.getWorkflowStaticData('node');
				if (!hookId) return false;
				try {
					await this.helpers.httpRequestWithAuthentication.call(this, 'acmeApi', { url: `${HOOKS_URL}/${hookId}` });
					return true;
				} catch (error) {
					this.logger.warn('Acme webhook not found', { error });
					return false;
				}
			},
			async create(this: IHookFunctions): Promise<boolean> {
				try {
					const hook = await this.helpers.httpRequestWithAuthentication.call(this, 'acmeApi', {
						method: 'POST',
						url: HOOKS_URL,
						body: { url: this.getNodeWebhookUrl('default'), event: 'invoice.paid' },
					});
					this.getWorkflowStaticData('node').hookId = hook.id;
					return true;
				} catch (error) {
					throw new NodeApiError(this.getNode(), error as JsonObject);
				}
			},
			async delete(this: IHookFunctions): Promise<boolean> {
				const data = this.getWorkflowStaticData('node');
				try {
					await this.helpers.httpRequestWithAuthentication.call(this, 'acmeApi', {
						method: 'DELETE',
						url: `${HOOKS_URL}/${data.hookId}`,
					});
				} catch (error) {
					throw new NodeApiError(this.getNode(), error as JsonObject);
				}
				delete data.hookId;
				return true;
			},
		},
	};

	async webhook(this: IWebhookFunctions): Promise<IWebhookResponseData> {
		return { workflowData: [this.helpers.returnJsonArray(this.getBodyData())] };
	}
}
