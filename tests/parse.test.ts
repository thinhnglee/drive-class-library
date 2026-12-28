import { test } from 'node:test';
import assert from 'node:assert/strict';
import { sessionDate, fileKind, fileSkill, groupSessions, type DriveFile } from '../lib/parse.ts';

// Vietnam local time -> RFC 3339 UTC, the way Drive returns createdTime.
const vn = (local: string) => new Date(`${local}:00+07:00`).toISOString();

// Real names from the teacher's Zalo group; upload times taken from the Zalo posts.
const zalo: Array<[string, string, string, 'name' | 'upload']> = [
  ['26122026.mp3', '2026-12-26T20:12', '2026-12-26', 'name'],
  ['26122026.pdf', '2026-12-26T20:12', '2026-12-26', 'name'],
  ['11122026.mp3', '2026-12-11T19:50', '2026-12-11', 'name'],
  ['11122026.pdf', '2026-12-11T19:50', '2026-12-11', 'name'],
  ['81.mp3', '2026-12-18T19:50', '2026-12-18', 'upload'],
  ['85.mp3', '2026-12-18T19:50', '2026-12-18', 'upload'],
  ['18122026.pdf', '2026-12-18T19:50', '2026-12-18', 'name'],
  ['22112202636.mp3', '2026-12-21T19:50', '2026-12-21', 'upload'],
  ['21122026.pdf', '2026-12-21T19:50', '2026-12-21', 'name'],
  ['25122026.mp3', '2026-12-25T19:51', '2026-12-25', 'name'],
  ['25122026.pdf', '2026-12-25T19:51', '2026-12-25', 'name'],
];

for (const [name, uploaded, expected, source] of zalo) {
  test(`Zalo name ${name} -> ${expected} (${source})`, () => {
    assert.deepEqual(sessionDate(name, vn(uploaded)), { date: expected, source });
  });
}

test('late upload keeps the date in the name', () => {
  assert.deepEqual(sessionDate('25122026.mp3', vn('2026-12-28T21:00')), { date: '2026-12-25', source: 'name' });
});

test('early upload within 30 days keeps the date in the name', () => {
  assert.deepEqual(sessionDate('2027-01-12 Test 3.mp3', vn('2026-12-28T20:00')), { date: '2027-01-12', source: 'name' });
});

test('name date too far from the upload falls back to the upload day', () => {
  assert.deepEqual(sessionDate('01012020.mp3', vn('2026-12-28T20:00')), { date: '2026-12-28', source: 'upload' });
});

test('impossible calendar date falls back to the upload day', () => {
  assert.deepEqual(sessionDate('31022026.pdf', vn('2026-02-20T19:00')), { date: '2026-02-20', source: 'upload' });
});

test('upload day uses Vietnam time, not UTC', () => {
  // 06:30 on 19/12 in Vietnam is still 18/12 in UTC.
  assert.deepEqual(sessionDate('81.mp3', vn('2026-12-19T06:30')), { date: '2026-12-19', source: 'upload' });
  assert.deepEqual(sessionDate('81.mp3', '2026-12-18T23:30:00.000Z'), { date: '2026-12-19', source: 'upload' });
});

test('8 digits followed by text still count', () => {
  assert.deepEqual(sessionDate('26122026 (1).mp3', vn('2026-12-26T20:15')), { date: '2026-12-26', source: 'name' });
});

test('file kinds come from the MIME type only', () => {
  assert.equal(fileKind('audio/mpeg'), 'audio');
  assert.equal(fileKind('audio/mp4'), 'audio');
  assert.equal(fileKind('application/pdf'), 'pdf');
  assert.equal(fileKind('image/jpeg'), 'image');
  assert.equal(fileKind('application/vnd.google-apps.document'), 'doc');
  assert.equal(fileKind('application/vnd.openxmlformats-officedocument.wordprocessingml.document'), 'other');
  assert.equal(fileKind(''), 'other');
});

test('skill: optional prefix, audio defaults to Listening, else General', () => {
  assert.equal(fileSkill('S - Part 1.jpg', 'image'), 'Speaking');
  assert.equal(fileSkill('r-Passage 2.pdf', 'pdf'), 'Reading');
  assert.equal(fileSkill('W -Task 1 park maps', 'doc'), 'Writing');
  assert.equal(fileSkill('81.mp3', 'audio'), 'Listening');
  assert.equal(fileSkill('21122026.pdf', 'pdf'), 'General');
  assert.equal(fileSkill('Speaking tips.pdf', 'pdf'), 'General'); // no keyword guessing
  assert.equal(fileSkill('Lesson notes.pdf', 'pdf'), 'General'); // "L" without a dash is not a prefix
});

test('groupSessions: one session per date, newest first, folders ignored, fixed order', () => {
  const f = (id: string, name: string, mimeType: string, local: string): DriveFile =>
    ({ id, name, mimeType, createdTime: vn(local) });
  const sessions = groupSessions([
    f('1', '21122026.pdf', 'application/pdf', '2026-12-21T19:50'),
    f('2', '22112202636.mp3', 'audio/mpeg', '2026-12-21T19:50'),
    f('3', 'S - Part 1.jpg', 'image/jpeg', '2026-12-21T19:54'),
    f('4', 'W - Task 1 olive oil', 'application/vnd.google-apps.document', '2026-12-21T20:00'),
    f('5', '26122026.mp3', 'audio/mpeg', '2026-12-26T20:12'),
    f('6', 'old', 'application/vnd.google-apps.folder', '2026-12-20T10:00'),
    f('7', 'notes.docx', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document', '2026-12-21T20:01'),
  ]);
  assert.deepEqual(sessions.map((s) => s.date), ['2026-12-26', '2026-12-21']);
  const s21 = sessions[1];
  assert.equal(s21.title, 'W - Task 1 olive oil');
  assert.deepEqual(s21.files.map((x) => x.id), ['4', '2', '1', '3', '7']);
  assert.deepEqual(s21.files.map((x) => x.skill), ['Writing', 'Listening', 'General', 'Speaking', 'General']);
});

test('empty folder gives no sessions', () => {
  assert.deepEqual(groupSessions([]), []);
});
