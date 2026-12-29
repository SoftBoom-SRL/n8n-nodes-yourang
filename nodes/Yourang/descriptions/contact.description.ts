import { INodeProperties } from 'n8n-workflow';

export const contactOperations: INodeProperties[] = [
	{
		displayName: 'Operation',
		name: 'operation',
		type: 'options',
		noDataExpression: true,
		displayOptions: {
			show: {
				resource: ['contact'],
			},
		},
		options: [
			{
				name: 'Create',
				value: 'create',
				description: 'Create a new contact',
				action: 'Create a contact',
			},
			{
				name: 'Delete',
				value: 'delete',
				description: 'Delete a contact',
				action: 'Delete a contact',
			},
			{
				name: 'Delete by Phone',
				value: 'deleteByPhone',
				description: 'Delete a contact by phone number',
				action: 'Delete contact by phone',
			},
			{
				name: 'Get',
				value: 'get',
				description: 'Get details of a specific contact',
				action: 'Get a contact',
			},
			{
				name: 'Get by Phone',
				value: 'getByPhone',
				description: 'Get a contact by phone number',
				action: 'Get contact by phone',
			},
			{
				name: 'Get History',
				value: 'getHistory',
				description: 'Get calls, bookings, orders and chats of a contact, newest first',
				action: 'Get contact history',
			},
			{
				name: 'Get Many',
				value: 'getAll',
				description: 'Get many contacts',
				action: 'Get many contacts',
			},
			{
				name: 'Update',
				value: 'update',
				description: 'Update an existing contact',
				action: 'Update a contact',
			},
			{
				name: 'Update by Phone',
				value: 'updateByPhone',
				description: 'Update a contact by phone number',
				action: 'Update contact by phone',
			},
		],
		default: 'getAll',
	},
];

