// Reads config.json: checks every field and uses the default for a missing or wrong one.
// next.config.ts passes the checked result to the app as SITE_CONFIG, for the server and
// the browser. Only the fields below get through, so a secret put in config.json by
// mistake never reaches a page.

export interface Category {
  name: string;
  prefix: string;
  audio: boolean; // audio files without a prefix go here
}

export interface Config {
  name: string; // empty: the default name in the chosen language
  description: string;
  teacher: string;
  logo: string;
  color: string;
  language: 'vi' | 'en';
  categories: Category[];
  contact: { phone: string; email: string; zalo: string; website: string };
  footer: string;
  features: { latest: boolean; search: boolean; filter: boolean; download: boolean };
}

export const DEFAULTS: Config = {
  name: '',
  description: '',
  teacher: '',
  logo: '',
  color: '#0969da',
  language: 'vi',
  categories: [
    { name: 'Listening', prefix: 'L', audio: true },
    { name: 'Reading', prefix: 'R', audio: false },
    { name: 'Writing', prefix: 'W', audio: false },
    { name: 'Speaking', prefix: 'S', audio: false },
  ],
  contact: { phone: '', email: '', zalo: '', website: '' },
  footer: '',
  features: { latest: true, search: true, filter: true, download: true },
};

type Raw = Record<string, unknown>;

const isObject = (v: unknown): v is Raw => typeof v === 'object' && v !== null && !Array.isArray(v);

function channels(hex: string): number[] {
  return [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
}

function luminance(hex: string): number {
  const [r, g, b] = channels(hex).map((v) => {
    const c = v / 255;
    return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

// The main color is used for links on the light gray page and behind white button text.
const PAGE_LUMINANCE = luminance('#f6f8fa');
const isReadable = (hex: string) => (PAGE_LUMINANCE + 0.05) / (luminance(hex) + 0.05) >= 4.5;

// `share` of the color, the rest black (0) or white (255).
export function mix(hex: string, share: number, base: 0 | 255): string {
  return `#${channels(hex).map((v) => Math.round(v * share + base * (1 - share)).toString(16).padStart(2, '0')).join('')}`;
}

function isHttps(value: string, host?: string): boolean {
  if (/\s/.test(value) || !URL.canParse(value)) return false;
  const url = new URL(value);
  return url.protocol === 'https:' && !url.username && !url.password && (!host || url.hostname === host);
}

const LOGO_PATH = /^\/(?:[\w-]+\/)*[\w.-]+\.(?:png|jpe?g|webp|gif|svg)$/i;

function readCategories(value: unknown): Category[] | null {
  if (!Array.isArray(value) || value.length < 1 || value.length > 12) return null;
  const list: Category[] = [];
  for (const item of value) {
    if (!isObject(item) || typeof item.name !== 'string' || typeof item.prefix !== 'string') return null;
    if (item.audio !== undefined && typeof item.audio !== 'boolean') return null;
    const name = item.name.normalize('NFC').trim();
    const prefix = item.prefix.normalize('NFC').trim();
    if (!name || name.length > 30 || !/^\p{L}[\p{L}\p{N}]{0,9}$/u.test(prefix)) return null;
    list.push({ name, prefix, audio: item.audio === true });
  }
  const unique = (key: 'name' | 'prefix') => new Set(list.map((c) => c[key].toLowerCase())).size === list.length;
  return unique('name') && unique('prefix') && list.filter((c) => c.audio).length <= 1 ? list : null;
}

// `source` is the text of config.json, or undefined when there is no file.
// Warnings name the field only, never its value.
export function readConfig(source: string | undefined): { config: Config; warnings: string[] } {
  const warnings: string[] = [];
  const config = structuredClone(DEFAULTS);
  if (source === undefined) return { config, warnings };

  let raw: unknown;
  try {
    raw = JSON.parse(source.replace(/^\uFEFF/, ''));
  } catch {
    raw = undefined;
  }
  if (!isObject(raw)) {
    warnings.push('config.json is not valid JSON. All defaults are used.');
    return { config, warnings };
  }

  const bad = (field: string) => { warnings.push(`config.json: "${field}" is not valid. The default is used.`); };
  const unknown = (from: Raw, known: object, path = '') => {
    for (const key of Object.keys(from)) {
      if (Object.hasOwn(known, key)) continue;
      warnings.push(/key|secret|pin|pass|token|debug/i.test(key)
        ? `config.json: remove "${path}${key}". Keep secrets in environment variables only.`
        : `config.json: "${path}${key}" is not a known field. It is ignored.`);
    }
  };
  // A trimmed one-line string that passes the check. Empty means "not set".
  const string = (from: Raw, key: string, path: string, max: number, check: (v: string) => boolean = () => true) => {
    const value = from[key];
    if (value === undefined) return undefined;
    const clean = typeof value === 'string' ? value.replace(/\s+/g, ' ').trim() : null;
    if (clean !== null && clean.length <= max && (clean === '' || check(clean))) return clean;
    bad(path + key);
    return undefined;
  };
  const section = (key: 'contact' | 'features'): Raw => {
    const value = (raw as Raw)[key];
    if (value === undefined) return {};
    if (!isObject(value)) { bad(key); return {}; }
    unknown(value, DEFAULTS[key], `${key}.`);
    return value;
  };

  unknown(raw, DEFAULTS);
  config.name = string(raw, 'name', '', 60) ?? '';
  config.description = string(raw, 'description', '', 200) ?? '';
  config.teacher = string(raw, 'teacher', '', 60) ?? '';
  config.footer = string(raw, 'footer', '', 200) ?? '';

  const logoPath = (v: string) => v.replace(/^public\//, '/');
  config.logo = logoPath(string(raw, 'logo', '', 500, (v) => LOGO_PATH.test(logoPath(v)) || isHttps(v)) ?? '');
  config.color = (string(raw, 'color', '', 7, (v) => /^#[0-9a-f]{6}$/i.test(v) && isReadable(v)) || DEFAULTS.color).toLowerCase();
  config.language = (string(raw, 'language', '', 2, (v) => v === 'vi' || v === 'en') || DEFAULTS.language) as Config['language'];

  if (raw.categories !== undefined) {
    const categories = readCategories(raw.categories);
    if (categories) config.categories = categories;
    else bad('categories');
  }

  const contact = section('contact');
  config.contact.phone = string(contact, 'phone', 'contact.', 20, (v) => /^\+?[\d ().-]{6,}$/.test(v)) ?? '';
  config.contact.email = string(contact, 'email', 'contact.', 100, (v) => /^[\w.+-]+@[\w-]+(\.[\w-]+)+$/.test(v)) ?? '';
  config.contact.zalo = string(contact, 'zalo', 'contact.', 200, (v) => isHttps(v, 'zalo.me')) ?? '';
  config.contact.website = string(contact, 'website', 'contact.', 200, (v) => isHttps(v)) ?? '';

  const features = section('features');
  for (const key of Object.keys(DEFAULTS.features) as Array<keyof Config['features']>) {
    const value = features[key];
    if (typeof value === 'boolean') config.features[key] = value;
    else if (value !== undefined) bad(`features.${key}`);
  }
  return { config, warnings };
}

export const config = readConfig(process.env.SITE_CONFIG).config;
