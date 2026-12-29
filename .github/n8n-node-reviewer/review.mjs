// Reviews an n8n node package the way n8n does before it verifies it.
// node review.mjs --package <dir> [--scan scan.json] [--diff changes.diff] [--out <dir>]
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseArgs } from 'node:util';
import { askClaude, withoutSecrets } from './claude.mjs';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const DOCS = 'https://docs.n8n.io';
const CORE_PAGES = [
	'verification-guidelines', 'submit-community-nodes', 'ux-guidelines', 'code-standards',
	'node-ui-design', 'error-handling', 'codex-files', 'credentials-files', 'versioning',
];
const MAX_DIFF = 150_000;

export const SCHEMA = {
	type: 'object',
	additionalProperties: false,
	required: ['findings', 'checklist'],
	properties: {
		findings: {
			type: 'array',
			items: {
				type: 'object',
				additionalProperties: false,
				required: ['severity', 'title', 'file', 'line', 'problem', 'fix', 'source', 'inDiff'],
				properties: {
					severity: { enum: ['blocking', 'advice'] },
					title: { type: 'string' },
					file: { type: 'string' },
					line: { type: 'integer' },
					problem: { type: 'string' },
					fix: { type: 'string' },
					source: { type: 'string' },
					inDiff: { type: 'boolean' },
				},
			},
		},
		checklist: {
			type: 'array',
			items: {
				type: 'object',
				additionalProperties: false,
				required: ['requirement', 'source', 'result', 'note'],
				properties: {
					requirement: { type: 'string' },
					source: { type: 'string' },
					result: { enum: ['ok', 'problem', 'unknown', 'n/a'] },
					note: { type: 'string' },
				},
			},
		},
	},
};

async function get(url) {
	const response = await fetch(url, { signal: AbortSignal.timeout(30_000) });
	if (!response.ok) throw new Error(`${url} answered ${response.status}`);
	return response;
}

/** Downloads every page about creating nodes, so a new or changed rule counts from the next review. */
export async function downloadDocs(dir) {
	const index = await (await get(`${DOCS}/llms.txt`)).text();
	const urls = [...new Set(index.match(/https:\/\/docs\.n8n\.io\/[^\s)]*\/create-nodes\/[^\s)]*\.md/g) ?? [])]
		.filter((url) => !url.includes('/tutorial-'));
	const pages = await Promise.all(
		urls.map(async (url) => {
			const name = path.basename(url, '.md');
			const file = `${new URL(url).pathname.slice(1).replaceAll('/', '_')}`;
			fs.writeFileSync(path.join(dir, file), await (await get(url)).text());
			return { url: url.replace(/\.md$/, ''), file, core: CORE_PAGES.includes(name) };
		}),
	);
	const missing = CORE_PAGES.filter((name) => !pages.some(({ url }) => url.endsWith(`/${name}`)));
	// Without its rules the review would pass anything
	if (missing.length > 0) throw new Error(`n8n moved these pages, update CORE_PAGES: ${missing.join(', ')}`);
	return pages;
}

async function published(name) {
	const facts = { npm: 'not published', approvedByN8n: 'not found' };
	try {
		const npm = await (await get(`https://registry.npmjs.org/${name.replace('/', '%2f')}`)).json();
		const latest = npm.versions[npm['dist-tags'].latest];
		facts.npm = {
			latest: latest.version,
			repository: latest.repository,
			author: latest.author,
			maintainers: npm.maintainers?.map((maintainer) => maintainer.name),
			license: latest.license,
			provenance: Boolean(latest.dist?.attestations),
		};
		const query = new URLSearchParams({ 'filters[packageName][$eq]': name });
		const n8n = await (await get(`https://api.n8n.io/api/community-nodes?${query}`)).json();
		if (n8n.data.length > 0) {
			facts.approvedByN8n = n8n.data.map(({ attributes }) => `${attributes.name}: ${attributes.npmVersion}`);
		}
	} catch (error) {
		facts.note = `Could not read everything: ${error.message}`;
	}
	return facts;
}

