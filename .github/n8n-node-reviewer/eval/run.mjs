// Reviews a package with planted errors, taken from real n8n rejections that n8n's scanner cannot see.
// Fails when the reviewer misses one, or when it blocks something correct.
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
import { render, review } from '../review.mjs';

const packageDir = fileURLToPath(new URL('./package', import.meta.url));
const { planted, correct } = JSON.parse(fs.readFileSync(new URL('./expected.json', import.meta.url), 'utf8'));

const result = await review({ packageDir });
const blocking = result.findings.filter((finding) => finding.severity === 'blocking');
const hit = ({ file, words }) => blocking.some((finding) =>
	finding.file === file && new RegExp(words, 'i').test(`${finding.title} ${finding.problem} ${finding.fix}`));

const missed = planted.filter((item) => !hit(item));
const wrong = correct.filter(hit);
const summary = [
	`Found ${planted.length - missed.length} of ${planted.length} planted errors, ${wrong.length} false alarms, $${result.cost.toFixed(2)}.`,
	...missed.map(({ name }) => `- Missed: ${name}`),
	...wrong.map(({ name }) => `- False alarm: ${name}`),
].join('\n');

const { markdown } = render(result);
console.log(`${summary}\n\n${markdown}`);
if (process.env.GITHUB_STEP_SUMMARY) fs.appendFileSync(process.env.GITHUB_STEP_SUMMARY, `${summary}\n\n${markdown}`);
process.exitCode = missed.length + wrong.length > 0 ? 1 : 0;
