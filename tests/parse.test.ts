import { test } from 'node:test';
import assert from 'node:assert/strict';
import { OTHER, sessionDate, fileKind, fileSkill, groupSessions, type DriveFile } from '../lib/parse.ts';

// Vietnam local time -> RFC 3339 UTC, the way Drive returns createdTime.
const vn = (local: string) => new Date(`${local}:00+07:00`).toISOString();

// Made-up names and upload times.
const samples: Array<[string, string, string, 'name' | 'upload']> = [
  ['14052026.mp3', '2026-05-14T09:00', '2026-05-14', 'name'],
  ['14052026.pdf', '2026-05-14T09:00', '2026-05-14', 'name'],
  ['05032026.mp3', '2026-03-05T10:15', '2026-03-05', 'name'],
  ['05032026.pdf', '2026-03-05T10:15', '2026-03-05', 'name'],
  ['12.mp3', '2026-04-09T14:30', '2026-04-09', 'upload'],
  ['34.mp3', '2026-04-09T14:30', '2026-04-09', 'upload'],
  ['09042026.pdf', '2026-04-09T14:30', '2026-04-09', 'name'],
  ['17104202655.mp3', '2026-04-16T11:00', '2026-04-16', 'upload'],
  ['16042026.pdf', '2026-04-16T11:00', '2026-04-16', 'name'],
  ['28052026.mp3', '2026-05-28T08:45', '2026-05-28', 'name'],
  ['28052026.pdf', '2026-05-28T08:45', '2026-05-28', 'name'],
];

for (const [name, uploaded, expected, source] of samples) {
  test(`file name ${name} -> ${expected} (${source})`, () => {
    assert.deepEqual(sessionDate(name, vn(uploaded)), { date: expected, source });
  });
}

test('late upload keeps the date in the name', () => {
  assert.deepEqual(sessionDate('28052026.mp3', vn('2026-05-31T15:00')), { date: '2026-05-28', source: 'name' });
});

test('early upload within 30 days keeps the date in the name', () => {
  assert.deepEqual(sessionDate('2027-01-08 Test 2.mp3', vn('2026-12-24T10:00')), { date: '2027-01-08', source: 'name' });
});

test('name date too far from the upload falls back to the upload day', () => {
  assert.deepEqual(sessionDate('01012020.mp3', vn('2026-05-31T15:00')), { date: '2026-05-31', source: 'upload' });
});

test('a session up to 300 days before the upload keeps the date in the name', () => {
  const uploaded = vn('2026-12-29T19:00');
  assert.deepEqual(sessionDate('15092026.mp3', uploaded), { date: '2026-09-15', source: 'name' });
  assert.deepEqual(sessionDate('04032026.mp3', uploaded), { date: '2026-03-04', source: 'name' }); // 300 days
  assert.deepEqual(sessionDate('03032026.mp3', uploaded), { date: '2026-12-29', source: 'upload' }); // 301 days
});

test('last year typed by mistake falls back to the upload day', () => {
  // Also when the file is uploaded 30 days before its session.
  assert.deepEqual(sessionDate('28122025.mp3', vn('2026-12-29T19:00')), { date: '2026-12-29', source: 'upload' });
  assert.deepEqual(sessionDate('28122025.mp3', vn('2026-11-28T19:00')), { date: '2026-11-28', source: 'upload' });
});

test('impossible calendar date falls back to the upload day', () => {
  assert.deepEqual(sessionDate('31022026.pdf', vn('2026-02-20T10:00')), { date: '2026-02-20', source: 'upload' });
});

test('upload day uses Vietnam time, not UTC', () => {
  // 06:30 on 10/04 in Vietnam is still 09/04 in UTC.
  assert.deepEqual(sessionDate('12.mp3', vn('2026-04-10T06:30')), { date: '2026-04-10', source: 'upload' });
  assert.deepEqual(sessionDate('12.mp3', '2026-04-09T23:30:00.000Z'), { date: '2026-04-10', source: 'upload' });
});

