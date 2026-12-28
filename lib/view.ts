// Pure helpers for the student pages: dates, grouping, filtering, links.

import { config } from './config.ts';
import { OTHER, type Kind, type LibraryFile, type Skill } from './parse.ts';
import { text } from './text.ts';

export const SKILLS: Skill[] = config.categories.map((c) => c.name);
export const KINDS: Kind[] = ['doc', 'audio', 'pdf', 'image', 'other'];

export function isIsoDate(s: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(s)) return false;
  const t = Date.parse(`${s}T00:00:00Z`);
  return !Number.isNaN(t) && new Date(t).toISOString().slice(0, 10) === s;
}

// '2026-12-21' -> 'Buổi 21/12'
export function sessionName(date: string): string {
  const [, m, d] = date.split('-');
  return text.session(`${d}/${m}`);
}

// '2026-12-21' -> 'Thứ Hai, 21/12/2026'
export function fullDate(date: string): string {
  const [y, m, d] = date.split('-');
  return `${text.weekdays[new Date(`${date}T00:00:00Z`).getUTCDay()]}, ${d}/${m}/${y}`;
}

// Bytes from Drive (a string) -> '4,8 MB'. Google Docs have no size.
export function fileSize(size?: string): string | undefined {
  const bytes = Number(size);
  if (!size || !Number.isFinite(bytes)) return undefined;
  if (bytes < 1024 * 1024) return `${Math.max(1, Math.round(bytes / 1024))} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1).replace('.', text.decimal)} MB`;
}

// Keeps the order it is given, so newest-first sessions give newest-first months.
export function groupByMonth<T extends { date: string }>(sessions: T[]): Array<{ month: string; label: string; sessions: T[] }> {
  const months = new Map<string, T[]>();
  for (const s of sessions) {
    const key = s.date.slice(0, 7);
    const list = months.get(key);
    if (list) list.push(s);
    else months.set(key, [s]);
  }
  return [...months].map(([month, list]) => {
    const [y, m] = month.split('-');
    return { month, label: text.month(`${m}/${y}`), sessions: list };
  });
}

// Lower case without Vietnamese marks, so "bai nghe" finds "Bài nghe".
export function searchKey(s: string): string {
  return s.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase().replace(/đ/g, 'd');
}

export type FileSummary = Pick<LibraryFile, 'id' | 'name' | 'kind' | 'skill'>;

export interface Filter {
  query: string;
  skill: Skill | '';
  kind: Kind | '';
}

export function isFiltering(f: Filter): boolean {
  return f.query.trim() !== '' || f.skill !== '' || f.kind !== '';
}

// Sessions that have a matching file, each with only its matching files.
// Every word of the query must be in the file name.
export function filterSessions<T extends { files: FileSummary[] }>(sessions: T[], filter: Filter): T[] {
  const words = searchKey(filter.query).split(/\s+/).filter(Boolean);
  const out: T[] = [];
  for (const s of sessions) {
    const files = s.files.filter((f) => {
      if (filter.skill && f.skill !== filter.skill) return false;
      if (filter.kind && f.kind !== filter.kind) return false;
      const name = searchKey(f.name);
      return words.every((w) => name.includes(w));
    });
    if (files.length > 0) out.push({ ...s, files });
  }
  return out;
}

// '2 bài nghe · 1 PDF · 1 ảnh'
export function kindSummary(files: FileSummary[]): string {
  return KINDS
    .map((k) => ({ k, n: files.filter((f) => f.kind === k).length }))
    .filter(({ n }) => n > 0)
    .map(({ k, n }) => text.kindCount(n, k))
    .join(' · ');
}

// The categories present in a session, in the order of config.json.
export function skillsIn(files: FileSummary[]): Skill[] {
  return SKILLS.filter((s) => files.some((f) => f.skill === s));
}

// Session page order: notes (Google Docs), then each category, then everything else.
export function sessionSections(files: LibraryFile[]): Array<{ key: string; title: string; files: LibraryFile[] }> {
  const rest = files.filter((f) => f.kind !== 'doc');
  return [
    { key: 'notes', title: text.notes, files: files.filter((f) => f.kind === 'doc') },
    ...[...SKILLS, OTHER].map((s, i) => ({
      key: `c${i}`, title: s === OTHER ? text.other : s, files: rest.filter((f) => f.skill === s),
    })),
  ].filter((s) => s.files.length > 0);
}

// Path of a class page, or of one session in it. `base` is '/preview/<id>' or '/class/<id>/<sig>'.
export function pagePath(base: string, date?: string, resourceKey?: string): string {
  const path = date ? `${base}/${encodeURIComponent(date)}` : base;
  return resourceKey ? `${path}?rk=${encodeURIComponent(resourceKey)}` : path;
}
