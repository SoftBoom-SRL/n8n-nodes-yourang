const { test } = require('node:test');
const assert = require('node:assert/strict');
const { Yourang } = require('../dist/nodes/Yourang/Yourang.node.js');
const { YourangTrigger } = require('../dist/nodes/YourangTrigger/YourangTrigger.node.js');
const { withTimezone } = require('../dist/nodes/Yourang/resources/dateTime.js');

/** Run the node against canned responses and return the requests it made */
async function run(parameters, { typeVersion = 1.1, responses = [{ ok: true, data: {} }] } = {}) {
	const requests = [];
	const context = {
		getInputData: () => [{ json: {} }],
		getNode: () => ({ name: 'Yourang', type: 'yourang', typeVersion, parameters }),
		getNodeParameter: (name, _index, fallback) => parameters[name] ?? fallback,
		getCredentials: async () => ({ baseUrl: 'https://api.test/v1' }),
		getTimezone: () => 'Europe/Rome',
		continueOnFail: () => false,
		helpers: {
			httpRequestWithAuthentication: async (_credential, options) => {
				requests.push(options);
				return responses[Math.min(requests.length, responses.length) - 1];
			},
			constructExecutionMetaData: (items) => items,
		},
	};
	const [items] = await new Yourang().execute.call(context);
	return { requests, output: items[0].json };
}

test('dates without an offset are read in the timezone of the workflow', () => {
	assert.equal(withTimezone('2027-01-20T10:00:00', 'Europe/Rome'), '2027-01-20T09:00:00.000Z');
	assert.equal(withTimezone('2027-07-20T10:00', 'Europe/Rome'), '2027-07-20T08:00:00.000Z');
	// Clocks go forward on 28 March 2027 at 02:00
	assert.equal(withTimezone('2027-03-28T01:30:00', 'Europe/Rome'), '2027-03-28T00:30:00.000Z');
	assert.equal(withTimezone('2027-03-28T03:30:00', 'Europe/Rome'), '2027-03-28T01:30:00.000Z');
	assert.equal(withTimezone('2027-01-20T10:00:00+05:00', 'Europe/Rome'), '2027-01-20T10:00:00+05:00');
	assert.equal(withTimezone('', 'Europe/Rome'), undefined);
});

test('event update uses PATCH and leaves the status alone', async () => {
	const { requests } = await run({
		resource: 'event',
		operation: 'update',
		eventId: 'e1',
		details: 'x',
		status: '',
	});
	assert.equal(requests[0].method, 'PATCH');
	assert.deepEqual(requests[0].body, { details: 'x' });
});

test('agent tool update sends only the chosen fields, false included', async () => {
	const { requests } = await run({
		resource: 'agentTool',
		operation: 'update',
		agentId: 'a1',
		toolName: 'make-reservation',
		updateFields: { send_sms: false },
	});
	assert.deepEqual(requests[0].body, { send_sms: false });
});

test('agent tool update of a version 1 node can switch a tool off', async () => {
	const { requests } = await run(
		{
			resource: 'agentTool',
			operation: 'update',
			agentId: 'a1',
			toolName: 'transfer-to-operator',
			is_enabled: false,
			enabled_departments: '["d1"]',
		},
		{ typeVersion: 1 },
	);
	assert.deepEqual(requests[0].body, { is_enabled: false, enabled_departments: ['d1'] });
});

test('cursor lists stop on has_more, even if a cursor comes back', async () => {
	const page = (id, hasMore, cursor) => ({
		ok: true,
		data: [{ id }],
		meta: { has_more: hasMore, next_cursor: cursor },
	});
	const { requests, output } = await run(
		{ resource: 'whatsapp', operation: 'getMessages', returnAll: true },
		{ responses: [page(1, true, 'c1'), page(2, false, 'c2')] },
	);
	assert.deepEqual(requests.map((request) => request.qs.cursor), [undefined, 'c1']);
	assert.equal(output.data.length, 2);
	assert.deepEqual(output.meta, { has_more: false, next_cursor: 'c2' });
});

test('contact history reads its cursor from data', async () => {
	const { requests, output } = await run(
		{ resource: 'contact', operation: 'getHistory', contactId: 'c', returnAll: true },
		{
			responses: [
				{ ok: true, data: { items: [{ id: 1 }], next_cursor: 'n1', hidden_channels: ['call'] } },
				{ ok: true, data: { items: [{ id: 2 }], next_cursor: null, hidden_channels: ['call'] } },
			],
		},
	);
	assert.equal(requests.length, 2);
	assert.equal(output.data.length, 2);
	assert.deepEqual(output.meta.hidden_channels, ['call']);
});

test('a WhatsApp reply to a conversation does not name a sender', async () => {
	const { requests } = await run({
		resource: 'whatsapp',
		operation: 'sendText',
		sendTo: 'conversation',
		conversationId: 'c1',
		text: 'hi',
		sendOptions: { from_number: '+12025550143', idempotencyKey: 'k' },
	});
	assert.deepEqual(requests[0].body, { text: 'hi', conversation_id: 'c1' });
	assert.deepEqual(requests[0].headers, { 'Idempotency-Key': 'k' });
});

test('a version 1 node sends the old date filters as they are', async () => {
	const filters = { created_after: '2027-01-20T10:00:00' };
	for (const [parameters, path] of [
		[{ resource: 'order', operation: 'getAll', filters }, '/orders'],
		[{ resource: 'wallet', operation: 'getTransactions', filters }, '/wallet/transactions'],
	]) {
		const old = await run(parameters, { typeVersion: 1 });
		assert.ok(old.requests[0].url.endsWith(path));
		assert.equal(old.requests[0].qs.created_after, '2027-01-20T10:00:00');
		const current = await run(parameters);
		assert.equal(current.requests[0].qs.created_after, '2027-01-20T09:00:00.000Z');
	}
});

test('the trigger forgets a subscription only when it is gone', async () => {
	const check = async (httpCode) => {
		const staticData = { subscriptionId: 's1', secret: 'x' };
		const context = {
			getNodeParameter: (_name, fallback) => fallback,
			getWorkflowStaticData: () => staticData,
			getCredentials: async () => ({ baseUrl: 'https://api.test/v1' }),
			getNode: () => ({ name: 'Yourang Trigger', type: 'yourangTrigger', typeVersion: 1 }),
			helpers: {
				httpRequestWithAuthentication: async () => {
					throw Object.assign(new Error('failed'), { httpCode });
				},
			},
		};
		const { checkExists } = new YourangTrigger().webhookMethods.default;
		const result = await checkExists.call(context).catch((error) => error);
		return { result, staticData };
	};

	const gone = await check('404');
	assert.equal(gone.result, false);
	assert.deepEqual(gone.staticData, {});

	for (const httpCode of ['401', '503']) {
		const { result, staticData } = await check(httpCode);
		assert.match(result.message, /Could not check/);
		assert.deepEqual(staticData, { subscriptionId: 's1', secret: 'x' });
	}
});
