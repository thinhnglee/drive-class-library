// File name rules for the IELTS Class Library.
// Pure functions: Drive file metadata in, sessions out. Categories come from config.json.

import { config } from './config.ts';

export type Skill = string; // a category name from config.json, or OTHER
export const OTHER = '_other'; // files that fit no category
export type Kind = 'doc' | 'audio' | 'pdf' | 'image' | 'other';
export const KINDS: Kind[] = ['doc', 'audio', 'pdf', 'image', 'other']; // the order on the pages

export interface DriveFile {
  id: string;
  name: string;
  mimeType: string;
  createdTime: string; // RFC 3339, from the Drive API
  size?: string;
  webViewLink?: string;
  webContentLink?: string;
  resourceKey?: string;
}

export interface LibraryFile extends DriveFile {
  date: string; // YYYY-MM-DD, Vietnam time
  kind: Kind;
  skill: Skill;
}

export interface Session {
  date: string;
  title?: string;
  files: LibraryFile[];
}

const VN_OFFSET_MS = 7 * 60 * 60 * 1000;
const DAY_MS = 24 * 60 * 60 * 1000;
const DAYS_BEFORE = 300; // below a year, so that a wrong year is still caught
const DAYS_AFTER = 30;

const CATEGORY = new Map(config.categories.map((c) => [c.prefix.toLowerCase(), c.name]));
const AUDIO = config.categories.find((c) => c.audio)?.name ?? OTHER;

// The form the rules read: No spaces first, and "-" for the long dashes that phones and Word type.
function plain(name: string): string {
  return name.normalize('NFC').trimStart().replace(/[\u2013\u2014]/g, '-');
}

// Splits off a category prefix from config.json, such as "R - ".
function splitPrefix(name: string): { skill?: Skill; rest: string } {
  const m = /^([\p{L}\p{N}]+)\s*-\s*/u.exec(name);
  const skill = m ? CATEGORY.get(m[1].toLowerCase()) : undefined;
  return m && skill ? { skill, rest: name.slice(m[0].length) } : { rest: name };
}

// Day number (days since 1970-01-01) of a real calendar date, or null.
function dayNumber(y: number, m: number, d: number): number | null {
  const t = Date.UTC(y, m - 1, d);
  const check = new Date(t);
  if (check.getUTCFullYear() !== y || check.getUTCMonth() !== m - 1 || check.getUTCDate() !== d) {
    return null;
  }
  return t / DAY_MS;
}

function toIso(day: number): string {
  return new Date(day * DAY_MS).toISOString().slice(0, 10);
}

// Upload day in Vietnam time (UTC+7), as a day number.
export function uploadDay(createdTime: string): number {
  const t = Date.parse(createdTime);
  if (Number.isNaN(t)) throw new Error(`Bad createdTime: ${createdTime}`);
  return Math.floor((t + VN_OFFSET_MS) / DAY_MS);
}

// Date from the name: DDMMYYYY, DD-MM-YYYY or DD.MM.YYYY, first or right after a category prefix,
// else YYYY-MM-DD anywhere.
function dateFromName(name: string): number | null {
  const s = plain(name);
  const dayFirst = /^(\d{2})([-.]?)(\d{2})\2(\d{4})(?!\d)/.exec(splitPrefix(s).rest);
  if (dayFirst) {
    const day = dayNumber(+dayFirst[4], +dayFirst[3], +dayFirst[1]);
    if (day !== null) return day;
  }
  const iso = /(?<!\d)(\d{4})-(\d{2})-(\d{2})(?!\d)/.exec(s);
  if (iso) return dayNumber(+iso[1], +iso[2], +iso[3]);
  return null;
}

export function sessionDate(name: string, createdTime: string): { date: string; source: 'name' | 'upload' } {
  const upload = uploadDay(createdTime);
  const fromName = dateFromName(name);
  if (fromName !== null && fromName >= upload - DAYS_BEFORE && fromName <= upload + DAYS_AFTER) {
    return { date: toIso(fromName), source: 'name' };
  }
  return { date: toIso(upload), source: 'upload' };
}

export function fileKind(mimeType: string): Kind {
  if (mimeType === 'application/vnd.google-apps.document') return 'doc';
  if (mimeType.startsWith('audio/')) return 'audio';
  if (mimeType === 'application/pdf') return 'pdf';
  if (mimeType.startsWith('image/')) return 'image';
  return 'other';
}

// Optional prefix such as "L - ", first or right after the date; audio without one goes to
// the audio category.
export function fileSkill(name: string, kind: Kind): Skill {
  const afterDate = plain(name).replace(/^(?:\d{2}([-.]?)\d{2}\1\d{4}|\d{4}-\d{2}-\d{2})(?!\d)[\s-]*/, '');
  return splitPrefix(afterDate).skill ?? (kind === 'audio' ? AUDIO : OTHER);
}

export function describeFile(file: DriveFile): LibraryFile {
  const { date } = sessionDate(file.name, file.createdTime);
  const kind = fileKind(file.mimeType);
  return { ...file, date, kind, skill: fileSkill(file.name, kind) };
}

const FOLDER = 'application/vnd.google-apps.folder';

export function groupSessions(files: DriveFile[]): Session[] {
  const byDate = new Map<string, LibraryFile[]>();
  for (const f of files) {
    if (f.mimeType === FOLDER) continue;
    const lf = describeFile(f);
    const list = byDate.get(lf.date) ?? [];
    list.push(lf);
    byDate.set(lf.date, list);
  }
  const sessions: Session[] = [];
  for (const [date, list] of byDate) {
    list.sort((a, b) =>
      KINDS.indexOf(a.kind) - KINDS.indexOf(b.kind) ||
      a.name.localeCompare(b.name, 'vi', { numeric: true }));
    const firstDoc = list.find((f) => f.kind === 'doc');
    sessions.push({ date, title: firstDoc?.name, files: list });
  }
  return sessions.sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : 0));
}
