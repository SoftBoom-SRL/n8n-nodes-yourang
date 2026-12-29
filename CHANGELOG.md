# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [0.11.1] - 2026-12-29

### Fixed
- **Trigger**: activation fails with a clear message when yourang cannot confirm the subscription, for
  example with a wrong API key. Before, the workflow became active without a warning
- **Order** and **Wallet**: nodes added before 0.11.0 read the Created After filter as they did before
- **Agent Tool > Update**, old form: the descriptions say which values leave the setting unchanged
- **Workflow > Get Many**: the Is Enabled description says that off returns the disabled workflows

### Added
- README: three worked examples

## [0.11.0] - 2026-12-29

### Added
- **WhatsApp**: read conversations, messages and templates, send texts and templates
- **Website Chat**: read conversations
- **Report**: what the agents did in a period
- **Event**: Create, plus summary, description, party size and custom fields
- **Contact**: Get History, custom fields, text search
- **Agent**: Update. **Agent Tool**: Place Order and the newer booking and transfer settings
- **Call History**: Get Reasons, filters by date and by calling or called number
- **Workflow**: Execute for Contact List, input data in Execute
- **Trigger**: seven WhatsApp, website chat and campaign events
- The node can be used as a tool by an n8n AI Agent

### Changed
- Dates without an offset are read in the timezone of the workflow, filters included
- Agent Tool > Update sends only the fields you add. Nodes already in a workflow keep the old form
- The credential test fails with a wrong API key
- With "continue on error", the output also carries the reason given by the API

### Fixed
- Event > Update failed because it used PUT, and always sent a status
- Agent Tool > Update could not switch off a tool or its SMS, and sent departments as text
- Call History offered filters the API does not have (call type, In Progress, Cancelled). Call type was
  ignored and the two statuses never matched a call, so saved workflows return the same calls
- The trigger answers 401 to a wrong signature
- The templates did not load the node

## [0.7.0] - 2026-04-02

### Changed
- Wrap HTTP errors in `NodeApiError` for proper status code and response display in n8n UI
- Use `NodeConnectionTypes.Main` instead of string literals for inputs/outputs
- Remove unused `requestDefaults` block (dead code in programmatic-style node)
- Remove `overrides` section from package.json for n8n Cloud compatibility
- Add icon to credential file for consistent branding

### Added
- GitHub Actions publish workflow with npm provenance
- Updated README with full operations reference and improved documentation

## [0.6.0] - 2025-12-10

### Added
- **Workflow Resource:** Execute, get details, list workflows, and track executions

### Fixed
- Fix execute operation

## [0.5.1] - 2025-11-28

### Fixed
- Move n8n from dependencies to devDependencies

## [0.5.0] - 2025-01-14

### Added
- **Agent Resource:** Get and list AI agents
- **Agent Tool Resource:** Get, list, and update agent tool configurations
- Open all day / closed all day scheduling modes for agent tools

## [0.4.0] - 2024-12-05

### Added
- Custom context support for action execution
- Advanced filters for list operations (pagination, sort, status)

### Changed
- Improved error handling across all resources
- Enhanced project structure

## [0.3.0] - 2024-11-15

### Added
- Advanced filtering options for action and contact list operations
- Offset, sort, and status filters

## [0.2.0] - 2024-09-24

### Added
- **Event Resource:** Full CRUD with date range filtering and status management
- **Call History:** Get Transcript operation
- **Contact:** Phone number-based get, update, and delete operations

### Changed
- Updated API support

## [0.1.1] - 2024-09-22

### Changed
- Updated package metadata and README documentation

## [0.1.0] - 2024-09-21

### Added
- Initial release
- Call History resource (get, get many)
- Contact resource (create, get, get many, update, delete)
- Action resource (execute single, execute batch, history)
- Bearer token authentication
