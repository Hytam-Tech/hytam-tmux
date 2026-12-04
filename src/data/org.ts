export interface TmuxWindowDef {
  index: number;
  key: string;
  path: string;
  label: string;
  command: string;
  summary: string;
}

export interface OrgMember {
  pid: number;
  handle: string;
  name: string;
  role: string;
  location: string;
  bio: string;
  avatarUrl: string;
  githubUrl: string;
  websiteUrl: string;
  stack: string[];
  shell: string;
  editor: string;
  os: string;
  publicRepos: number;
  followers: number;
  source: 'live' | 'curated';
}

export interface OrgRepo {
  name: string;
  fullName: string;
  description: string;
  htmlUrl: string;
  homepageUrl: string | null;
  language: string;
  stargazersCount: number;
  forksCount: number;
  updatedAt: string;
  topics: string[];
  scope: 'org' | 'ecosystem' | 'bootstrap';
}

export interface ShowcaseItem {
  id: string;
  num: string;
  title: string;
  category: 'web' | 'systems' | 'design';
  summary: string;
  stack: string[];
  diagramId: 'tmux-hq' | 'config-driven' | 'tokens' | 'github-sync';
  url?: string;
  urlLabel?: string;
}

/**
 * Single source of truth for customizing this template to any GitHub organization.
 * Update ORG_CONFIG, CURATED_MEMBERS, ECOSYSTEM_REPOS, SHOWCASE_ITEMS, and DEFAULT_DOCS.
 */
export const ORG_CONFIG = {
  login: 'Hytam-Tech',
  name: 'HYTAM',
  fullName: 'Hytam-Tech',
  slug: 'hytam',
  host: 'hytam.dev',
  githubUrl: 'https://github.com/Hytam-Tech',
  repoFullName: 'Hytam-Tech/hytam-tmux',
  websiteUrl: 'https://hytamtech.web.id',
  websiteLabel: 'hytamtech.web.id',
  siteUrl: 'https://hytam-tmux.vercel.app',
  location: 'Global / Remote',
  founded: '2026-01-01',
  defaultBranch: 'main',
  license: 'MIT',
  stackSummary: 'Astro SSR + TypeScript',
  // Optional: set a GitHub username here (or via GITHUB_ECOSYSTEM_USER env var) to merge their non-fork public repos
  ecosystemUser: '',
  headline: 'HYTAM Open-Source Terminal Workspace',
  subtitle: 'Reusable tmux-style GitHub organization portal template by Hytam-Tech',
  intro:
    'A keyboard-first, server-rendered tmux workspace template built with Astro SSR, strict TypeScript, Pure CSS, and 6 WCAG-AA themes. Customize src/data/org.ts and deploy your own organization HQ in minutes.',
  coreStack: ['Astro SSR', 'TypeScript', 'Pure CSS', 'GitHub REST API', 'Vercel Edge', 'tmux UI'],
  timeline: [
    {
      hash: 'v1.0',
      text: 'Published hytam-tmux as an open-source Astro SSR organization portal template',
    },
    {
      hash: 'themes',
      text: 'Added 6 WCAG-AA verified terminal themes, split panes, and command palette (:)',
    },
    {
      hash: 'HEAD',
      text: 'Added server-side GitHub API live sync, Edge CDN caching, and rate-limit telemetry',
    },
  ],
  asciiBanner: `
██╗  ██╗██╗   ██╗████████╗ █████╗ ███╗   ███╗
██║  ██║╚██╗ ██╔╝╚══██╔══╝██╔══██╗████╗ ████║
███████║ ╚████╔╝    ██║   ███████║██╔████╔██║
██╔══██║  ╚██╔╝     ██║   ██╔══██║██║╚██╔╝██║
██║  ██║   ██║      ██║   ██║  ██║██║ ╚═╝ ██║
╚═╝  ╚═╝   ╚═╝      ╚═╝   ╚═╝  ╚═╝╚═╝     ╚═╝`,
  neofetchAscii: ` _  ___   _______ _   __  __
| || \\ \\ / /_   _/_\\ |  \\/  |
| __ |\\ V /  | |/ _ \\| |\\/| |
|_||_| |_|   |_/_/ \\_\\_|  |_|
  T M U X // T E M P L A T E`,
  // Optional hero artwork in public/ (e.g. { src: '/media/hero.webp', width: 1200, height: 1600, alt: '' })
  heroImage: undefined as { src: string; width: number; height: number; alt?: string } | undefined,
} as const;

