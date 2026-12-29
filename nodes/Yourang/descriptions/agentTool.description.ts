import { INodeProperties } from 'n8n-workflow';

export const agentToolOperations: INodeProperties[] = [
	{
		displayName: 'Operation',
		name: 'operation',
		type: 'options',
		noDataExpression: true,
		displayOptions: {
			show: {
				resource: ['agentTool'],
			},
		},
		options: [
			{
				name: 'Get',
				value: 'get',
				description: 'Get detailed configuration for a specific tool',
				action: 'Get a tool',
			},
			{
				name: 'Get Many',
				value: 'getAll',
				description: 'Retrieve many tools available for a specific agent',
				action: 'Get many tools',
			},
			{
				name: 'Update',
				value: 'update',
				description: 'Update configuration for a specific agent tool',
				action: 'Update a tool',
			},
		],
		default: 'getAll',
	},
];

export const agentToolFields: INodeProperties[] = [
	{
		displayName: 'Agent ID',
		name: 'agentId',
		type: 'string',
		displayOptions: {
			show: {
				resource: ['agentTool'],
			},
		},
		default: '',
		required: true,
		description: 'The ID of the agent',
	},
	{
		displayName: 'Tool Name',
		name: 'toolName',
		type: 'options',
		displayOptions: {
			show: {
				resource: ['agentTool'],
				operation: ['get'],
			},
		},
		options: [
			{
				name: 'End the Call',
				value: 'end-the-call',
			},
			{
				name: 'Make Reservation',
				value: 'make-reservation',
			},
			{
				name: 'Place Order',
				value: 'place-order',
			},
			{
				name: 'Transfer to Operator',
				value: 'transfer-to-operator',
			},
			{
				name: 'Transfer to Phone',
				value: 'transfer-to-phone',
			},
		],
		default: 'make-reservation',
		required: true,
		description: 'The name of the tool',
	},
	{
		displayName: 'Tool Name',
		name: 'toolName',
		type: 'options',
		displayOptions: {
			show: {
				resource: ['agentTool'],
				operation: ['update'],
			},
		},
		options: [
			{
				name: 'Make Reservation',
				value: 'make-reservation',
			},
			{
				name: 'Place Order',
				value: 'place-order',
			},
			{
				name: 'Transfer to Operator',
				value: 'transfer-to-operator',
			},
			{
				name: 'Transfer to Phone',
				value: 'transfer-to-phone',
			},
		],
		default: 'make-reservation',
		required: true,
		description: 'The name of the tool',
	},
	// ----------------------------------
	// Make Reservation Fields
	// ----------------------------------
	{
		displayName: 'Is Enabled',
		name: 'is_enabled',
		type: 'boolean',
		displayOptions: {
			show: {
				'@version': [1],
				resource: ['agentTool'],
				operation: ['update'],
				toolName: ['make-reservation', 'transfer-to-operator', 'transfer-to-phone'],
			},
		},
		default: true,
		description: 'Whether the tool is enabled for this agent',
	},
	{
		displayName: 'Send SMS',
		name: 'send_sms',
		type: 'boolean',
		displayOptions: {
			show: {
				'@version': [1],
				resource: ['agentTool'],
				operation: ['update'],
				toolName: ['make-reservation'],
			},
		},
		default: true,
		description: 'Whether to send SMS confirmation when reservation is made',
	},
	{
		displayName: 'Allow Overlapping Reservations',
		name: 'allow_overlapping_reservations',
		type: 'boolean',
		displayOptions: {
			show: {
				'@version': [1],
				resource: ['agentTool'],
				operation: ['update'],
				toolName: ['make-reservation'],
			},
		},
		default: false,
		description: 'Whether to allow overlapping reservations. When off, the current setting stays unchanged.',
	},
	{
		displayName: 'Include Guests',
		name: 'include_guests',
		type: 'boolean',
		displayOptions: {
			show: {
				'@version': [1],
				resource: ['agentTool'],
				operation: ['update'],
				toolName: ['make-reservation'],
			},
		},
		default: false,
		description: 'Whether to request number of guests in the reservation. When off, the current setting stays unchanged.',
	},
	{
		displayName: 'SMS Text',
		name: 'sms_text',
		type: 'string',
		typeOptions: {
			rows: 3,
		},
		displayOptions: {
			show: {
				'@version': [1],
				resource: ['agentTool'],
				operation: ['update'],
				toolName: ['make-reservation'],
			},
		},
		default: '',
		placeholder: 'e.g. Dear {nome_cliente}, your booking on {data_inizio} is confirmed.',
		description:
			'SMS template. Available placeholders: {nome_cliente} (customer name), {data_inizio} (start date), {data_fine} (end date), {link} (booking link).',
	},
	{
		displayName: 'Reservation Duration (Minutes)',
		name: 'reservation_duration_minutes',
		type: 'number',
		typeOptions: {
			minValue: 15,
			maxValue: 480,
		},
		displayOptions: {
			show: {
				'@version': [1],
				resource: ['agentTool'],
				operation: ['update'],
				toolName: ['make-reservation'],
			},
		},
		default: 60,
		description: 'Default reservation duration in minutes (15-480)',
	},
	{
		displayName: 'Reservation Hours',
		name: 'reservation_hours_ui',
		placeholder: 'Add Day Schedule',
		type: 'fixedCollection',
		typeOptions: {
			multipleValues: true,
		},
		displayOptions: {
			show: {
				'@version': [1],
				resource: ['agentTool'],
				operation: ['update'],
				toolName: ['make-reservation'],
			},
		},
		default: {},
		options: [
			{
				name: 'scheduleValues',
				displayName: 'Schedule',
				values: [
					{
						displayName: 'Day',
						name: 'day',
						type: 'options',
						options: [
							{ name: 'Friday', value: 'friday' },
							{ name: 'Monday', value: 'monday' },
							{ name: 'Saturday', value: 'saturday' },
							{ name: 'Sunday', value: 'sunday' },
							{ name: 'Thursday', value: 'thursday' },
							{ name: 'Tuesday', value: 'tuesday' },
							{ name: 'Wednesday', value: 'wednesday' },
						],
						default: 'monday',
					},
					{
						displayName: 'Mode',
						name: 'mode',
						type: 'options',
						options: [
							{ name: 'Specific Hours', value: 'hours' },
							{ name: 'Open All Day', value: 'open' },
							{ name: 'Closed All Day', value: 'closed' },
						],
						default: 'hours',
					},
					{
						displayName: 'Time Ranges',
						name: 'ranges',
						type: 'string',
						displayOptions: {
							show: {
								mode: ['hours'],
							},
						},
						default: '09:00 - 18:00',
						placeholder: 'e.g. 09:00 - 12:00, 14:00 - 18:00',
					},
				],
			},
		],
		description: 'Working hours for accepting reservations',
	},
	{
		displayName: 'Default Check-In Time',
		name: 'default_checkin_time',
		type: 'string',
		placeholder: 'HH:MM',
		displayOptions: {
			show: {
				'@version': [1],
				resource: ['agentTool'],
				operation: ['update'],
				toolName: ['make-reservation'],
			},
		},
		default: '',
		description: 'Default check-in time in HH:MM format (hotel only)',
	},
	{
		displayName: 'Default Check-Out Time',
		name: 'default_checkout_time',
		type: 'string',
		placeholder: 'HH:MM',
		displayOptions: {
			show: {
				'@version': [1],
				resource: ['agentTool'],
				operation: ['update'],
				toolName: ['make-reservation'],
			},
		},
		default: '',
		description: 'Default check-out time in HH:MM format (hotel only)',
	},
	// ----------------------------------
	// Transfer to Operator Fields
	// ----------------------------------
	{
		displayName: 'Available Hours',
		name: 'available_hours_ui',
		placeholder: 'Add Day Schedule',
		type: 'fixedCollection',
		typeOptions: {
			multipleValues: true,
		},
		displayOptions: {
			show: {
				'@version': [1],
				resource: ['agentTool'],
				operation: ['update'],
				toolName: ['transfer-to-operator'],
			},
		},
		default: {},
		options: [
			{
				name: 'scheduleValues',
				displayName: 'Schedule',
				values: [
					{
						displayName: 'Day',
						name: 'day',
						type: 'options',
						options: [
							{ name: 'Friday', value: 'friday' },
							{ name: 'Monday', value: 'monday' },
							{ name: 'Saturday', value: 'saturday' },
							{ name: 'Sunday', value: 'sunday' },
							{ name: 'Thursday', value: 'thursday' },
							{ name: 'Tuesday', value: 'tuesday' },
							{ name: 'Wednesday', value: 'wednesday' },
						],
						default: 'monday',
					},
					{
						displayName: 'Mode',
						name: 'mode',
						type: 'options',
						options: [
							{ name: 'Specific Hours', value: 'hours' },
							{ name: 'Open All Day', value: 'open' },
							{ name: 'Closed All Day', value: 'closed' },
						],
						default: 'hours',
					},
					{
						displayName: 'Time Ranges',
						name: 'ranges',
						type: 'string',
						displayOptions: {
							show: {
								mode: ['hours'],
							},
						},
						default: '09:00 - 18:00',
						placeholder: 'e.g. 09:00 - 12:00, 14:00 - 18:00',
					},
				],
			},
		],
		description: 'Operator availability hours',
	},
	{
		displayName: 'Enabled Departments',
		name: 'enabled_departments',
		type: 'json',
		displayOptions: {
			show: {
				'@version': [1],
				resource: ['agentTool'],
				operation: ['update'],
				toolName: ['transfer-to-operator'],
			},
		},
		default: '[]',
		description: 'List of enabled department UUIDs. An empty list leaves the current departments unchanged.',
	},
	// ----------------------------------
	// Transfer to Phone Fields
	// ----------------------------------
	{
		displayName: 'Phone Destinations',
		name: 'phone_destinations_ui',
		placeholder: 'Add Destination',
		type: 'fixedCollection',
		typeOptions: {
			multipleValues: true,
		},
		displayOptions: {
			show: {
				'@version': [1],
				resource: ['agentTool'],
				operation: ['update'],
				toolName: ['transfer-to-phone'],
			},
		},
		default: {},
		options: [
			{
				name: 'destinationValues',
				displayName: 'Destination',
				values: [
					{
						displayName: 'Name',
						name: 'name',
						type: 'string',
						default: '',
						required: true,
					},
					{
						displayName: 'Phone Number',
						name: 'phone_number',
						type: 'string',
						default: '',
						placeholder: '+393471234567',
						required: true,
					},
					{
						displayName: 'Description',
						name: 'description',
						type: 'string',
						default: '',
					},
					{
						displayName: 'Available Hours',
						name: 'available_hours_ui',
						placeholder: 'Add Day Schedule',
						type: 'fixedCollection',
						typeOptions: {
							multipleValues: true,
						},
						default: {},
						options: [
							{
								name: 'scheduleValues',
								displayName: 'Schedule',
								values: [
									{
										displayName: 'Day',
										name: 'day',
										type: 'options',
										options: [
											{ name: 'Friday', value: 'friday' },
											{ name: 'Monday', value: 'monday' },
											{ name: 'Saturday', value: 'saturday' },
											{ name: 'Sunday', value: 'sunday' },
											{ name: 'Thursday', value: 'thursday' },
											{ name: 'Tuesday', value: 'tuesday' },
											{ name: 'Wednesday', value: 'wednesday' },
										],
										default: 'monday',
									},
									{
										displayName: 'Mode',
										name: 'mode',
										type: 'options',
										options: [
											{ name: 'Specific Hours', value: 'hours' },
											{ name: 'Open All Day', value: 'open' },
											{ name: 'Closed All Day', value: 'closed' },
										],
										default: 'hours',
									},
									{
										displayName: 'Time Ranges',
										name: 'ranges',
										type: 'string',
										displayOptions: {
											show: {
												mode: ['hours'],
											},
										},
										default: '09:00 - 18:00',
										placeholder: 'e.g. 09:00 - 12:00, 14:00 - 18:00',
									},
								],
							},
						],
						description: 'Operator availability hours',
					},
				],
			},
		],
		description: 'List of phone destinations',
	},
	{
		displayName: 'Transfer Message',
		name: 'transfer_message',
		type: 'string',
		displayOptions: {
			show: {
				'@version': [1],
				resource: ['agentTool'],
				operation: ['update'],
				toolName: ['transfer-to-phone'],
			},
		},
		default: '',
		description: 'Message said before transferring the call',
	},
	// ----------------------------------
	// Update Fields (node version 1.1; Place Order in every version)
	// ----------------------------------
	{
		displayName: 'Update Fields',
		name: 'updateFields',
		type: 'collection',
		placeholder: 'Add Field',
		displayOptions: {
			show: {
				'@version': [{ _cnd: { gte: 1.1 } }],
				resource: ['agentTool'],
				operation: ['update'],
				toolName: ['make-reservation'],
			},
		},
		default: {},
		description: 'Only the fields you add are changed',
		options: [
			{
				displayName: 'Allow Overlapping Reservations',
				name: 'allow_overlapping_reservations',
				type: 'boolean',
				default: false,
				description: 'Whether to allow overlapping reservations',
			},
			{
				displayName: 'Custom Fields',
				// Not custom_fields: n8n checks the required fields inside a collection against the
				// top-level parameter of the same name, which is the one of the contacts
				name: 'reservation_custom_fields',
				type: 'fixedCollection',
				placeholder: 'Add Custom Field',
				typeOptions: {
					multipleValues: true,
				},
				default: {},
				description: 'What the agent asks for during a booking. Replaces the current list.',
				options: [
					{
						name: 'field',
						displayName: 'Field',
						values: [
							{
								displayName: 'Description',
								name: 'description',
								type: 'string',
								default: '',
								description: 'Instruction for the agent',
							},
							{
								displayName: 'Display Name',
								name: 'display_name',
								type: 'string',
								default: '',
								required: true,
							},
							{
								displayName: 'Field Name',
								name: 'field_name',
								type: 'string',
								default: '',
								required: true,
								placeholder: 'e.g. room_preference',
								description: 'Identifier in snake_case',
							},
							{
								displayName: 'Required',
								name: 'is_required',
								type: 'boolean',
								default: false,
								description: 'Whether the agent must collect this field before booking',
							},
							{
								displayName: 'Type',
								name: 'field_type',
								type: 'options',
								options: [
									{ name: 'Boolean', value: 'boolean' },
									{ name: 'Date', value: 'date' },
									{ name: 'Email', value: 'email' },
									{ name: 'Number', value: 'number' },
									{ name: 'Phone', value: 'phone' },
									{ name: 'Text', value: 'string' },
									{ name: 'URL', value: 'url' },
								],
								default: 'string',
							},
						],
					},
				],
			},
			{
				displayName: 'Default Check-In Time',
				name: 'default_checkin_time',
				type: 'string',
				placeholder: 'HH:MM',
				default: '',
				description: 'Default check-in time in HH:MM format (hotel only)',
			},
			{
				displayName: 'Default Check-Out Time',
				name: 'default_checkout_time',
				type: 'string',
				placeholder: 'HH:MM',
				default: '',
				description: 'Default check-out time in HH:MM format (hotel only)',
			},
			{
				displayName: 'Include Guests',
				name: 'include_guests',
				type: 'boolean',
				default: false,
				description: 'Whether to request number of guests in the reservation',
			},
			{
				displayName: 'Is Enabled',
				name: 'is_enabled',
				type: 'boolean',
				default: true,
				description: 'Whether the tool is enabled for this agent',
			},
			{
				displayName: 'Reservation Duration (Minutes)',
				name: 'reservation_duration_minutes',
				type: 'number',
				typeOptions: {
					minValue: 15,
					maxValue: 480,
				},
				default: 60,
				description: 'Default reservation duration in minutes (15-480)',
			},
			{
				displayName: 'Reservation Hours',
				name: 'reservation_hours_ui',
				placeholder: 'Add Day Schedule',
				type: 'fixedCollection',
				typeOptions: {
					multipleValues: true,
				},
				default: {},
				options: [
					{
						name: 'scheduleValues',
						displayName: 'Schedule',
						values: [
							{
								displayName: 'Day',
								name: 'day',
								type: 'options',
								options: [
									{ name: 'Friday', value: 'friday' },
									{ name: 'Monday', value: 'monday' },
									{ name: 'Saturday', value: 'saturday' },
									{ name: 'Sunday', value: 'sunday' },
									{ name: 'Thursday', value: 'thursday' },
									{ name: 'Tuesday', value: 'tuesday' },
									{ name: 'Wednesday', value: 'wednesday' },
								],
								default: 'monday',
							},
							{
								displayName: 'Mode',
								name: 'mode',
								type: 'options',
								options: [
									{ name: 'Specific Hours', value: 'hours' },
									{ name: 'Open All Day', value: 'open' },
									{ name: 'Closed All Day', value: 'closed' },
								],
								default: 'hours',
							},
							{
								displayName: 'Time Ranges',
								name: 'ranges',
								type: 'string',
								displayOptions: {
									show: {
										mode: ['hours'],
									},
								},
								default: '09:00 - 18:00',
								placeholder: 'e.g. 09:00 - 12:00, 14:00 - 18:00',
							},
						],
					},
				],
				description: 'Working hours for accepting reservations',
			},
			{
				displayName: 'Send SMS',
				name: 'send_sms',
				type: 'boolean',
				default: true,
				description: 'Whether to send SMS confirmation when reservation is made',
			},
			{
				displayName: 'SMS Text',
				name: 'sms_text',
				type: 'string',
				typeOptions: {
					rows: 3,
				},
				default: '',
				placeholder: 'e.g. Dear {nome_cliente}, your booking on {data_inizio} is confirmed.',
				description:
					'SMS template. Available placeholders: {nome_cliente} (customer name), {data_inizio} (start date), {data_fine} (end date), {link} (booking link).',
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
				'@version': [{ _cnd: { gte: 1.1 } }],
				resource: ['agentTool'],
				operation: ['update'],
				toolName: ['transfer-to-operator'],
			},
		},
		default: {},
		description: 'Only the fields you add are changed',
		options: [
			{
				displayName: 'Available Hours',
				name: 'available_hours_ui',
				placeholder: 'Add Day Schedule',
				type: 'fixedCollection',
				typeOptions: {
					multipleValues: true,
				},
				default: {},
				options: [
					{
						name: 'scheduleValues',
						displayName: 'Schedule',
						values: [
							{
								displayName: 'Day',
								name: 'day',
								type: 'options',
								options: [
									{ name: 'Friday', value: 'friday' },
									{ name: 'Monday', value: 'monday' },
									{ name: 'Saturday', value: 'saturday' },
									{ name: 'Sunday', value: 'sunday' },
									{ name: 'Thursday', value: 'thursday' },
									{ name: 'Tuesday', value: 'tuesday' },
									{ name: 'Wednesday', value: 'wednesday' },
								],
								default: 'monday',
							},
							{
								displayName: 'Mode',
								name: 'mode',
								type: 'options',
								options: [
									{ name: 'Specific Hours', value: 'hours' },
									{ name: 'Open All Day', value: 'open' },
									{ name: 'Closed All Day', value: 'closed' },
								],
								default: 'hours',
							},
							{
								displayName: 'Time Ranges',
								name: 'ranges',
								type: 'string',
								displayOptions: {
									show: {
										mode: ['hours'],
									},
								},
								default: '09:00 - 18:00',
								placeholder: 'e.g. 09:00 - 12:00, 14:00 - 18:00',
							},
						],
					},
				],
				description: 'Operator availability hours',
			},
			{
				displayName: 'Enabled Departments',
				name: 'enabled_departments',
				type: 'json',
				default: '[]',
				description: 'List of enabled department UUIDs (empty list = all departments available)',
			},
			{
				displayName: 'Fallback Message',
				name: 'fallback_message',
				type: 'string',
				default: '',
				description: 'What the agent says when it resumes the call after a failed transfer',
			},
			{
				displayName: 'If Nobody Answers',
				name: 'on_transfer_failure',
				type: 'options',
				options: [
					{ name: 'Hang Up', value: 'hang_up' },
					{ name: 'Return to the AI Agent', value: 'return_to_ai' },
				],
				default: 'return_to_ai',
			},
			{
				displayName: 'Is Enabled',
				name: 'is_enabled',
				type: 'boolean',
				default: true,
				description: 'Whether the tool is enabled for this agent',
			},
			{
				displayName: 'Use Transfer Shifts',
				name: 'use_transfer_shifts',
				type: 'boolean',
				default: true,
				description:
					'Whether to ring only who is on duty, following the shifts set in the dashboard',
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
				'@version': [{ _cnd: { gte: 1.1 } }],
				resource: ['agentTool'],
				operation: ['update'],
				toolName: ['transfer-to-phone'],
			},
		},
		default: {},
		description: 'Only the fields you add are changed',
		options: [
			{
				displayName: 'Is Enabled',
				name: 'is_enabled',
				type: 'boolean',
				default: true,
				description: 'Whether the tool is enabled for this agent',
			},
			{
				displayName: 'Phone Destinations',
				name: 'phone_destinations_ui',
				placeholder: 'Add Destination',
				type: 'fixedCollection',
				typeOptions: {
					multipleValues: true,
				},
				default: {},
				options: [
					{
						name: 'destinationValues',
						displayName: 'Destination',
						values: [
							{
								displayName: 'Name',
								name: 'name',
								type: 'string',
								default: '',
								required: true,
							},
							{
								displayName: 'Phone Number',
								name: 'phone_number',
								type: 'string',
								default: '',
								placeholder: '+393471234567',
								required: true,
							},
							{
								displayName: 'Description',
								name: 'description',
								type: 'string',
								default: '',
							},
							{
								displayName: 'Available Hours',
								name: 'available_hours_ui',
								placeholder: 'Add Day Schedule',
								type: 'fixedCollection',
								typeOptions: {
									multipleValues: true,
								},
								default: {},
								options: [
									{
										name: 'scheduleValues',
										displayName: 'Schedule',
										values: [
											{
												displayName: 'Day',
												name: 'day',
												type: 'options',
												options: [
													{ name: 'Friday', value: 'friday' },
													{ name: 'Monday', value: 'monday' },
													{ name: 'Saturday', value: 'saturday' },
													{ name: 'Sunday', value: 'sunday' },
													{ name: 'Thursday', value: 'thursday' },
													{ name: 'Tuesday', value: 'tuesday' },
													{ name: 'Wednesday', value: 'wednesday' },
												],
												default: 'monday',
											},
											{
												displayName: 'Mode',
												name: 'mode',
												type: 'options',
												options: [
													{ name: 'Specific Hours', value: 'hours' },
													{ name: 'Open All Day', value: 'open' },
													{ name: 'Closed All Day', value: 'closed' },
												],
												default: 'hours',
											},
											{
												displayName: 'Time Ranges',
												name: 'ranges',
												type: 'string',
												displayOptions: {
													show: {
														mode: ['hours'],
													},
												},
												default: '09:00 - 18:00',
												placeholder: 'e.g. 09:00 - 12:00, 14:00 - 18:00',
											},
										],
									},
								],
								description: 'Operator availability hours',
							},
						],
					},
				],
				description: 'List of phone destinations',
			},
			{
				displayName: 'Transfer Message',
				name: 'transfer_message',
				type: 'string',
				default: '',
				description: 'Message said before transferring the call',
			},
			{
				displayName: 'Use Transfer Shifts',
				name: 'use_transfer_shifts',
				type: 'boolean',
				default: true,
				description:
					'Whether to ring only who is on duty, following the shifts set in the dashboard',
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
				resource: ['agentTool'],
				operation: ['update'],
				toolName: ['place-order'],
			},
		},
		default: {},
		description: 'Only the fields you add are changed',
		options: [
			{
				displayName: 'Ask Pickup Time',
				name: 'ask_pickup_time',
				type: 'boolean',
				default: true,
				description: 'Whether the agent asks when the customer will collect the order',
			},
			{
				displayName: 'Auto Accept',
				name: 'auto_accept',
				type: 'boolean',
				default: false,
				description: 'Whether orders are confirmed without manual approval',
			},
			{
				displayName: 'Default Currency',
				name: 'default_currency',
				type: 'string',
				default: 'EUR',
				description: 'Three-letter ISO code',
			},
			{
				displayName: 'Ignore Stock',
				name: 'ignore_stock',
				type: 'boolean',
				default: false,
				description: 'Whether to take orders without checking the stock',
			},
			{
				displayName: 'Is Enabled',
				name: 'is_enabled',
				type: 'boolean',
				default: true,
				description: 'Whether the tool is enabled for this agent',
			},
			{
				displayName: 'Pickup Slot (Minutes)',
				name: 'pickup_slot_minutes',
				type: 'number',
				typeOptions: {
					minValue: 1,
					maxValue: 60,
				},
				default: 10,
				description: 'Minutes between the pickup times offered (1-60)',
			},
			{
				displayName: 'Send SMS',
				name: 'send_sms',
				type: 'boolean',
				default: true,
				description: 'Whether to send an SMS when an order is created',
			},
			{
				displayName: 'Send SMS on Cancellation',
				name: 'send_sms_on_cancellation',
				type: 'boolean',
				default: true,
				description: 'Whether to send an SMS when an order is cancelled',
			},
			{
				displayName: 'Send SMS on Confirmation',
				name: 'send_sms_on_confirmation',
				type: 'boolean',
				default: true,
				description: 'Whether to send an SMS when an order is confirmed',
			},
			{
				displayName: 'Send SMS on Refusal',
				name: 'send_sms_on_refusal',
				type: 'boolean',
				default: true,
				description: 'Whether to send an SMS when an order is refused',
			},
			{
				displayName: 'SMS Cancellation Template',
				name: 'sms_cancellation_template',
				type: 'string',
				typeOptions: {
					rows: 3,
				},
				default: '',
				description: 'Placeholders: {customer_name}, {customer_surname}, {order_id}, {link}',
			},
			{
				displayName: 'SMS Confirmation Template',
				name: 'sms_confirmation_template',
				type: 'string',
				typeOptions: {
					rows: 3,
				},
				default: '',
				description: 'Placeholders: {customer_name}, {customer_surname}, {order_id}, {link}',
			},
			{
				displayName: 'SMS Refusal Template',
				name: 'sms_refusal_template',
				type: 'string',
				typeOptions: {
					rows: 3,
				},
				default: '',
				description:
					'Placeholders: {customer_name}, {customer_surname}, {order_id}, {link}, {reason}',
			},
			{
				displayName: 'SMS Template',
				name: 'sms_template',
				type: 'string',
				typeOptions: {
					rows: 3,
				},
				default: '',
				description:
					'SMS sent when the order is created. Must include {customer_name} and {order_id}.',
			},
		],
	},
];
