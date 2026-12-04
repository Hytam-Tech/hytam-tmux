// @ts-check
import { defineConfig } from 'astro/config';
import vercel from '@astrojs/vercel';

const runtimeEnv = /** @type {{ process?: { env?: Record<string, string | undefined> } }} */ (globalThis).process?.env;

export default defineConfig({
  output: 'server',
  adapter: vercel(),
  site: runtimeEnv?.PUBLIC_SITE_URL || 'https://hytam-tmux.vercel.app',
  security: {
    checkOrigin: true,
  },
});
