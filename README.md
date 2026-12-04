# hytam-tmux

An open-source `tmux`-style terminal workspace template for GitHub organizations, published by **Hytam-Tech** and built with **Astro SSR**, **TypeScript**, and **Pure CSS**.

## Key Features

- **Six Tmux Windows:** `0:home`, `1:members` (`htop` + `neofetch`), `2:repos` (`git log` + `tree` + live GitHub API), `3:about` (`README.md`), `4:showcase` (project catalog + `<dialog>` lightbox), and `5:contribute` (`CONTRIBUTING.md` + `SECURITY.md`).
- **Keyboard & Touch Controls:** `Ctrl+B` prefix (or `[ ^B ]` button), vertical `%` and horizontal `"` split panes, zoom `z`, focus cycle `o`, close `x`, command palette `:`, and shortcut guide `?`.
- **Six WCAG-AA Terminal Themes:** `obsidian` (default), `obsidian-light`, `tokyo-night`, `gruvbox`, `catppuccin`, and `dracula`, with a CRT scanlines toggle.
- **Single-File Org Customization:** Edit `src/data/org.ts` to rebrand prompts, ASCII banners, showcase diagrams, curated fallback members, and community docs in one place.
- **GitHub API Live Sync & Caching:** Server-side fetching for organization metadata, public repositories, public members, and `.github` community files with a 5-minute in-memory TTL cache, Edge CDN headers (`s-maxage=300`), `/api/github.json` rate-limit telemetry, and deterministic fallback.

## Quick Start & Customization

1. Click **Use this template** on [Hytam-Tech/hytam-tmux](https://github.com/Hytam-Tech/hytam-tmux) or clone it locally:

   ```bash
   git clone https://github.com/Hytam-Tech/hytam-tmux.git
   cd hytam-tmux
   npm install
   ```

2. Customize **`src/data/org.ts`**:
   - Update `ORG_CONFIG` (`login`, `name`, `fullName`, `slug`, `host`, `githubUrl`, `repoFullName`, `websiteUrl`, `siteUrl`, `asciiBanner`, `neofetchAscii`, and optional `heroImage`).
   - Replace `CURATED_MEMBERS`, `ECOSYSTEM_REPOS`, `SHOWCASE_ITEMS`, and `DEFAULT_DOCS` for your organization.
3. *(Optional)* Replace `public/favicon.svg` and `src/components/BrandMark.astro` with your organization mark, or set `ORG_CONFIG.heroImage` to render custom hero artwork on `0:home`.
4. Copy `.env.example` to `.env`:

   ```env
   GITHUB_ORG=Your-Org
   GITHUB_ECOSYSTEM_USER=
   GITHUB_TOKEN=
   PUBLIC_SITE_URL=https://your-org.vercel.app
   ```

5. Start the local dev server:

   ```bash
   npm run dev
   ```

   Open `http://localhost:4321/` in your browser.

## Verification & Deployment

Run type diagnostics and production build locally before committing:

```bash
npx astro check
npm run build
```

### Vercel Deployment & GitHub Actions

This template uses `@astrojs/vercel` (`output: 'server'`) and includes `.github/workflows/deploy.yml` for CI type-checking, build verification, and optional automated production deployment to Vercel:

- Set `GITHUB_ORG`, `PUBLIC_SITE_URL`, and optional `GITHUB_TOKEN` (Fine-Grained PAT with **Public Repositories read-only** to raise API limits from `60/hr` to `5,000/hr`) in **Vercel Project Settings -> Environment Variables**.
- Add `VERCEL_TOKEN`, `VERCEL_ORG_ID`, and `VERCEL_PROJECT_ID` to **GitHub Repository Settings -> Secrets and variables -> Actions** to enable automatic Vercel production deploys on pushes to `main`.

## License

[MIT](LICENSE)
