// Runs Claude Code without write tools and returns its structured answer.
import { spawnSync } from 'node:child_process';

export const MODEL = process.env.N8N_REVIEW_MODEL || 'claude-opus-5-6';
const SECRETS = ['CLAUDE_CODE_OAUTH_TOKEN', 'ANTHROPIC_API_KEY'];

export function askClaude({ prompt, schema, tools = '', cwd, addDir }) {
	if (!SECRETS.some((name) => process.env[name])) {
		throw new Error(`Set one of these repository secrets: ${SECRETS.join(', ')}`);
	}
	const args = [
		'-p',
		'--model', MODEL,
		'--tools', tools,
		// The package under review may carry its own Claude settings, hooks and MCP servers
		'--setting-sources', '',
		'--strict-mcp-config',
		'--disable-slash-commands',
		'--no-session-persistence',
		'--disallowed-tools', 'Read(//proc/**)',
		'--output-format', 'json',
		'--json-schema', JSON.stringify(schema),
		...(addDir ? ['--add-dir', addDir] : []),
	];
	const run = spawnSync(process.env.CLAUDE_BIN || 'claude', args, {
		cwd,
		input: prompt,
		encoding: 'utf8',
		maxBuffer: 64 * 1024 * 1024,
		timeout: 25 * 60 * 1000,
	});
	if (run.error) throw run.error;
	let reply;
	try {
		reply = JSON.parse(run.stdout);
	} catch {
		throw new Error(`Claude gave no JSON: ${withoutSecrets(run.stderr || run.stdout).slice(0, 500)}`);
	}
	if (reply.is_error || !reply.structured_output) {
		throw new Error(`Claude did not finish: ${withoutSecrets(String(reply.result)).slice(0, 500)}`);
	}
	return { answer: reply.structured_output, cost: reply.total_cost_usd ?? 0 };
}

/** The report becomes a public comment, and GitHub does not mask secrets in comments. */
export function withoutSecrets(text) {
	return SECRETS.reduce(
		(clean, name) => (process.env[name] ? clean.replaceAll(process.env[name], '***') : clean),
		text,
	);
}
