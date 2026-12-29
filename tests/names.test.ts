import { test } from 'node:test';
import assert from 'node:assert/strict';
import { OTHER, describeFile } from '../lib/parse.ts';

// The file name table in HUONG-DAN-CAI-DAT.md. Every file is uploaded on 29/12/2026.
const AUDIO = 'audio/mpeg';
const PDF = 'application/pdf';
const NAMED = '2026-12-28';
const UPLOADED = '2026-12-29';
const examples: [string, string, string, string][] = [
  ['28122026 L - Part 1.mp3', AUDIO, NAMED, 'Listening'],
  ['28122026.mp3', AUDIO, NAMED, 'Listening'],
  ['R - 2026-12-28 Passage 2.pdf', PDF, NAMED, 'Reading'],
  ['28122026 R - Passage 2.pdf', PDF, NAMED, 'Reading'],
  ['Passage 2 28122026.pdf', PDF, UPLOADED, OTHER],
  ['bai nghe.mp3', AUDIO, UPLOADED, 'Listening'],
  ['R - 28122026.pdf', PDF, NAMED, 'Reading'],
  ['28-12-2026 Part 1.mp3', AUDIO, UPLOADED, 'Listening'],
  ['281226 Part 1.mp3', AUDIO, UPLOADED, 'Listening'],
  ['28122025 Part 1.mp3', AUDIO, UPLOADED, 'Listening'],
];

test('the file name examples in the guide land where the guide says', () => {
  for (const [name, mimeType, date, skill] of examples) {
    const file = describeFile({ id: 'x', name, mimeType, createdTime: '2026-12-29T03:00:00Z' });
    assert.deepEqual([file.date, file.skill], [date, skill], name);
  }
});
