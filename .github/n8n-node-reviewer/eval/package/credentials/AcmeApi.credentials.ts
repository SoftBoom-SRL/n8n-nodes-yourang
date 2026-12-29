import type { IAuthenticateGeneric, ICredentialTestRequest, ICredentialType, INodeProperties } from 'n8n-workflow';

export class AcmeApi implements ICredentialType {
	name = 'acmeApi';
	displayName = 'Acme API';
	documentationUrl = 'https://github.com/acme/n8n-nodes-acme-invoices#readme';
	icon = { light: 'file:acme.svg', dark: 'file:acme.dark.svg' } as const;
	properties: INodeProperties[] = [
		{ displayName: 'API Key', name: 'apiKey', type: 'string', typeOptions: { password: true }, default: '' },
	];
	authenticate: IAuthenticateGeneric = {
		type: 'generic',
		properties: { headers: { Authorization: '=Bearer {{$credentials.apiKey}}' } },
	};
	test: ICredentialTestRequest = { request: { baseURL: 'https://api.acme.example', url: '/v1/me' } };
}
