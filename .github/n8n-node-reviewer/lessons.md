# Lessons

What n8n's reviewers sent back, one lesson per rejection. The reviewer checks all of them at every
run. Only lessons the scanner cannot check on its own belong here.

Add one with a comment on any issue or pull request: `@claude /learn <what n8n wrote>`.

## secrets-stay-on-host

**Check:** requests that carry credentials go only to the configured base URL. A URL taken from an API
response, such as `status_url` or `next`, never gets the API key, unless its host is checked first.
**Source:** https://github.com/geonodecom/integration-n8n/pull/17 (high)

## check-exists-only-404

**Check:** in a trigger, `checkExists` treats only "not found" as a missing webhook. An invalid key, a
rate limit or an outage must raise an error, or n8n registers a duplicate. Logging the error and
returning `false` is still wrong. `delete` keeps the stored id when the call fails.
**Source:** https://github.com/geonodecom/integration-n8n/pull/17 (high)

## descriptions-match-behaviour

**Check:** each parameter description says what the code really does with the value. Look hard at
descriptions copied from one operation to another, above all on delete and bulk operations.
**Source:** https://github.com/g-digital-by-Garrigues/MCP_Market_Distribution/issues/261

## readme-worked-examples

**Check:** the README has usage examples with their parameters and output, and the steps to get the
credentials. A list of operations is not enough.
**Source:** https://github.com/TimeTackle/n8n-nodes-timetackle/pull/2 (medium)

## operations-under-a-resource

**Check:** several operations on the same thing sit under a Resource parameter. When adding it to a
published node, set a default, so saved workflows still load.
**Source:** https://github.com/wizcut-app/n8n-nodes-wizcut/pull/4 (medium)

## explain-ignored-errors

**Check:** no `catch` hides an error without a reason. If ignoring it is right, a comment says why.
**Source:** https://github.com/artus-engineering/n8n-nodes-loki/pull/5 (medium)

## no-lint-suppressions

**Check:** no `eslint-disable` comment in `nodes/` or `credentials/`. n8n's scanner ignores these
comments, so a clean local lint hides an error that n8n will see.
**Source:** https://github.com/apify/n8n-nodes-apify/issues/160

## tests-outside-nodes

**Check:** tests and fixtures are outside `nodes/` and `credentials/`. n8n lints everything there as
node code, and flags the imports and the fake ids that tests need.
**Source:** https://github.com/apify/n8n-nodes-apify/issues/160

## codex-node-version

**Check:** `nodeVersion` in the codex file is the node's `defaultVersion`, or its highest version, and
not the package version. A new node version changes it too.
**Source:** https://github.com/apify/n8n-nodes-apify/issues/160 (low)

## no-bundled-sdk

**Check:** no third-party SDK is bundled into the build to get around the ban on dependencies. It brings
in Node built-ins and globals that n8n Cloud refuses. Call the API with n8n's HTTP helpers.
**Source:** https://github.com/langwatch/n8n-nodes/pull/1

## release-config-outside-package-json

**Check:** `package.json` has no `release` block for semantic-release. The scanner reads its branch names
as package names. Move it to `.releaserc.json`.
**Source:** https://github.com/mittwald/n8n-nodes/pull/102

## saved-workflows-keep-working

**Check:** the change does not rename or remove a parameter, an option value or an output field of a
published node version, nor change what one does. Those need a new node version, with the old one kept.
A required field inside a collection must not share its name with a top-level parameter: n8n validates
the wrong one.
**Source:** https://docs.n8n.io/connect/create-nodes/build-your-node/reference/versioning

## github-matches-npm

**Check:** when you submit, the version on the default branch is the one on npm. A pull request that
changes what ships raises the version in `package.json` and adds a changelog entry, and the package is
published from that commit.
**Source:** https://community.n8n.io/t/creator-portal-n8n-nodes-hibira-review-still-shows-resolved-version-mismatch/325906

## release-commit-stays-reachable

**Check:** The package is published from a commit that stays on GitHub, such as one on the default branch or under a tag that is kept. Do not rewrite that history or delete that tag after the release. n8n's scanner downloads the source at the commit named in the npm provenance and lints it with the published package, so if the commit is gone the check cannot pass.
**Source:** https://github.com/SoftBoom-SRL/n8n-nodes-yourang/pull/7#issuecomment-8182684286