export const contactFields: INodeProperties[] = [
	{
		displayName: 'Contact ID',
		name: 'contactId',
		type: 'string',
		displayOptions: {
			show: {
				resource: ['contact'],
				operation: ['get', 'getHistory', 'update', 'delete'],
			},
		},
		default: '',
		required: true,
		description: 'The ID of the contact',
	},
	{
		displayName: 'Phone Number',
		name: 'phoneNumberLookup',
		type: 'string',
		displayOptions: {
			show: {
				resource: ['contact'],
				operation: ['getByPhone', 'updateByPhone', 'deleteByPhone'],
			},
		},
		default: '',
		required: true,
		description: 'The phone number of the contact in E.164 format (e.g., +1234567890)',
	},
	{
		displayName: 'First Name',
		name: 'first_name',
		type: 'string',
		displayOptions: {
			show: {
				resource: ['contact'],
				operation: ['create'],
			},
		},
		default: '',
		required: true,
		description: 'Contact\'s first name',
	},
	{
		displayName: 'First Name',
		name: 'first_name',
		type: 'string',
		displayOptions: {
			show: {
				resource: ['contact'],
				operation: ['update', 'updateByPhone'],
			},
		},
		default: '',
		description: 'Contact\'s first name (optional)',
	},
	{
		displayName: 'Phone Number',
		name: 'phone_number',
		type: 'string',
		displayOptions: {
			show: {
				resource: ['contact'],
				operation: ['create'],
			},
		},
		default: '',
		required: true,
		description: 'Contact\'s phone number in E.164 format (e.g., +1234567890)',
	},
	{
		displayName: 'Phone Number',
		name: 'phone_number',
		type: 'string',
		displayOptions: {
			show: {
				resource: ['contact'],
				operation: ['update', 'updateByPhone'],
			},
		},
		default: '',
		description: 'New phone number in E.164 format (optional, leave empty to keep current)',
	},
	{
		displayName: 'Last Name',
		name: 'last_name',
		type: 'string',
		displayOptions: {
			show: {
				resource: ['contact'],
				operation: ['create', 'update', 'updateByPhone'],
			},
		},
		default: '',
		description: 'Contact\'s last name (optional)',
	},
	{
		displayName: 'Email',
		name: 'email',
		type: 'string',
		placeholder: 'name@email.com',
		displayOptions: {
			show: {
				resource: ['contact'],
				operation: ['create', 'update', 'updateByPhone'],
			},
		},
		default: '',
		description: 'Contact\'s email address (optional)',
	},
	{
		displayName: 'Address',
		name: 'address',
		type: 'string',
		displayOptions: {
			show: {
				resource: ['contact'],
				operation: ['create', 'update', 'updateByPhone'],
			},
		},
		default: '',
		description: 'Contact\'s address (optional)',
	},
	{
		displayName: 'Return All',
		name: 'returnAll',
		type: 'boolean',
		displayOptions: {
			show: {
				resource: ['contact'],
				operation: ['getAll', 'getHistory'],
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
				resource: ['contact'],
				operation: ['getAll', 'getHistory'],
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
		displayName: 'Search',
		name: 'search',
		type: 'collection',
		placeholder: 'Add Search Field',
		displayOptions: {
			show: {
				resource: ['contact'],
				operation: ['getAll'],
			},
		},
		default: {},
		options: [
			{
				displayName: 'Combine',
				name: 'combineOperation',
				type: 'options',
				options: [
					{
						name: 'AND',
						value: '&',
						description: 'All conditions must match',
					},
					{
						name: 'OR',
						value: '|',
						description: 'At least one condition must match',
					},
				],
				default: '&',
				description: 'How to combine multiple search conditions',
			},
			{
				displayName: 'Email',
				name: 'email',
				type: 'string',
				placeholder: 'name@email.com',
				default: '',
				description: 'Filter by email address',
			},
			{
				displayName: 'First Name',
				name: 'first_name',
				type: 'string',
				default: '',
				description: 'Filter by first name',
			},
			{
				displayName: 'Last Name',
				name: 'last_name',
				type: 'string',
				default: '',
				description: 'Filter by last name',
			},
			{
				displayName: 'Phone Number',
				name: 'phone_number',
				type: 'string',
				default: '',
				description: 'Filter by phone number',
			},
			{
				displayName: 'Search Text',
				name: 'search',
				type: 'string',
				default: '',
				description: 'Text to look for in the name, email and phone number',
			},
			{
				displayName: 'Sort',
				name: 'sort',
				type: 'options',
				options: [
					{
						name: 'Created At (Ascending)',
						value: 'created_at',
					},
					{
						name: 'Created At (Descending)',
						value: '-created_at',
					},
					{
						name: 'Email (Ascending)',
						value: 'email',
					},
					{
						name: 'Email (Descending)',
						value: '-email',
					},
					{
						name: 'First Name (Ascending)',
						value: 'first_name',
					},
					{
						name: 'First Name (Descending)',
						value: '-first_name',
					},
					{
						name: 'Last Name (Ascending)',
						value: 'last_name',
					},
					{
						name: 'Last Name (Descending)',
						value: '-last_name',
					},
				],
				default: '-created_at',
				description: 'Sort field and order',
			},
		],
	},
	{
		displayName: 'Advanced Filter Query',
		name: 'advancedFilter',
		type: 'string',
		displayOptions: {
			show: {
				resource: ['contact'],
				operation: ['getAll'],
			},
		},
		default: '',
		placeholder: 'first_name:John|last_name:Doe&email:test@test.com',
		description: 'Advanced filter query with OR (|) and AND (&) operators. Overrides simple filters if provided.',
		hint: 'Format: field:value|field:value&field:value',
	},
	{
		displayName: 'Custom Fields',
		name: 'custom_fields',
		type: 'fixedCollection',
		placeholder: 'Add Custom Field',
		typeOptions: {
			multipleValues: true,
		},
		displayOptions: {
			show: {
				resource: ['contact'],
				operation: ['create', 'update', 'updateByPhone'],
			},
		},
		options: [
			{
				name: 'field',
				displayName: 'Field',
				values: [
					{
						displayName: 'Name',
						name: 'name',
						type: 'string',
						default: '',
					},
					{
						displayName: 'Value',
						name: 'value',
						type: 'string',
						default: '',
					},
				],
			},
		],
		default: {},
		description: 'Fields by name. A name that does not exist yet is created.',
	},
	{
		displayName: 'Filters',
		name: 'historyFilters',
		type: 'collection',
		placeholder: 'Add Filter',
		displayOptions: {
			show: {
				resource: ['contact'],
				operation: ['getHistory'],
			},
		},
		options: [
			{
				displayName: 'Channels',
				name: 'channels',
				type: 'multiOptions',
				options: [
					{
						name: 'Booking',
						value: 'booking',
					},
					{
						name: 'Call',
						value: 'call',
					},
					{
						name: 'Facebook and Instagram',
						value: 'meta_dm',
					},
					{
						name: 'Order',
						value: 'order',
					},
					{
						name: 'Website Chat',
						value: 'webchat',
					},
					{
						name: 'WhatsApp',
						value: 'whatsapp',
					},
				],
				default: [],
				description: 'Leave empty for all of them',
			},
			{
				displayName: 'From',
				name: 'date_from',
				type: 'dateTime',
				default: '',
			},
			{
				displayName: 'To',
				name: 'date_to',
				type: 'dateTime',
				default: '',
			},
		],
		default: {},
	},
];
