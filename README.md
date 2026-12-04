<div align="center">

<img src="public/favicon.svg" width="76" height="76" alt="hytam-tmux icon" />

# hytam-tmux

**A `tmux`-style terminal workspace template for GitHub organizations, built with Astro SSR, TypeScript, and Pure CSS.**

[![CI & Vercel Production Deploy](https://github.com/Hytam-Tech/hytam-tmux/actions/workflows/deploy.yml/badge.svg)](https://github.com/Hytam-Tech/hytam-tmux/actions/workflows/deploy.yml)
![Astro 7](https://img.shields.io/badge/Astro-7-bc52ee?style=flat-square&logo=astro&logoColor=white&labelColor=0d0b14)
![TypeScript 6](https://img.shields.io/badge/TypeScript-6-3178c6?style=flat-square&logo=typescript&logoColor=white&labelColor=0d0b14)
![6 WCAG AA Themes](https://img.shields.io/badge/Themes-6%20WCAG%20AA-5eead4?style=flat-square&labelColor=0d0b14)
[![MIT License](https://img.shields.io/badge/License-MIT-b794ff?style=flat-square&labelColor=0d0b14)](LICENSE)

[Use this template](https://github.com/Hytam-Tech/hytam-tmux/generate) · [Deploy with Vercel](https://vercel.com/new/clone?repository-url=https%3A%2F%2Fgithub.com%2FHytam-Tech%2Fhytam-tmux&env=GITHUB_ORG,PUBLIC_SITE_URL&envDescription=Target%20GitHub%20organization%20login%20and%20public%20site%20URL) · [Preview](#preview) · [Quick Start](#quick-start) · [Live API Shape](#github-sync-and-caching)

</div>

---

## Preview

![hytam-tmux home workspace in Obsidian Violet theme](docs/screenshots/home-obsidian.png)

Full-viewport `0:home` workspace in the default `obsidian` theme with live GitHub organization stats, keyboard shortcut hints, and a built-in terminal overview card.

<table>
  <tr>
    <td width="50%">
      <img src="docs/screenshots/split-pane.png" alt="Split panes with Ctrl+B % loading 2:repos beside 0:home" />
      <br />
      <sub><strong>Split panes (<code>Ctrl+B %</code>)</strong> loading live <code>Hytam-Tech</code> repositories in <code>pane 1</code></sub>
    </td>
    <td width="50%">
      <img src="docs/screenshots/members-htop.png" alt="Members directory in htop and neofetch views" />
      <br />
      <sub><strong>Members directory (<code>1:members</code>)</strong> in <code>htop</code> and <code>neofetch</code> views</sub>
    </td>
  </tr>
  <tr>
    <td width="50%">
      <img src="docs/screenshots/showcase-light.png" alt="Showcase catalog in obsidian-light theme" />
      <br />
      <sub><strong>Showcase catalog (<code>4:showcase</code>)</strong> in the <code>obsidian-light</code> theme</sub>
    </td>
    <td width="50%">
      <img src="docs/screenshots/command-palette.png" alt="Command palette over 2:repos in tokyo-night theme" />
      <br />
      <sub><strong>Command palette (<code>:</code>)</strong> over <code>2:repos</code> in the <code>tokyo-night</code> theme</sub>
    </td>
  </tr>
</table>

The workspace renders full-viewport with keyboard-driven split panes, a native `<dialog>` command palette (`:`), and a shortcut/theme drawer (`?`), backed by server-rendered Astro routes that work even without client JavaScript.

---

## Windows and Routes

| Window | Route | Command | Purpose |
| :--- | :--- | :--- | :--- |
| `0:home` | `/` | `ssh hq@hytam.dev` | ASCII banner, login MOTD, live org status summary, quick menu |
| `1:members` | `/members`, `/members/[handle]` | `htop -u hytam-team` | Searchable, sortable `htop` process table with `cat profile.txt` and `neofetch` views |
| `2:repos` | `/repos` | `git log --oneline --org=Hytam-Tech` | `git log` and `tree` views with language filter, scope toggle, and live refresh |
| `3:about` | `/about` | `cat README.md` | Organization `.github/profile/README.md` renderer, core stack, and timeline |
| `4:showcase` | `/showcase` (`/gallery` redirects `301`) | `ls -la ~/showcase` | Filterable project/system catalog with inline SVG diagrams and `<dialog>` lightbox |
| `5:contribute` | `/contribute`, `/security` | `cat .github/CONTRIBUTING.md` | Pull request workflow, quality checks, and `SECURITY.md` private advisory rules |
| API | `/api/github.json` | `GET /api/github.json?fresh=1` | JSON feed of org metadata, repos, members, cache source, and `rateLimit` telemetry |

---

## Keyboard Shortcuts and Command Palette

Touch users can trigger every prefix action from the status bar controls (`[ ^B ]`, `[:]`, `[?]`).

### `Ctrl+B` Prefix Bindings

| Shortcut | Action |
| :--- | :--- |
| <kbd>Ctrl+B</kbd> then <kbd>0</kbd> .. <kbd>5</kbd> | Switch active tmux window (`0:home` through `5:contribute`) |
| <kbd>Ctrl+B</kbd> then <kbd>%</kbd> | Split viewport left-right and load another route into `pane 1` |
| <kbd>Ctrl+B</kbd> then <kbd>"</kbd> | Split viewport top-bottom |
| <kbd>Ctrl+B</kbd> then <kbd>o</kbd> | Cycle focus between `pane 0` and `pane 1` |
| <kbd>Ctrl+B</kbd> then <kbd>z</kbd> | Toggle zoom on the active pane |
| <kbd>Ctrl+B</kbd> then <kbd>x</kbd> | Close secondary pane |
| <kbd>Ctrl+B</kbd> then <kbd>t</kbd> | Cycle through all 6 color themes |
| <kbd>:</kbd> / <kbd>?</kbd> | Open command palette (`:`) or keybindings and themes guide (`?`) |

### Command Palette (`:`)

| Command | Action |
| :--- | :--- |
| `:0` .. `:5`, `:security` | Navigate directly to a window or `SECURITY.md` |
| `:vsplit`, `:hsplit`, `:zoom`, `:close` | Control split-pane layout |
| `:theme`, `:theme <id>`, `:crt` | Switch color theme or toggle CRT scanline overlay |
| `:refresh` | Bypass cache via `/api/github.json?fresh=1` on the `2:repos` view |
| `:whoami`, `:github`, `:help` | Show session identity, open the org on GitHub, or open help |

---

## Themes

All six palettes in [`src/styles/tokens.css`](src/styles/tokens.css) maintain at least **4.5:1** text contrast and **3.0:1** UI border contrast, persisted across reloads in `localStorage`.

| Theme ID | Label | Scheme | Pane BG (`--bg-pane`) | Accent (`--accent-2`) |
| :--- | :--- | :--- | :--- | :--- |
| `obsidian` | Obsidian Violet (Default) | Dark | `#0d0b14` | `#b794ff` |
| `obsidian-light` | Obsidian Light | Light | `#ffffff` | `#5b21b6` |
| `tokyo-night` | Tokyo Night | Dark | `#1a1b26` | `#9ece6a` |
| `gruvbox` | Gruvbox Dark | Dark | `#282828` | `#b8bb26` |
| `catppuccin` | Catppuccin Mocha | Dark | `#1e1e2e` | `#a6e3a1` |
| `dracula` | Dracula | Dark | `#222430` | `#50fa7b` |

Toggle optional CRT scanlines via `:crt` or inside the `?` modal (`hytam-tmux.crt`).

---

## GitHub Sync and Caching

[`src/lib/github.ts`](src/lib/github.ts) fetches organization metadata, public repositories, public members, and `.github` community docs on the server with a 5-second request timeout, 5-minute in-memory TTL cache, and Edge CDN caching (`s-maxage=300, stale-while-revalidate=600`). When the API is unreachable or rate-limited, responses fall back deterministically to the curated entries in [`src/data/org.ts`](src/data/org.ts).

```mermaid
flowchart LR
  B[Browser] --> CDN[Vercel Edge CDN<br/>s-maxage=300]
  CDN --> SSR[Astro SSR & /api/github.json]
  SSR --> MEM{5m Memory<br/>TTL Cache}
  MEM -->|hit| OUT[Cached Response]
  MEM -->|miss| GH[GitHub REST & Raw API<br/>5s timeout + rateLimit headers]
  GH -->|ok| OUT
  GH -->|timeout / 403| FB[src/data/org.ts<br/>Curated Fallback]
```

Inspect live sync state and remaining GitHub API quota at `/api/github.json?fresh=1`:

```json
{
  "source": "live",
  "fetchedAt": "2026-12-05T00:00:00.000Z",
  "rateLimit": {
    "authenticated": false,
    "limit": 60,
    "remaining": 55,
    "resetAt": "2026-12-05T01:00:00.000Z"
  }
}
```

---

## Quick Start

1. **Create your repository** from [Use this template](https://github.com/Hytam-Tech/hytam-tmux/generate) or clone locally:

   ```bash
   git clone https://github.com/Hytam-Tech/hytam-tmux.git
   cd hytam-tmux
   npm install
   ```

2. **Customize [`src/data/org.ts`](src/data/org.ts)** as your single source of truth:

   ```ts
   export const ORG_CONFIG = {
     login: 'Your-Org',
     name: 'YOURORG',
     fullName: 'Your Organization',
     slug: 'yourorg',
     host: 'yourorg.dev',
     githubUrl: 'https://github.com/Your-Org',
     repoFullName: 'Your-Org/website',
     websiteUrl: 'https://yourorg.dev',
     siteUrl: 'https://yourorg.vercel.app',
     // ...asciiBanner, neofetchAscii, coreStack, timeline, heroImage
   } as const;
   ```

   Update `CURATED_MEMBERS`, `ECOSYSTEM_REPOS`, `SHOWCASE_ITEMS`, and `DEFAULT_DOCS` in the same file.

3. **Swap visual assets (optional):** replace [`public/favicon.svg`](public/favicon.svg) and [`src/components/BrandMark.astro`](src/components/BrandMark.astro) with your own SVG mark, or set `ORG_CONFIG.heroImage` to render custom artwork inside `0:home` instead of the built-in tmux SVG diagram.

4. **Configure local environment and run:**

   ```bash
   cp .env.example .env
   npm run dev
   ```

   Open `http://localhost:4321/` in your browser.

---

## Environment Variables

| Variable | Required | Default | Purpose |
| :--- | :--- | :--- | :--- |
| `GITHUB_ORG` | No | `ORG_CONFIG.login` (`Hytam-Tech`) | Target GitHub organization login to query |
| `GITHUB_ECOSYSTEM_USER` | No | `""` | Optional GitHub username whose non-fork public repos merge into `all:ecosystem` |
| `GITHUB_TOKEN` | No | `""` | Fine-Grained PAT (**Public Repositories read-only**) to raise API rate limit from `60/hr` to `5,000/hr` |
| `PUBLIC_SITE_URL` | No | `https://hytam-tmux.vercel.app` | Canonical base URL used for `<link rel="canonical">` and Open Graph tags |

---

## Project Structure

```text
hytam-tmux/
├── .github/workflows/deploy.yml   # CI check (astro check + build) and optional Vercel production deploy
├── docs/screenshots/              # Live README preview screenshots
├── public/
│   ├── avatar-placeholder.svg     # Local fallback avatar for curated member cards
│   └── favicon.svg                # Tmux split-pane favicon
├── src/
│   ├── components/                # TmuxShell, MembersWorkspace, CommunityDocPage, ShowcaseDiagram, BrandMark
│   ├── data/org.ts                # Single-file organization, window, member, showcase, and docs config
│   ├── lib/
│   │   ├── github.ts              # Server-side GitHub API sync, 5m TTL cache, Markdown sanitizer, rateLimit tracker
│   │   └── tmux-commands.ts       # Command palette catalog and parser
│   ├── pages/                     # SSR routes (/, /members, /repos, /about, /showcase, /contribute, /security, /api/github.json)
│   ├── scripts/tmux-shell.ts      # Prefix Ctrl+B state machine, split panes, theme switcher, CRT toggle
│   └── styles/                    # Pure CSS tokens (6 WCAG-AA themes), base, tmux layout, and page rules
├── .env.example
├── astro.config.mjs               # Astro 7 server output with @astrojs/vercel
└── package.json
```

---

## Deployment and CI

### Local Verification

```bash
npx astro check
npm run build
```

### Vercel + GitHub Actions

This template ships with `@astrojs/vercel` (`output: 'server'`) and [`.github/workflows/deploy.yml`](.github/workflows/deploy.yml):

1. Set `GITHUB_ORG`, `PUBLIC_SITE_URL`, and optional `GITHUB_TOKEN` in **Vercel Project Settings -> Environment Variables**.
2. To enable automatic Vercel production deploys on pushes to `main` (including for GitHub Organization repositories on the Vercel Hobby plan), add these three secrets in **GitHub Repository Settings -> Secrets and variables -> Actions**:

| Secret | Where to get it |
| :--- | :--- |
| `VERCEL_TOKEN` | Personal access token from Vercel Account Settings -> Tokens |
| `VERCEL_ORG_ID` | `orgId` generated in `.vercel/project.json` after `vercel link` |
| `VERCEL_PROJECT_ID` | `projectId` generated in `.vercel/project.json` after `vercel link` |

When `VERCEL_TOKEN` is omitted, the `verify` job still runs `npx astro check` and `npm run build` cleanly on every push and pull request without failing CI.

---

## License

Released under the [MIT License](LICENSE) by [Hytam-Tech](https://github.com/Hytam-Tech).
