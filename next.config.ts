import { existsSync, readFileSync } from 'node:fs';
import type { NextConfig } from 'next';
import { readConfig } from './lib/config.ts';

const { config, warnings } = readConfig(existsSync('config.json') ? readFileSync('config.json', 'utf8') : undefined);
for (const warning of warnings) console.warn(warning);

const nextConfig: NextConfig = {
  poweredByHeader: false,
  // Checked, public settings only. Built into the app, so a change needs a new deployment.
  env: { SITE_CONFIG: JSON.stringify(config) },
  // The development log prints server function arguments, which would include the teacher PIN.
  logging: { serverFunctions: false },
  // Links sent before the rename start with /k. Keep this: they are pinned in class chats.
  redirects: async () => [{ source: '/k/:path+', destination: '/class/:path+', permanent: true }],
};

export default nextConfig;