test('8 digits followed by text still count', () => {
  assert.deepEqual(sessionDate('14052026 (1).mp3', vn('2026-05-14T09:05')), { date: '2026-05-14', source: 'name' });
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

test('skill: optional prefix, audio defaults to Listening, else OTHER', () => {
  assert.equal(fileSkill('S - Part 1.jpg', 'image'), 'Speaking');
  assert.equal(fileSkill('r-Passage 2.pdf', 'pdf'), 'Reading');
  assert.equal(fileSkill('W -Task 1 sample chart', 'doc'), 'Writing');
  assert.equal(fileSkill('12.mp3', 'audio'), 'Listening');
  assert.equal(fileSkill('16042026.pdf', 'pdf'), OTHER);
  assert.equal(fileSkill('Speaking tips.pdf', 'pdf'), OTHER); // no keyword guessing
  assert.equal(fileSkill('Lesson notes.pdf', 'pdf'), OTHER); // "L" without a dash is not a prefix
});

test('the date and the prefix work in either order', () => {
  const uploaded = vn('2026-05-15T09:00');
  const may14 = { date: '2026-05-14', source: 'name' };
  for (const name of ['R - 14052026.pdf', 'r-14052026 Passage 2.pdf', '14052026 R - Passage 2.pdf', '14052026 - R - Passage 2.pdf', '2026-05-14 R - Passage 2.pdf']) {
    assert.deepEqual(sessionDate(name, uploaded), may14, name);
    assert.equal(fileSkill(name, 'pdf'), 'Reading', name);
  }
});

test('dashes or dots may separate day, month and year', () => {
  const uploaded = vn('2026-05-15T09:00');
  const may14 = { date: '2026-05-14', source: 'name' };
  // The last one is a Google Docs title, which has no file extension.
  for (const name of ['14-05-2026 R - Passage 2.pdf', '14.05.2026 R - Passage 2.pdf', 'R - 14-05-2026.pdf', 'R - 14.05.2026']) {
    assert.deepEqual(sessionDate(name, uploaded), may14, name);
    assert.equal(fileSkill(name, 'pdf'), 'Reading', name);
  }
  for (const name of ['14-05.2026.pdf', '14-05-20261.pdf', '31-02-2026.pdf', 'Test 14-05-2026.pdf']) {
    assert.equal(sessionDate(name, uploaded).source, 'upload', name);
  }
});

test('long dashes and spaces at the start are read like the plain name', () => {
  const uploaded = vn('2026-05-15T09:00');
  const may14 = { date: '2026-05-14', source: 'name' };
  for (const name of ['14052026 S \u2013 Market.jpg', '14052026 \u2014 S \u2014 Market.jpg', 'S \u2013 14052026.jpg', '14\u201305\u20132026 S - Market.jpg', '  14052026 S - Market.jpg', '\u00a0S - 14052026.jpg']) {
    assert.deepEqual(sessionDate(name, uploaded), may14, name);
    assert.equal(fileSkill(name, 'image'), 'Speaking', name);
  }
});

test('only a prefix from config.json may come before the 8 digits', () => {
  assert.equal(sessionDate('Test - 14052026.pdf', vn('2026-05-15T09:00')).source, 'upload');
  assert.equal(sessionDate('R - 140520261.pdf', vn('2026-05-15T09:00')).source, 'upload');
});

test('groupSessions: one session per date, newest first, folders ignored, fixed order', () => {
  const f = (id: string, name: string, mimeType: string, local: string): DriveFile =>
    ({ id, name, mimeType, createdTime: vn(local) });
  const sessions = groupSessions([
    f('1', '16042026.pdf', 'application/pdf', '2026-04-16T11:00'),
    f('2', '17104202655.mp3', 'audio/mpeg', '2026-04-16T11:00'),
    f('3', 'S - Part 1.jpg', 'image/jpeg', '2026-04-16T11:05'),
    f('4', 'W - Task 1 sample table', 'application/vnd.google-apps.document', '2026-04-16T11:10'),
    f('5', '14052026.mp3', 'audio/mpeg', '2026-05-14T09:00'),
    f('6', 'old', 'application/vnd.google-apps.folder', '2026-04-15T10:00'),
    f('7', 'notes.docx', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document', '2026-04-16T11:12'),
  ]);
  assert.deepEqual(sessions.map((s) => s.date), ['2026-05-14', '2026-04-16']);
  const older = sessions[1];
  assert.equal(older.title, 'W - Task 1 sample table');
  assert.deepEqual(older.files.map((x) => x.id), ['4', '2', '1', '3', '7']);
  assert.deepEqual(older.files.map((x) => x.skill), ['Writing', 'Listening', OTHER, 'Speaking', OTHER]);
});

test('empty folder gives no sessions', () => {
  assert.deepEqual(groupSessions([]), []);
});
