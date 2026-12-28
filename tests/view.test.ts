import { test } from 'node:test';
import assert from 'node:assert/strict';
import { groupSessions, type DriveFile } from '../lib/parse.ts';
import {
  fileSize, filterSessions, fullDate, groupByMonth, isFiltering, isIsoDate, kindSummary,
  pagePath, searchKey, sessionName, sessionSections, skillsIn, type Filter,
} from '../lib/view.ts';

const PDF = 'application/pdf';
const DOC = 'application/vnd.google-apps.document';
const f = (id: string, name: string, mimeType: string, day: string): DriveFile =>
  ({ id, name, mimeType, createdTime: `${day}T05:00:00Z` });

const sessions = groupSessions([
  f('1', 'L - Bài nghe Đà Lạt.mp3', 'audio/mpeg', '2026-11-18'),
  f('2', 'R - Passage 2.pdf', PDF, '2026-11-18'),
  f('3', 'W - Task 1', DOC, '2026-11-18'),
  f('4', 'Từ vựng.pdf', PDF, '2026-11-18'),
  f('5', '12.mp3', 'audio/mpeg', '2026-11-13'),
  f('6', 'S - Part 1.jpg', 'image/jpeg', '2026-10-31'),
]);
const none: Filter = { query: '', skill: '', kind: '' };
const ids = (filter: Partial<Filter>) =>
  filterSessions(sessions, { ...none, ...filter }).map((s) => s.files.map((x) => x.id));

test('session name and full date', () => {
  assert.equal(sessionName('2026-11-18'), 'Buổi 18/11');
  assert.equal(fullDate('2026-11-18'), 'Thứ Tư, 18/11/2026');
  assert.equal(fullDate('2026-11-22'), 'Chủ Nhật, 22/11/2026');
});

test('isIsoDate accepts only real YYYY-MM-DD dates', () => {
  assert.ok(isIsoDate('2026-11-18'));
  for (const bad of ['2026-02-31', '2026-13-01', '18-11-2026', '2026-11-18x', '']) assert.ok(!isIsoDate(bad), bad);
});

test('file sizes', () => {
  assert.equal(fileSize('3250000'), '3,1 MB');
  assert.equal(fileSize('300700'), '294 KB');
  assert.equal(fileSize('10'), '1 KB');
  assert.equal(fileSize(undefined), undefined);
});

test('months keep newest-first order', () => {
  const months = groupByMonth(sessions);
  assert.deepEqual(months.map((m) => m.label), ['Tháng 11/2026', 'Tháng 10/2026']);
  assert.deepEqual(months[0].sessions.map((s) => s.date), ['2026-11-18', '2026-11-13']);
});

test('search ignores case and Vietnamese marks, composed or not', () => {
  assert.equal(searchKey('Đề Đọc'), 'de doc');
  assert.equal(searchKey('Từ vựng'.normalize('NFD')), searchKey('Từ vựng'.normalize('NFC')));
  assert.deepEqual(ids({ query: 'da lat' }), [['1']]);
  assert.deepEqual(ids({ query: '  LẠT  bai ' }), [['1']]); // words in any order
  assert.deepEqual(ids({ query: 'zzz' }), []);
});

test('skill and type filters combine and drop sessions with no match', () => {
  assert.deepEqual(ids({ skill: 'Listening' }), [['1'], ['5']]);
  assert.deepEqual(ids({ kind: 'pdf' }), [['2', '4']]);
  assert.deepEqual(ids({ kind: 'pdf', skill: 'Reading' }), [['2']]);
  assert.deepEqual(ids({ kind: 'image', skill: 'Reading' }), []);
});

test('no filter keeps everything', () => {
  assert.ok(!isFiltering({ ...none, query: '  ' }));
  assert.ok(isFiltering({ ...none, kind: 'pdf' }));
  assert.deepEqual(filterSessions(sessions, none), sessions);
});

test('session sections: notes first, then skills, then the rest', () => {
  const s = sessions[0];
  assert.deepEqual(sessionSections(s.files).map((x) => [x.title, x.files.map((y) => y.id)]), [
    ['Ghi chú buổi học', ['3']],
    ['Listening', ['1']],
    ['Reading', ['2']],
    ['Tài liệu khác', ['4']],
  ]);
  assert.deepEqual(skillsIn(s.files), ['Listening', 'Reading', 'Writing']);
});

test('kind summary counts each type once, in fixed order', () => {
  assert.equal(kindSummary(sessions[0].files), '1 ghi chú · 1 bài nghe · 2 PDF');
  assert.equal(kindSummary(sessions[2].files), '1 ảnh');
  assert.equal(kindSummary([]), '');
});

test('page links carry the resource key', () => {
  assert.equal(pagePath('/preview/abc'), '/preview/abc');
  assert.equal(pagePath('/class/abc/sig', '2026-11-18', '0-k'), '/class/abc/sig/2026-11-18?rk=0-k');
});
