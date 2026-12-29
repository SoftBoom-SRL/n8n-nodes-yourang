import { INodeProperties } from 'n8n-workflow';

export const whatsappOperations: INodeProperties[] = [
	{
		displayName: 'Operation',
		name: 'operation',
		type: 'options',
		noDataExpression: true,
		displayOptions: {
			show: {
				resource: ['whatsapp'],
			},
		},
		options: [
			{
				name: 'Get Conversations',
				value: 'getConversations',
				description: 'Get many WhatsApp conversations',
				action: 'Get many conversations',
			},
			{
				name: 'Get Messages',
				value: 'getMessages',
				description: 'Get many WhatsApp messages',
				action: 'Get many messages',
			},
			{
				name: 'Get Templates',
				value: 'getTemplates',
				description: 'Get many message templates',
				action: 'Get many templates',
			},
			{
				name: 'Send Template',
				value: 'sendTemplate',
				description: 'Send an approved template, also to who has not written yet',
				action: 'Send a template',
			},
			{
				name: 'Send Text',
				value: 'sendText',
				description: 'Reply to a customer who wrote in the last 24 hours',
				action: 'Send a text message',
			},
		],
		default: 'getConversations',
	},
];

export const whatsappFields: INodeProperties[] = [
	{
		displayName: 'Return All',
		name: 'returnAll',
		type: 'boolean',
		displayOptions: {
			show: {
				resource: ['whatsapp'],
				operation: ['getConversations', 'getMessages', 'getTemplates'],
			},
		},
		default: false,
		description: 'Whether to return all results or only up to a given limit',
	},
	{
		displayName: 'Limit',
		name: 'limit',
		type: 'number',
		typeOptions: {
			minValue: 1,
		},
		displayOptions: {
			show: {
				resource: ['whatsapp'],
				operation: ['getConversations', 'getMessages', 'getTemplates'],
				returnAll: [false],
			},
		},
		default: 50,
		description: 'Max number of results to return',
	},
	{
		displayName: 'Filters',
		name: 'conversationFilters',
		type: 'collection',
		placeholder: 'Add Filter',
		displayOptions: {
			show: {
				resource: ['whatsapp'],
				operation: ['getConversations'],
			},
		},
		options: [
			{
				displayName: 'Cursor',
				name: 'cursor',
				type: 'string',
				default: '',
				description: 'The next_cursor of a previous run, to read only what came after it',
			},
			{
				displayName: 'Customer Phone',
				name: 'customer_phone',
				type: 'string',
				default: '',
			},
			{
				displayName: 'Status',
				name: 'status',
				type: 'options',
				options: [
					{
						name: 'Closed',
						value: 'closed',
					},
					{
						name: 'Open',
						value: 'open',
					},
				],
				default: 'open',
			},
			{
				displayName: 'Updated Since',
				name: 'updated_since',
				type: 'dateTime',
				default: '',
			},
		],
		default: {},
	},
	{
		displayName: 'Filters',
		name: 'messageFilters',
		type: 'collection',
		placeholder: 'Add Filter',
		displayOptions: {
			show: {
				resource: ['whatsapp'],
				operation: ['getMessages'],
			},
		},
		options: [
			{
				displayName: 'Conversation ID',
				name: 'conversation_id',
				type: 'string',
				default: '',
			},
			{
				displayName: 'Cursor',
				name: 'cursor',
				type: 'string',
				default: '',
				description: 'The next_cursor of a previous run, to read only what came after it',
			},
			{
				displayName: 'Direction',
				name: 'direction',
				type: 'options',
				options: [
					{
						name: 'Inbound',
						value: 'inbound',
					},
					{
						name: 'Outbound',
						value: 'outbound',
					},
				],
				default: 'inbound',
			},
			{
				displayName: 'Since',
				name: 'since',
				type: 'dateTime',
				default: '',
			},
		],
		default: {},
	},
	{
		displayName: 'Filters',
		name: 'templateFilters',
		type: 'collection',
		placeholder: 'Add Filter',
		displayOptions: {
			show: {
				resource: ['whatsapp'],
				operation: ['getTemplates'],
			},
		},
		options: [
			{
				displayName: 'Search Text',
				name: 'search',
				type: 'string',
				default: '',
			},
			{
				displayName: 'Status',
				name: 'status',
				type: 'string',
				placeholder: 'e.g. APPROVED',
				default: '',
			},
		],
		default: {},
	},
	{
		displayName: 'Send To',
		name: 'sendTo',
		type: 'options',
		displayOptions: {
			show: {
				resource: ['whatsapp'],
				operation: ['sendText'],
			},
		},
		options: [
			{
				name: 'Conversation',
				value: 'conversation',
			},
			{
				name: 'Phone Number',
				value: 'phone',
			},
		],
		default: 'phone',
	},
	{
		displayName: 'Conversation ID',
		name: 'conversationId',
		type: 'string',
		displayOptions: {
			show: {
				resource: ['whatsapp'],
				operation: ['sendText'],
				sendTo: ['conversation'],
			},
		},
		required: true,
		default: '',
	},
	{
		displayName: 'To Phone',
		name: 'toPhone',
		type: 'string',
		placeholder: '+393471234567',
		displayOptions: {
			show: {
				resource: ['whatsapp'],
				operation: ['sendText'],
				sendTo: ['phone'],
			},
		},
		required: true,
		default: '',
		description: 'Phone number in E.164 format',
	},
	{
		displayName: 'Text',
		name: 'text',
		type: 'string',
		typeOptions: {
			rows: 3,
		},
		displayOptions: {
			show: {
				resource: ['whatsapp'],
				operation: ['sendText'],
			},
		},
		required: true,
		default: '',
		description: 'Up to 4096 characters',
	},
	{
		displayName: 'To Phone',
		name: 'toPhone',
		type: 'string',
		placeholder: '+393471234567',
		displayOptions: {
			show: {
				resource: ['whatsapp'],
				operation: ['sendTemplate'],
			},
		},
		required: true,
		default: '',
		description: 'Phone number in E.164 format',
	},
	{
		displayName: 'Template Name',
		name: 'templateName',
		type: 'string',
		displayOptions: {
			show: {
				resource: ['whatsapp'],
				operation: ['sendTemplate'],
			},
		},
		required: true,
		default: '',
	},
	{
		displayName: 'Template Language',
		name: 'templateLanguage',
		type: 'string',
		displayOptions: {
			show: {
				resource: ['whatsapp'],
				operation: ['sendTemplate'],
			},
		},
		required: true,
		default: 'en',
		description: 'Language code of the template, as shown by Get Templates',
	},
	{
		displayName: 'Template Parameters',
		name: 'templateParameters',
		type: 'json',
		displayOptions: {
			show: {
				resource: ['whatsapp'],
				operation: ['sendTemplate'],
			},
		},
		default: '[]',
		description: 'Values for the placeholders: a JSON array in order, or a JSON object by name',
	},
	{
		displayName: 'Options',
		name: 'sendOptions',
		type: 'collection',
		placeholder: 'Add Option',
		displayOptions: {
			show: {
				resource: ['whatsapp'],
				operation: ['sendText', 'sendTemplate'],
			},
		},
		options: [
			{
				displayName: 'From Number',
				name: 'from_number',
				type: 'string',
				default: '',
				description:
					'Which of your numbers sends the message. Not used when replying to a conversation.',
			},
			{
				displayName: 'Idempotency Key',
				name: 'idempotencyKey',
				type: 'string',
				default: '',
				description: 'The same key never sends the message twice, so a retry is safe',
			},
		],
		default: {},
	},
];
