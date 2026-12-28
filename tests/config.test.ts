import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { DEFAULTS, readConfig } from '../lib/config.ts';

const read = (value: unknown) => readConfig(JSON.stringify(value));

test('no file gives the defaults, without a warning', () => {
  assert.deepEqual(readConfig(undefined), { config: DEFAULTS, warnings: [] });
  assert.deepEqual(read({}), { config: DEFAULTS, warnings: [] });
});

test('a broken file gives the defaults and one warning', () => {
  for (const source of ['', '{', '{"name": "A",}', 'null', '[]', '"text"']) {
    const { config, warnings } = readConfig(source);
    assert.deepEqual(config, DEFAULTS, source);
    assert.equal(warnings.length, 1, source);
  }
});

test('the config.json in the project is valid', () => {
  const source = readFileSync(new URL('../config.json', import.meta.url), 'utf8');
  assert.deepEqual(readConfig(source).warnings, []);
  assert.deepEqual(readConfig(`\uFEFF${source}`).warnings, []); // saved by Notepad
});

test('valid values are kept, and one bad field does not affect the others', () => {
  const { config, warnings } = read({
    name: '  Lớp Toán ', teacher: 'Cô Mai', color: '#0B6E4F', language: 'en', logo: 'public/logo.png',
    footer: 5, contact: { phone: '+84 900 000 000', email: 'not an email' }, features: { search: false, filter: 'no' },
  });
  assert.equal(config.name, 'Lớp Toán');
  assert.equal(config.color, '#0b6e4f');
  assert.equal(config.language, 'en');
  assert.equal(config.logo, '/logo.png');
  assert.equal(config.footer, '');
  assert.deepEqual(config.contact, { phone: '+84 900 000 000', email: '', zalo: '', website: '' });
  assert.deepEqual(config.features, { latest: true, search: false, filter: true, download: true });
  assert.equal(warnings.length, 3);
});

test('wrong values fall back to the default', () => {
  const cases: Array<[string, unknown[]]> = [
    ['name', [1, null, 'x'.repeat(61)]],
    ['color', ['blue', '#fff', '#ffffff', '#ffd700', '#0969da;x']], // light colors are hard to read
    ['language', ['fr', 'VI', 1]],
    ['logo', ['http://example.com/a.png', '//example.com/a.png', '/../a.png', '/a.txt', 'javascript:alert(1)', 'https://u:p@example.com/a.png']],
    ['contact', ['x', []]],
    ['features', [true, null]],
  ];
  for (const [field, values] of cases) {
    for (const value of values) {
      const { config, warnings } = read({ [field]: value });
      assert.deepEqual(config, DEFAULTS, `${field}: ${JSON.stringify(value)}`);
      assert.equal(warnings.length, 1);
    }
  }
  for (const contact of [{ zalo: 'https://example.com/me' }, { website: 'javascript:alert(1)' }, { email: 'a@b.co?bcc=c@d.co' }, { phone: 'call me' }]) {
    assert.deepEqual(read({ contact }).config, DEFAULTS, JSON.stringify(contact));
  }
});

test('a wrong category list is replaced as a whole', () => {
  const ok = { name: 'Grammar', prefix: 'G' };
  const lists = [[], {}, 'Grammar', [ok, { name: 'Games', prefix: 'g' }], [ok, { name: 'grammar', prefix: 'X' }],
    [{ name: 'Grammar' }], [{ name: '', prefix: 'G' }], [{ name: 'Grammar', prefix: '12' }], [{ name: 'Grammar', prefix: 'G-' }],
    [{ ...ok, audio: 'yes' }], [{ ...ok, audio: true }, { name: 'Songs', prefix: 'S', audio: true }]];
  for (const categories of lists) assert.deepEqual(read({ categories }).config, DEFAULTS, JSON.stringify(categories));
});

test('secrets in config.json are dropped, and no value reaches the result or a warning', () => {
  const { config, warnings } = read({
    GOOGLE_API_KEY: 'sentinel-1', LINK_SECRET: 'sentinel-2', TEACHER_PIN: 'sentinel-3', DEBUG_PAGE: 'sentinel-4',
    contact: { apiKey: 'sentinel-5' }, features: { password: 'sentinel-6' }, color: 'sentinel-7',
  });
  assert.deepEqual(config, DEFAULTS);
  assert.equal(warnings.length, 7);
  assert.ok(!JSON.stringify({ config, warnings }).includes('sentinel'));
  assert.equal(warnings.filter((w) => w.includes('environment variables')).length, 6);
});
