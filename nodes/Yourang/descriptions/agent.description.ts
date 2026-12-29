import { INodeProperties } from 'n8n-workflow';

export const agentOperations: INodeProperties[] = [
	{
		displayName: 'Operation',
		name: 'operation',
		type: 'options',
		noDataExpression: true,
		displayOptions: {
			show: {
				resource: ['agent'],
			},
		},
		options: [
			{
				name: 'Get',
				value: 'get',
				description: 'Get details of a specific agent',
				action: 'Get an agent',
			},
			{
				name: 'Get Many',
				value: 'getAll',
				description: 'Get many agents for the authenticated organization',
				action: 'Get many agents',
			},
			{
				name: 'Update',
				value: 'update',
				description: 'Update the prompt, voice, languages or style of an agent',
				action: 'Update an agent',
			},
		],
		default: 'getAll',
	},
];

export const agentFields: INodeProperties[] = [
	{
		displayName: 'Agent ID',
		name: 'agentId',
		type: 'string',
		displayOptions: {
			show: {
				resource: ['agent'],
				operation: ['get', 'update'],
			},
		},
		default: '',
		required: true,
		description: 'The ID of the agent',
	},
	{
		displayName: 'Return All',
		name: 'returnAll',
		type: 'boolean',
		displayOptions: {
			show: {
				resource: ['agent'],
				operation: ['getAll'],
			},
		},
		default: false,
		description: 'Whether to return all results or only up to a given limit',
	},
	{
		displayName: 'Limit',
		name: 'limit',
		type: 'number',
		displayOptions: {
			show: {
				resource: ['agent'],
				operation: ['getAll'],
				returnAll: [false],
			},
		},
		typeOptions: {
			minValue: 1,
		},
		default: 50,
		description: 'Max number of results to return',
	},
	{
		displayName: 'Filters',
		name: 'filters',
		type: 'collection',
		placeholder: 'Add Filter',
		displayOptions: {
			show: {
				resource: ['agent'],
				operation: ['getAll'],
			},
		},
		default: {},
		options: [
			{
				displayName: 'Agent Type',
				name: 'agent_type',
				type: 'options',
				options: [
					{
						name: 'Inbound',
						value: 'inbound',
					},
					{
						name: 'Messaging',
						value: 'meta',
					},
					{
						name: 'Outbound',
						value: 'outbound',
					},
				],
				default: 'inbound',
				description: 'Filter agents by type',
			},
		],
	},
	{
		displayName: 'Update Fields',
		name: 'updateFields',
		type: 'collection',
		placeholder: 'Add Field',
		displayOptions: {
			show: {
				resource: ['agent'],
				operation: ['update'],
			},
		},
		options: [
			{
				displayName: 'Conversation Style',
				name: 'conversation_style',
				type: 'fixedCollection',
				placeholder: 'Set Style',
				options: [
					{
						name: 'style',
						displayName: 'Style',
						values: [
							{
								displayName: 'Custom Note',
								name: 'custom_note',
								type: 'string',
								default: '',
								description: 'Extra instruction on the style, up to 500 characters',
							},
							{
								displayName: 'Formality',
								name: 'formality',
								type: 'options',
								options: [
									{
										name: 'Balanced',
										value: 'balanced',
									},
									{
										name: 'Formal',
										value: 'formal',
									},
									{
										name: 'Informal',
										value: 'informal',
									},
								],
								default: 'balanced',
							},
							{
								displayName: 'Pace',
								name: 'pace',
								type: 'options',
								options: [
									{
										name: 'Brisk',
										value: 'brisk',
									},
									{
										name: 'Natural',
										value: 'natural',
									},
									{
										name: 'Relaxed',
										value: 'relaxed',
									},
								],
								default: 'natural',
							},
							{
								displayName: 'Response Length',
								name: 'response_length',
								type: 'options',
								options: [
									{
										name: 'Balanced',
										value: 'balanced',
									},
									{
										name: 'Concise',
										value: 'concise',
									},
									{
										name: 'Detailed',
										value: 'detailed',
									},
								],
								default: 'balanced',
							},
							{
								displayName: 'Tone',
								name: 'tone',
								type: 'options',
								options: [
									{
										name: 'Direct',
										value: 'direct',
									},
									{
										name: 'Friendly',
										value: 'friendly',
									},
									{
										name: 'Professional',
										value: 'professional',
									},
									{
										name: 'Warm',
										value: 'warm',
									},
								],
								default: 'friendly',
							},
						],
					},
				],
				default: {},
			},
			{
				displayName: 'Default Language',
				name: 'default_language',
				type: 'string',
				placeholder: 'e.g. en',
				default: '',
				description: 'ISO 639-1 code',
			},
			{
				displayName: 'First Message',
				name: 'first_message',
				type: 'string',
				typeOptions: {
					rows: 3,
				},
				default: '',
				description: 'What the agent says when the call starts, up to 1000 characters',
			},
			{
				displayName: 'Prompt Instructions',
				name: 'prompt_instructions',
				type: 'string',
				typeOptions: {
					rows: 8,
				},
				default: '',
				description: 'Replaces all the current instructions of the agent',
			},
			{
				displayName: 'Supported Languages',
				name: 'supported_languages',
				type: 'string',
				placeholder: 'e.g. en, it, es',
				default: '',
				description: 'Comma-separated ISO 639-1 codes. Replaces the current list.',
			},
			{
				displayName: 'Voice ID',
				name: 'selected_voice',
				type: 'string',
				default: '',
			},
			{
				displayName: 'Voice Model',
				name: 'ai_provider',
				type: 'string',
				default: '',
				description: 'Name of the model, as listed by the API at /agents/models',
			},
		],
		default: {},
		description: 'Only the fields you add are changed. They apply from the next call.',
	},
];
