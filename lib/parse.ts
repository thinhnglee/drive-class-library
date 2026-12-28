// File name rules for the IELTS Class Library.
// Pure functions: Drive file metadata in, sessions out. Categories come from config.json.

import { config } from './config.ts';

export type Skill = string; // a category name from config.json, or OTHER
export const OTHER = '_other'; // files that fit no category
export type Kind = 'doc' | 'audio' | 'pdf' | 'image' | 'other';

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
  dateSource: 'name' | 'upload';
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
const DAYS_BEFORE = 60;
const DAYS_AFTER = 30;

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

function stem(name: string): string {
  const dot = name.lastIndexOf('.');
  return dot > 0 ? name.slice(0, dot) : name;
}

// Date from the name: exactly 8 leading digits as DDMMYYYY, else YYYY-MM-DD anywhere.
function dateFromName(name: string): number | null {
  const s = stem(name);
  const ddmmyyyy = /^(\d{2})(\d{2})(\d{4})(?!\d)/.exec(s);
  if (ddmmyyyy) {
    const day = dayNumber(+ddmmyyyy[3], +ddmmyyyy[2], +ddmmyyyy[1]);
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

const PREFIX = new Map(config.categories.map((c) => [c.prefix.toLowerCase(), c.name]));
const AUDIO = config.categories.find((c) => c.audio)?.name ?? OTHER;

// Optional prefix such as "L - "; audio without one goes to the audio category.
export function fileSkill(name: string, kind: Kind): Skill {
  const m = /^([\p{L}\p{N}]+)\s*-\s*/u.exec(name.normalize('NFC'));
  return (m && PREFIX.get(m[1].toLowerCase())) ?? (kind === 'audio' ? AUDIO : OTHER);
}

export function describeFile(file: DriveFile): LibraryFile {
  const { date, source } = sessionDate(file.name, file.createdTime);
  const kind = fileKind(file.mimeType);
  return { ...file, date, dateSource: source, kind, skill: fileSkill(file.name, kind) };
}

const KIND_ORDER: Kind[] = ['doc', 'audio', 'pdf', 'image', 'other'];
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
      KIND_ORDER.indexOf(a.kind) - KIND_ORDER.indexOf(b.kind) ||
      a.name.localeCompare(b.name, 'vi', { numeric: true }));
    const firstDoc = list.find((f) => f.kind === 'doc');
    sessions.push({ date, title: firstDoc?.name, files: list });
  }
  return sessions.sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : 0));
}
