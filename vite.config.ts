import { defineConfig, type Plugin } from 'vite';

// The site's version: the commit GitHub builds, or the time of a build made elsewhere.
// It is written into the page and into version.json beside it, so an open page can tell
// when a newer version has gone live (src/ui/new-version.ts).
const siteVersion = process.env.GITHUB_SHA || 'build-' + Date.now();

const versionFile: Plugin = {
  name: 'site-version-file',
  apply: 'build',
  generateBundle() {
    this.emitFile({ type: 'asset', fileName: 'version.json', source: JSON.stringify({ version: siteVersion }) });
  }
};

// The site is served from https://wos-state-hub.com/ (her domain, 3 Dec), so links and pictures start at the root.
export default defineConfig({
  base: '/',
  build: { outDir: 'dist', sourcemap: true },
  server: { open: true },
  define: { 'import.meta.env.VITE_SITE_VERSION': JSON.stringify(siteVersion) },
  plugins: [versionFile]
});
