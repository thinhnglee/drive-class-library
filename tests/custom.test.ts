// The app with its own categories and in English. SITE_CONFIG must be set before the imports.
import { test } from 'node:test';
import assert from 'node:assert/strict';

process.env.SITE_CONFIG = JSON.stringify({
  language: 'en',
  categories: [
    { name: 'Grammar', prefix: 'G' },
    { name: 'Đề thi', prefix: 'ĐT' },
    { name: 'Songs', prefix: 'S', audio: true },
  ],
});
const { fileSkill, groupSessions, OTHER } = await import('../lib/parse.ts');
const { fileSize, filterSessions, sessionSections, SKILLS, skillsIn } = await import('../lib/view.ts');
const { languages, text } = await import('../lib/text.ts');

const f = (id: string, name: string, mimeType = 'application/pdf') =>
  ({ id, name, mimeType, createdTime: '2026-11-18T05:00:00Z' });
const sessions = groupSessions([
  f('1', 'G - Unit 1.pdf'), f('2', 'đt - 01.pdf'.normalize('NFD')), f('3', 'track.mp3', 'audio/mpeg'),
  f('4', 'L - Part 1.pdf'), f('5', 'G - 2026-11-18 rules.mp3', 'audio/mpeg'),
]);

test('files are sorted into the categories from the config', () => {
  assert.equal(fileSkill('g-Unit 2.pdf', 'pdf'), 'Grammar');
  assert.equal(fileSkill('L - Part 1.pdf', 'pdf'), OTHER); // L is no longer a prefix
  assert.equal(fileSkill('track.mp3', 'audio'), 'Songs');
});

test('the filter offers exactly the categories that files are sorted into', () => {
  assert.deepEqual(SKILLS, ['Grammar', 'Đề thi', 'Songs']);
  const found = SKILLS.map((skill) => filterSessions(sessions, { query: '', skill, kind: '' })
    .flatMap((s) => s.files.map((x) => x.id)).sort());
  assert.deepEqual(found, [['1', '5'], ['2'], ['3']]);
  assert.deepEqual(skillsIn(sessions[0].files), SKILLS);
});

test('session sections follow the same categories, and their ids have no spaces', () => {
  const sections = sessionSections(sessions[0].files);
  assert.deepEqual(sections.map((s) => s.title), ['Grammar', 'Đề thi', 'Songs', 'Other materials']);
  assert.equal(sections.reduce((n, s) => n + s.files.length, 0), 5);
  for (const s of sections) assert.match(s.key, /^\w+$/);
});

test('English text is complete and has no Vietnamese left', () => {
  assert.equal(text, languages.en);
  assert.equal(text.skillLabel, 'Category');
  assert.equal(text.kindCount(1, 'audio'), '1 audio file');
  assert.equal(text.kindCount(2, 'pdf'), '2 PDFs');
  assert.equal(fileSize('3250000'), '3.1 MB');
  const words: string[] = [];
  const walk = (en: unknown, vi: unknown): void => {
    if (typeof en === 'string') words.push(en);
    else if (typeof en === 'function') words.push(String(en));
    else {
      assert.deepEqual(Object.keys(en as object), Object.keys(vi as object));
      for (const k of Object.keys(en as object)) walk((en as Record<string, unknown>)[k], (vi as Record<string, unknown>)[k]);
    }
  };
  walk(languages.en, languages.vi);
  for (const w of words) assert.doesNotMatch(w, /[À-ỹ]/u, w);
});