export const TMUX_WINDOWS: TmuxWindowDef[] = [
  {
    index: 0,
    key: '0:home',
    path: '/',
    label: 'Home',
    command: `ssh hq@${ORG_CONFIG.host}`,
    summary: 'Organization overview, live GitHub status, and quick navigation',
  },
  {
    index: 1,
    key: '1:members',
    path: '/members',
    label: 'Members',
    command: `htop -u ${ORG_CONFIG.slug}-team`,
    summary: `${ORG_CONFIG.name} maintainers and contributors in htop and neofetch views`,
  },
  {
    index: 2,
    key: '2:repos',
    path: '/repos',
    label: 'Repos',
    command: `git log --oneline --org=${ORG_CONFIG.login}`,
    summary: `Live public repositories from github.com/${ORG_CONFIG.login} and companion projects`,
  },
  {
    index: 3,
    key: '3:about',
    path: '/about',
    label: 'About',
    command: 'cat README.md',
    summary: `About ${ORG_CONFIG.fullName}, architecture, and core stack`,
  },
  {
    index: 4,
    key: '4:showcase',
    path: '/showcase',
    label: 'Showcase',
    command: 'ls -la ~/showcase',
    summary: `Catalog of interfaces, design systems, and active ${ORG_CONFIG.name} projects`,
  },
  {
    index: 5,
    key: '5:contribute',
    path: '/contribute',
    label: 'Contribute',
    command: 'cat .github/CONTRIBUTING.md',
    summary: 'Pull request guidelines, repository standards, and security policy',
  },
];

/**
 * Fallback/curated team entries used when an organization has no public GitHub members yet.
 * Public org members returned by GitHub API are automatically merged on top of matching handles.
 */
export const CURATED_MEMBERS: OrgMember[] = [
  {
    pid: 1001,
    handle: 'maintainer-one',
    name: 'Lead Maintainer',
    role: 'Core Maintainer',
    location: 'Remote',
    bio: 'Replace this placeholder in src/data/org.ts or publish your GitHub organization membership to populate live.',
    avatarUrl: '/avatar-placeholder.svg',
    githubUrl: ORG_CONFIG.githubUrl,
    websiteUrl: ORG_CONFIG.websiteUrl,
    stack: ['Astro', 'TypeScript', 'Pure CSS', 'Rust', 'Node.js'],
    shell: 'tmux / zsh',
    editor: 'Neovim',
    os: 'Linux',
    publicRepos: 8,
    followers: 12,
    source: 'curated',
  },
  {
    pid: 1002,
    handle: 'core-contributor',
    name: 'Systems Contributor',
    role: 'UI & Accessibility',
    location: 'Remote',
    bio: 'Maintains WCAG-AA theme tokens, keyboard shortcuts, and server-side caching.',
    avatarUrl: '/avatar-placeholder.svg',
    githubUrl: ORG_CONFIG.githubUrl,
    websiteUrl: ORG_CONFIG.websiteUrl,
    stack: ['TypeScript', 'CSS Tokens', 'WCAG AA', 'GitHub Actions'],
    shell: 'bash / tmux',
    editor: 'VS Code',
    os: 'Linux / macOS',
    publicRepos: 5,
    followers: 7,
    source: 'curated',
  },
];

/**
 * Fallback/ecosystem repositories shown alongside live org repositories.
 * Update or expand this list in src/data/org.ts for your own organization.
 */
export const ECOSYSTEM_REPOS: OrgRepo[] = [
  {
    name: 'hytam-tmux',
    fullName: ORG_CONFIG.repoFullName,
    description:
      'Open-source tmux-style terminal workspace template for GitHub organizations built with Astro SSR, TypeScript, and 6 WCAG-AA themes.',
    htmlUrl: `https://github.com/${ORG_CONFIG.repoFullName}`,
    homepageUrl: ORG_CONFIG.siteUrl,
    language: 'Astro',
    stargazersCount: 0,
    forksCount: 0,
    updatedAt: '2026-12-05T00:00:00Z',
    topics: ['astro', 'tmux', 'terminal-ui', 'template', 'open-source'],
    scope: 'bootstrap',
  },
];

