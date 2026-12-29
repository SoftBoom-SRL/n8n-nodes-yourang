import assert from 'node:assert/strict';
import fs from 'node:fs';
import { test } from 'node:test';
import { withoutSecrets } from './claude.mjs';
import { applyLessons } from './learn.mjs';
import { lessonIds, render, withKnownSource } from './review.mjs';

const lessons = fs.readFileSync(new URL('./lessons.md', import.meta.url), 'utf8');
const finding = {
	severity: 'blocking', title: 'T', file: 'a.ts', line: 1, problem: 'P', fix: 'F', source: 'lesson:no-bundled-sdk', inDiff: true,
};

test('every lesson has an id, a check and a source', () => {
	const sections = lessons.split(/^## /m).slice(1);
	assert.equal(lessonIds(lessons).length, sections.length);
	assert.equal(new Set(lessonIds(lessons)).size, sections.length);
	for (const section of sections) assert.match(section, /\*\*Check:\*\*[\s\S]+\*\*Source:\*\* https:\/\//);
});

test('a finding must quote a rule that exists', () => {
	const pages = [{ url: 'https://docs.n8n.io/connect/create-nodes/x/ux-guidelines' }];
	const sources = [
		'lesson:no-bundled-sdk', 'lesson:invented', `${pages[0].url}.md#errors`, 'https://docs.n8n.io/invented',
	];
	const kept = withKnownSource(sources.map((source) => ({ source })), pages, lessons);
	assert.deepEqual(kept.map(({ source }) => source), [sources[0], sources[2]]);
});

test('the scanner decides together with Claude', () => {
	const scan = { status: 'failed', findings: [{ file: 'b.ts', line: 2, message: 'M', rule: 'r' }], warnings: [] };
	assert.equal(render({ findings: [finding], checklist: [], scan }).blocking, 2);
	assert.match(render({ findings: [], checklist: [], scan: { status: 'passed' } }).markdown, /Ready to submit/);
	assert.doesNotMatch(render({ findings: [], checklist: [] }).markdown, /Ready to submit/);
	assert.doesNotMatch(render({ findings: [], checklist: [], scan: { status: 'error' } }).markdown, /Ready to submit/);
});

test('the comment has no mentions, no HTML and no secrets', () => {
	process.env.ANTHROPIC_API_KEY = 'sk-test-123';
	const { markdown } = render({ findings: [{ ...finding, problem: '@someone <img> sk-test-123' }], checklist: [] });
	assert.doesNotMatch(markdown, /@someone|<img|sk-test-123/);
	assert.equal(withoutSecrets('a sk-test-123'), 'a ***');
});

test('a lesson is added once, then sharpened in place', () => {
	const added = applyLessons(lessons, [{ id: 'new-one', check: 'First.' }], 'https://a');
	assert.deepEqual(lessonIds(added), [...lessonIds(lessons), 'new-one']);
	const last = applyLessons(added, [{ id: 'new-one', check: 'Sharper $& one.' }], 'https://b');
	assert.match(last, /\*\*Check:\*\* Sharper \$& one\.\n\*\*Source:\*\* https:\/\/a, https:\/\/b\n$/);
	const middle = applyLessons(lessons, [{ id: 'no-bundled-sdk', check: 'Sharper.' }], 'https://b');
	assert.deepEqual(lessonIds(middle), lessonIds(lessons));
	assert.match(middle, /https:\/\/b\n\n## /);
});