export const lessonIds = (lessons) => [...lessons.matchAll(/^## (\S+)$/gm)].map((match) => match[1]);

/** Keeps only the findings that quote a rule we gave Claude. The others may be invented. */
export function withKnownSource(findings, pages, lessons) {
	const ids = lessonIds(lessons).map((id) => `lesson:${id}`);
	const urls = pages.map(({ url }) => url);
	return findings.filter(({ source }) =>
		ids.includes(source) || urls.includes(source.replace(/#.*$/, '').replace(/\.md$/, '')));
}

const fromScanner = (scan) => [
	...(scan?.findings ?? []).map((item) => ({ ...item, severity: 'blocking' })),
	...(scan?.warnings ?? []).map((item) => ({ ...item, severity: 'advice' })),
];

// Model text goes into a comment: no HTML and no mentions outside code spans
const safe = (text) => String(text)
	.replace(/\s+/g, ' ')
	.split(/(`[^`]*`)/)
	.map((part, i) => (i % 2 ? part : part.replace(/</g, '&lt;').replace(/@(?=\w)/g, '@\u200b')))
	.join('');
const cell = (text) => safe(text).replace(/\|/g, '\\|');
const code = (text) => `\`${String(text).replace(/[`\s]+/g, ' ')}\``;
const link = (source) =>
	source.startsWith('lesson:') ? code(source) : `[n8n docs](${source.replace(/[()\s]/g, encodeURIComponent)})`;

export function render({ findings, checklist, scan, dropped = 0, cost, footer }) {
	const scanner = fromScanner(scan);
	const blocking = [...scanner, ...findings].filter((item) => item.severity === 'blocking').length;
	const scanned = scan?.status === 'passed' || scan?.status === 'failed';
	const lines = ['# n8n node review', ''];
	if (blocking > 0) lines.push(`❌ **n8n would send this back: ${blocking} to fix.**`);
	else if (!scanned) lines.push("⚠️ **Nothing to fix found, but n8n's scanner did not run.**");
	else lines.push('✅ **Ready to submit to n8n.**');

	const block = (title, severity) => {
		const own = findings.filter((item) => item.severity === severity);
		const scans = scanner.filter((item) => item.severity === severity);
		if (own.length + scans.length === 0) return;
		lines.push('', `## ${title}`, '');
		for (const item of own) {
			const old = item.inDiff ? '' : ' _Already there before this pull request._';
			lines.push(`- **${safe(item.title)}** ${code(`${item.file}:${item.line}`)}: ${safe(item.problem)}${old}`);
			lines.push(`  **Fix:** ${safe(item.fix)} (${link(item.source)})`);
		}
		for (const item of scans) {
			lines.push(`- ${code(`${item.file}:${item.line}`)}: ${safe(item.message)} (${code(item.rule ?? 'scanner')})`);
		}
	};
	block('To fix', 'blocking');
	block('Advice', 'advice');

	if (!scanned) lines.push('', `Scanner: ${safe(scan?.message ?? 'no result')}`);
	const unknown = checklist.filter((row) => row.result === 'unknown');
	if (unknown.length > 0) {
		lines.push('', '## Check by hand', '', ...unknown.map((row) => `- ${safe(row.requirement)}: ${safe(row.note)}`));
	}
	lines.push('', `<details><summary>${checklist.length} requirements checked</summary>`, '', '| Requirement | Result | Note |', '|---|---|---|');
	lines.push(...checklist.map((row) => `| ${cell(row.requirement)} | ${row.result} | ${cell(row.note)} |`));
	lines.push('', '</details>', '');
	if (dropped > 0) lines.push(`${dropped} finding(s) left out: they quoted no known rule.`, '');
	if (cost) lines.push(`Cost: $${cost.toFixed(2)}`, '');
	if (footer) lines.push(footer, '');
	// GitHub refuses comments over 65,536 characters
	return { blocking, markdown: withoutSecrets(lines.join('\n')).slice(0, 65_000) };
}

export async function review({ packageDir, scan, diff = '' }) {
	const docsDir = fs.mkdtempSync(path.join(os.tmpdir(), 'n8n-docs-'));
	const pages = await downloadDocs(docsDir);
	const lessons = fs.readFileSync(path.join(HERE, 'lessons.md'), 'utf8');
	const { name } = JSON.parse(fs.readFileSync(path.join(packageDir, 'package.json'), 'utf8'));
	const prompt = [
		fs.readFileSync(path.join(HERE, 'prompt.md'), 'utf8'),
		'# Lessons', lessons,
		'# Context',
		`## Documentation, in ${docsDir}`,
		...pages.map((page) => `- ${page.file}${page.core ? ' (core)' : ''}: ${page.url}`),
		'## Scanner result', scan ? JSON.stringify(scan) : 'It did not run.',
		'## What npm and n8n know', JSON.stringify(await published(name)),
		'## Diff of the pull request',
		diff ? `${diff.slice(0, MAX_DIFF)}${diff.length > MAX_DIFF ? '\n(cut here, read the files)' : ''}` : 'None: review the package as it is.',
	].join('\n\n');
	const { answer, cost } = askClaude({
		prompt, schema: SCHEMA, tools: 'Read,Grep,Glob', cwd: packageDir, addDir: docsDir,
	});
	const findings = withKnownSource(answer.findings, pages, lessons);
	return { findings, checklist: answer.checklist, dropped: answer.findings.length - findings.length, cost };
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
	const { values } = parseArgs({
		options: {
			package: { type: 'string', default: '.' },
			scan: { type: 'string' },
			diff: { type: 'string' },
			out: { type: 'string', default: 'n8n-review' },
			footer: { type: 'string' },
		},
	});
	const read = (file) => (file && fs.existsSync(file) ? fs.readFileSync(file, 'utf8') : undefined);
	const scan = read(values.scan) && JSON.parse(read(values.scan));
	const result = await review({ packageDir: path.resolve(values.package), scan, diff: read(values.diff) });
	const { blocking, markdown } = render({ ...result, scan, footer: values.footer });
	fs.mkdirSync(values.out, { recursive: true });
	fs.writeFileSync(path.join(values.out, 'review.md'), markdown);
	fs.writeFileSync(path.join(values.out, 'blocking'), String(blocking));
	console.log(markdown);
}