export const SHOWCASE_ITEMS: ShowcaseItem[] = [
  {
    id: 'tmux-hq',
    num: '01',
    title: 'Tmux Workspace Shell',
    category: 'systems',
    summary:
      'Full-viewport tmux terminal workspace with 6 windows, horizontal and vertical split panes, a command palette (:), and 6 WCAG-AA themes.',
    stack: ['Astro SSR', 'TypeScript', 'Pure CSS', 'Native Dialog API'],
    diagramId: 'tmux-hq',
    url: `https://github.com/${ORG_CONFIG.repoFullName}`,
    urlLabel: ORG_CONFIG.repoFullName,
  },
  {
    id: 'config-driven',
    num: '02',
    title: 'Single-File Org Configuration',
    category: 'web',
    summary:
      'Customize organization metadata, windows, curated members, showcase items, and fallback community docs from src/data/org.ts.',
    stack: ['TypeScript', 'Env Overrides', 'Zero Lock-In'],
    diagramId: 'config-driven',
    url: `https://github.com/${ORG_CONFIG.repoFullName}/blob/main/src/data/org.ts`,
    urlLabel: 'Inspect src/data/org.ts',
  },
  {
    id: 'obsidian-tokens',
    num: '03',
    title: 'WCAG-AA Theme Matrix',
    category: 'design',
    summary:
      'Six terminal themes (obsidian, obsidian-light, tokyo-night, gruvbox, catppuccin, dracula) verified at 4.5:1 text contrast and 3:1 UI boundary contrast.',
    stack: ['CSS Custom Properties', 'WCAG AA', 'IBM Plex Mono'],
    diagramId: 'tokens',
  },
  {
    id: 'github-sync',
    num: '04',
    title: 'GitHub Live Sync & Rate-Limit Cache',
    category: 'systems',
    summary:
      'Server-side GitHub API sync with a 5-second timeout, 5-minute TTL cache, Edge CDN headers, rateLimit telemetry, and deterministic fallback.',
    stack: ['GitHub REST API', 'TTL Cache', 'Edge CDN', 'TypeScript'],
    diagramId: 'github-sync',
    url: '/api/github.json',
    urlLabel: 'View JSON endpoint',
  },
];

export const DEFAULT_DOCS = {
  README: [
    `# ${ORG_CONFIG.fullName}`,
    '',
    `${ORG_CONFIG.name} is an open-source GitHub organization portal built on the \`hytam-tmux\` Astro SSR template with strict TypeScript, Pure CSS, and keyboard-first navigation.`,
    '',
    '## Engineering Focus',
    '',
    '- **Server-First Architecture**: Keep GitHub API fetching, validation, and TTL caching on the server with Astro SSR and strict TypeScript.',
    '- **Fast, Accessible Interfaces**: Use semantic HTML, full keyboard navigation, and WCAG AA verified color contrast across every theme.',
    '- **Open-Source Transparency**: Maintain public repositories, clear contribution guidelines, and a documented security policy from day one.',
    '',
    '## Workspace Quick Navigation',
    '',
    'Use the window tabs in the bottom bar, press `Ctrl+B` followed by `0` through `5`, or press `:` to open the command palette.',
  ].join('\n'),

  CONTRIBUTING: [
    `# ${ORG_CONFIG.name} Contribution Guide`,
    '',
    `Thank you for contributing to ${ORG_CONFIG.fullName}. Code improvements, accessibility fixes, documentation updates, and new terminal themes are welcome.`,
    '',
    '## Pull Request Workflow',
    '',
    `1. Fork the target repository under \`github.com/${ORG_CONFIG.login}\` and create a new branch from \`${ORG_CONFIG.defaultBranch}\`.`,
    '2. Run local type checks and the production build before committing.',
    '3. Keep commit messages concise with clear prefixes such as `feat:`, `fix:`, `docs:`, or `refactor:`.',
    '4. Describe what changed, how you verified it, and attach UI screenshots when modifying visual layout.',
    '',
    '## Code and Quality Standards',
    '',
    '- Ensure `npx astro check` and `npm run build` pass with zero errors.',
    '- Maintain at least 4.5:1 contrast for text and 3:1 for interactive boundaries across all themes.',
    '- Verify full keyboard accessibility (`Tab`, `Enter`, `Escape`) and zero horizontal overflow on mobile viewports.',
  ].join('\n'),

  SECURITY: [
    `# ${ORG_CONFIG.name} Security Policy`,
    '',
    `User safety and repository integrity across \`github.com/${ORG_CONFIG.login}\` come first.`,
    '',
    '## Private Vulnerability Reporting',
    '',
    'Do not open a public Issue to report a security vulnerability.',
    '',
    'Use GitHub private reporting on the affected repository: open the **Security** tab and select **Report a vulnerability** (Private Security Advisory).',
    '',
    'Include the following details so maintainers can reproduce and resolve the issue quickly:',
    '',
    '- Affected version or commit along with the relevant URL or route.',
    '- Step-by-step reproduction instructions and potential impact.',
    '- Suggested mitigation if you already have one.',
    '',
    '## Supported Versions',
    '',
    `Security fixes are applied only to the \`${ORG_CONFIG.defaultBranch}\` branch and the latest production release of each repository.`,
  ].join('\n'),
} as const;
