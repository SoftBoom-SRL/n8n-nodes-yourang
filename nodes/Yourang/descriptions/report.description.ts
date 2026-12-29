import { INodeProperties } from 'n8n-workflow';

export const reportOperations: INodeProperties[] = [
	{
		displayName: 'Operation',
		name: 'operation',
		type: 'options',
		noDataExpression: true,
		displayOptions: {
			show: {
				resource: ['report'],
			},
		},
		options: [
			{
				name: 'Get',
				value: 'get',
				description: 'Get calls, bookings, orders and chats handled in a period',
				action: 'Get a report',
			},
		],
		default: 'get',
	},
];

export const reportFields: INodeProperties[] = [
	{
		displayName: 'Period',
		name: 'period',
		type: 'options',
		displayOptions: {
			show: {
				resource: ['report'],
				operation: ['get'],
			},
		},
		options: [
			{
				name: 'All Time',
				value: 'all_time',
			},
			{
				name: 'Custom',
				value: 'custom',
			},
			{
				name: 'Month',
				value: 'month',
			},
			{
				name: 'Week',
				value: 'week',
			},
		],
		default: 'week',
	},
	{
		displayName: 'Reference Date',
		name: 'referenceDate',
		type: 'dateTime',
		displayOptions: {
			show: {
				resource: ['report'],
				operation: ['get'],
				period: ['week', 'month'],
			},
		},
		default: '',
		description: 'A day in the week or month you want. Leave empty for the last complete one.',
	},
	{
		displayName: 'Start Date',
		name: 'startDate',
		type: 'dateTime',
		displayOptions: {
			show: {
				resource: ['report'],
				operation: ['get'],
				period: ['custom'],
			},
		},
		required: true,
		default: '',
	},
	{
		displayName: 'End Date',
		name: 'endDate',
		type: 'dateTime',
		displayOptions: {
			show: {
				resource: ['report'],
				operation: ['get'],
				period: ['custom'],
			},
		},
		required: true,
		default: '',
		description: 'Included in the report, at most 366 days after the start',
	},
	{
		displayName: 'Agent IDs',
		name: 'agentIds',
		type: 'string',
		displayOptions: {
			show: {
				resource: ['report'],
				operation: ['get'],
			},
		},
		default: '',
		description: 'Comma-separated agent IDs. Leave empty for all the agents.',
	},
];
