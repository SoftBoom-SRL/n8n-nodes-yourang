# n8n node reviewer

A Claude reviewer for n8n community nodes. It tells you what n8n would send back before you submit.
It works with any node package.

When a pull request opens, it:

1. downloads n8n's documentation, so it always applies today's rules
2. runs n8n's own package scanner on the build
3. reads the whole package and checks it against the documentation and [lessons.md](lessons.md)
4. posts one comment and sets the `n8n node review` status

| Comment | What it does |
|---|---|
| `@claude /review` | Reviews the pull request again |
| `@claude /learn <what n8n wrote>` | Opens a pull request that adds the lesson |

Only people who can write to the repository can use them. A pull request from a fork waits for
`@claude /review`.

## How it improves

After each submission, paste what n8n wrote in a `/learn` comment. If a lesson already covered it, the
lesson gets sharper. Before you merge the lesson, run the eval workflow on its branch: it checks that the
reviewer still finds the planted errors.

## Install it in another repository

1. Copy this folder and the three `n8n-node-review*.yml` workflows.
2. Add the secret `CLAUDE_CODE_OAUTH_TOKEN` (from `claude setup-token`) or `ANTHROPIC_API_KEY`.
3. For `/learn`, allow GitHub Actions to create pull requests, in Settings > Actions > General.

The package needs `npm ci` and `npm run build`. To change the model, set the repository variable
`N8N_REVIEW_MODEL`.

## Limits

It cannot see npm account settings or the Creator Portal: it lists those under "Check by hand".
n8n checks provenance only after you publish.
