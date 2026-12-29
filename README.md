# n8n-nodes-yourang

[![npm version](https://img.shields.io/npm/v/n8n-nodes-yourang.svg)](https://www.npmjs.com/package/n8n-nodes-yourang)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE.md)

An [n8n](https://n8n.io/) community node to integrate [yourang.ai](https://yourang.ai) into your workflows. Automate call handling, contact management, appointment scheduling, and AI agent configuration directly from n8n.

[yourang.ai](https://yourang.ai) is a 24/7 AI phone assistant that handles inbound and outbound calls, schedules appointments, collects customer data, and manages interactions automatically.

## Installation

Follow the [n8n community nodes installation guide](https://docs.n8n.io/integrations/community-nodes/installation/):

1. Open **Settings > Community Nodes** in your n8n instance
2. Enter `n8n-nodes-yourang`
3. Click **Install**

## Credentials

1. Create an account at [app.yourang.ai](https://app.yourang.ai)
2. Generate an API key from your dashboard
3. In n8n, add new **Yourang API** credentials with your API key

Use a read and write key to create, update or send, and for the trigger. A read-only key is enough to read.

The default API base URL is `https://api.yourang.ai/v1`. See the full [API documentation](https://developers.yourang.ai) for details.

## Operations

### Call History

| Operation | Description |
|-----------|-------------|
| Get Call | Retrieve details of a specific call |
| Get Many | List calls with filters (status, direction, phone, contact, date) |
| Get Reasons | List the call reasons set up in the organization |
| Get Transcript | Get the transcript for a specific call |
| Get Summary | Get AI-generated summary for a call |

### Contact

| Operation | Description |
|-----------|-------------|
| Create | Add a new contact (name, phone, email, address, custom fields) |
| Get | Retrieve a contact by ID |
| Get by Phone | Retrieve a contact by phone number |
| Get History | List the calls, bookings, orders and chats of a contact |
| Get Many | List contacts with search and sort filters |
| Update | Update a contact by ID |
| Update by Phone | Update a contact by phone number |
| Delete | Remove a contact by ID |
| Delete by Phone | Remove a contact by phone number |

### Event

| Operation | Description |
|-----------|-------------|
| Create | Create a confirmed event. Availability is not checked |
| Get | Get details of a specific event |
| Get by Date | Get events for a specific date |
| Get Many | Get events grouped by date range |
| Update | Update an existing event |
| Update Status | Approve or reject an event |
| Delete | Delete an event |

### Agent

| Operation | Description |
|-----------|-------------|
| Get | Get details of a specific AI agent |
| Get Many | List agents for your organization |
| Update | Update the prompt, first message, voice, languages or style |

### Agent Tool

| Operation | Description |
|-----------|-------------|
| Get | Get configuration for a specific agent tool |
| Get Many | List tools available for a specific agent |
| Update | Change only the settings you add, for bookings, orders and transfers |

### Workflow

| Operation | Description |
|-----------|-------------|
| Get | Get workflow details |
| Get Many | List workflows |
| Execute | Execute a workflow |
| Execute for Contact List | Execute a workflow once for each contact of a list |
| Get Executions | List workflow executions |
| Get Execution Details | Get details of a specific execution |

### Campaign

| Operation | Description |
|-----------|-------------|
| Get | Get campaign details |
| Get Many | List campaigns with status/search filters |
| Get Stats | Get campaign statistics |
| Pause | Pause a running campaign |
| Resume | Resume a paused campaign |
| Start | Start a campaign |
| Stop | Stop a campaign |

### Catalogue

| Operation | Description |
|-----------|-------------|
| Create | Create a catalogue, optionally with initial items |
| Delete | Delete a catalogue (optionally preserving its items as standalone) |
| Get | Get catalogue details |
| Get Many | List catalogues with search/sort filters |
| Update | Update catalogue name or description |

### Catalogue Item

| Operation | Description |
|-----------|-------------|
| Assign | Assign items to a catalogue, or unassign them (standalone) |
| Create | Create a catalogue item or standalone item |
| Delete | Delete an item |
| Get | Get item details |
| Get Many | List items with catalogue/search/sort/standalone filters |
| Update | Update item fields (name, price, quantity, ...) |

### Contact List

| Operation | Description |
|-----------|-------------|
| Add Contacts | Add contacts to a list by ID or phone number (optionally auto-creating missing contacts) |
| Get | Get contact list details |
| Get Contacts | List contacts in a contact list |
| Get Many | List contact lists |
| Remove Contacts | Remove contacts from a list by ID or phone number |

### Order

| Operation | Description |
|-----------|-------------|
| Get | Get order details |
| Get Many | List orders with status/date/sort filters |
| Update | Update order status, notes, or refusal reason |

### Wallet

| Operation | Description |
|-----------|-------------|
| Get | Get the wallet snapshot (balance) |
| Get Many Transactions | List wallet transactions with type/date filters |

### WhatsApp

Needs a number connected directly to the WhatsApp Business Platform.

| Operation | Description |
|-----------|-------------|
| Get Conversations | List conversations |
| Get Messages | List messages, or only the new ones from a saved cursor |
| Get Templates | List message templates |
| Send Template | Send an approved template |
| Send Text | Reply to a customer who wrote in the last 24 hours |

### Website Chat

| Operation | Description |
|-----------|-------------|
| Get | Get a conversation with its messages |
| Get Many | List conversations |

### Report

| Operation | Description |
|-----------|-------------|
| Get | Get what the agents did in a week, a month or any period |

### Dates

Dates without an offset are read in the timezone of the workflow (**Workflow settings > Timezone**).
Nodes added before 0.11.0 send the **Created After** filter of orders and wallet transactions as it is.

### Use as an AI tool

The Yourang node can be attached to an n8n AI Agent as a tool.

## Trigger

The **Yourang Trigger** node starts a workflow when yourang emits an event, replacing the
manual `Webhook` + `Code` parsing pattern. Select one or more events and the node receives a
typed, signed payload.

| Event | Fires when |
|-------|------------|
| Call Ended | A call finished and its record was persisted |
| Call Summary Ready | The async summary of a call is ready |
| Appointment Booked | An appointment/event was created (CONFIRMED) |
| Appointment Updated | An appointment was rescheduled/approved/rejected |
| Appointment Cancelled | An appointment was cancelled |
| Contact Created | A new contact (lead) was created |
| Call Transcript Ready | The transcript of a call is available |
| Order Created | A new order was created |
| Order Status Changed | An order changed status (confirmed/completed/cancelled/refused) |
| Dialer Contact Completed | A campaign contact reached a terminal outcome |
| Dialer Campaign Completed | A dialer campaign finished processing all contacts |
| Call Attempted by Campaign | A campaign tried to call a contact |
| WhatsApp Message Received | A customer wrote on WhatsApp |
| WhatsApp Message Sent | A WhatsApp message was sent |
| WhatsApp Message Status Changed | A sent message was delivered, read or failed |
| Website Chat Started | A visitor started a website chat |
| Website Chat Lead Captured | A visitor left their contact details |
| Website Chat Message Received | A visitor wrote in the website chat |

On activation the node registers a subscription on yourang
(`POST {baseUrl}/webhooks`, e.g. `https://api.yourang.ai/v1/webhooks`) with the workflow's
webhook URL; the platform returns a one-time signing secret that the node stores. On
deactivation it removes the subscription. Incoming requests are verified against the
`X-Webhook-Signature` (HMAC-SHA256) header and deduplicated by `event_id`.

**Payload envelope**

```json
{
  "event": "call.ended",
  "event_id": "uuid",
  "occurred_at": "ISO-8601",
  "organization_id": "uuid",
  "data": { }
}
```

See [Send a message after a call](#send-a-message-after-a-call) for a full payload.

n8n must be reachable at a public `https` address. To test on a local n8n, turn off
**Auto-Register Subscription** and POST the envelope to the webhook URL.

## Examples

You can import more examples from [`templates/`](https://github.com/SoftBoom-SRL/n8n-nodes-yourang/tree/master/templates).

### Save a new customer

Add a **Yourang** node after a form or a CRM trigger:

| Parameter | Value |
|-----------|-------|
| Resource | Contact |
| Operation | Create |
| First Name | `John` |
| Phone Number | `+12025550143` |
| Email | `john.doe@example.com` |

Output:

```json
{
  "ok": true,
  "data": {
    "id": "123e4567-e89b-12d3-a456-426614174000",
    "first_name": "John",
    "last_name": null,
    "email": "john.doe@example.com",
    "phone_number": "+12025550143",
    "address": null,
    "last_call_time": null
  }
}
```

### List the latest completed calls

| Parameter | Value |
|-----------|-------|
| Resource | Call History |
| Operation | Get Many |
| Limit | `10` |
| Filters > Call Status | Completed |
| Filters > Sort | Created At (Descending) |

The node returns one item with the calls in `data`. Add a **Split Out** node on `data` to get one item
per call. Output, shortened:

```json
{
  "ok": true,
  "data": [
    {
      "id": "550e8400-e29b-41d4-a716-446655440000",
      "created_at": "2027-01-15T10:33:05Z",
      "is_outbound": false,
      "status": "Completed",
      "from_number": "+12025550143",
      "to_number": "+12025550199",
      "duration": 180,
      "transcript_summary": "John asked to move his appointment to Friday."
    }
  ],
  "meta": { "limit": 10, "offset": 0, "total_items": 50 }
}
```

### Send a message after a call

1. Add a **Yourang Trigger** with **Events** set to Call Ended. It returns:

   ```json
   {
     "event": "call.ended",
     "event_id": "7f1f0c1e-5a3b-4a55-9d0c-2b8f6f0f4c11",
     "occurred_at": "2027-01-15T10:33:05Z",
     "organization_id": "0b9c2f7e-3d1a-4c55-8e21-6a7d9b1c2e33",
     "data": {
       "call_id": "550e8400-e29b-41d4-a716-446655440000",
       "status": "Completed",
       "is_outbound": false,
       "from_number": "+12025550143",
       "to_number": "+12025550199",
       "duration": 180,
       "transcript_ref": "550e8400-e29b-41d4-a716-446655440000"
     }
   }
   ```

2. Add an **If** node, so that only calls you receive go on: `{{ $json.data.is_outbound }}` is false.
3. Add a **Yourang** node on the true branch:

   | Parameter | Value |
   |-----------|-------|
   | Resource | WhatsApp |
   | Operation | Send Template |
   | To Phone | `{{ $json.data.from_number }}` |
   | Template Name | the name of an approved template |
   | Template Language | `en` |

## Compatibility

- **Minimum n8n version**: 1.0.0
- **Node.js**: >= 20.15

## Development

```bash
npm ci
npm run lint
npm test      # builds first
npm run dev   # n8n with this node loaded
```

## Resources

- [yourang.ai](https://yourang.ai) -- product website
- [Yourang Dashboard](https://app.yourang.ai) -- Manage your account and API keys
- [API Documentation](https://developers.yourang.ai) -- Full API reference
- [n8n Community Nodes](https://docs.n8n.io/integrations/community-nodes/) -- n8n docs

## License

[MIT](LICENSE.md)
