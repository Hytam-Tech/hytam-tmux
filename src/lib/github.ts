import {
  CURATED_MEMBERS,
  DEFAULT_DOCS,
  ECOSYSTEM_REPOS,
  ORG_CONFIG,
  type OrgMember,
  type OrgRepo,
} from '../data/org';

export type DataSource = 'live' | 'cached' | 'curated';

export interface GitHubRateLimitInfo {
  authenticated: boolean;
  limit: number | null;
  remaining: number | null;
  resetAt: string | null;
}

export interface OrgOverview {
  login: string;
  name: string;
  description: string;
  blog: string;
  location: string;
  htmlUrl: string;
  avatarUrl: string;
  publicRepos: number;
  createdAt: string;
  source: DataSource;
  fetchedAt: string;
}

export interface OrgReposResult {
  repos: OrgRepo[];
  ecosystemRepos: OrgRepo[];
  source: DataSource;
  fetchedAt: string;
  error: string | null;
}

export interface OrgMembersResult {
  members: OrgMember[];
  source: DataSource;
  fetchedAt: string;
}

export interface CommunityDocResult {
  title: string;
  html: string;
  repoPath: string;
  source: 'live' | 'curated';
  fetchedAt: string;
}

interface CacheEntry<T> {
  value: T;
  expiresAt: number;
}

const CACHE_TTL_MS = 5 * 60 * 1000;
const cacheStore = new Map<string, CacheEntry<unknown>>();
let lastRateLimit: Omit<GitHubRateLimitInfo, 'authenticated'> = {
  limit: null,
  remaining: null,
  resetAt: null,
};

function getEnvVar(key: string): string | undefined {
  const metaVal = (import.meta.env as Record<string, string | undefined>)[key]?.trim();
  if (metaVal) return metaVal;
  const globalProc = (globalThis as { process?: { env?: Record<string, string | undefined> } }).process;
  const procVal = globalProc?.env?.[key]?.trim();
  return procVal || undefined;
}

function getOrgName(): string {
  return getEnvVar('GITHUB_ORG') || ORG_CONFIG.login;
}

function getEcosystemUser(): string {
  return getEnvVar('GITHUB_ECOSYSTEM_USER') || ORG_CONFIG.ecosystemUser;
}

function getHeaders(): Record<string, string> {
  const headers: Record<string, string> = {
    Accept: 'application/vnd.github+json',
    'User-Agent': 'hytam-tmux-template/1.0',
    'X-GitHub-Api-Version': '2022-11-28',
  };
  const token = getEnvVar('GITHUB_TOKEN');
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }
  return headers;
}

function updateRateLimitFromHeaders(headers: Headers): void {
  const rawLimit = headers.get('x-ratelimit-limit');
  const rawRemaining = headers.get('x-ratelimit-remaining');
  const rawReset = headers.get('x-ratelimit-reset');

  const limit = rawLimit !== null ? Number(rawLimit) : Number.NaN;
  const remaining = rawRemaining !== null ? Number(rawRemaining) : Number.NaN;
  const resetSec = rawReset !== null ? Number(rawReset) : Number.NaN;

  if (Number.isFinite(limit) || Number.isFinite(remaining) || Number.isFinite(resetSec)) {
    lastRateLimit = {
      limit: Number.isFinite(limit) ? limit : lastRateLimit.limit,
      remaining: Number.isFinite(remaining) ? remaining : lastRateLimit.remaining,
      resetAt: Number.isFinite(resetSec) ? new Date(resetSec * 1000).toISOString() : lastRateLimit.resetAt,
    };
  }
}

export function getGitHubRateLimitInfo(): GitHubRateLimitInfo {
  return {
    authenticated: Boolean(getEnvVar('GITHUB_TOKEN')),
    ...lastRateLimit,
  };
}

async function fetchJson<T>(url: string): Promise<T> {
  const res = await fetch(url, {
    headers: getHeaders(),
    signal: AbortSignal.timeout(5000),
  });
  updateRateLimitFromHeaders(res.headers);
  if (!res.ok) {
    throw new Error(`GitHub API ${res.status}: ${res.statusText}`);
  }
  return (await res.json()) as T;
}

async function fetchText(url: string): Promise<string> {
  const res = await fetch(url, {
    headers: { 'User-Agent': 'hytam-tmux-template/1.0' },
    signal: AbortSignal.timeout(5000),
  });
  if (!res.ok) {
    throw new Error(`GitHub Raw ${res.status}`);
  }
  return await res.text();
}

function readCache<T>(key: string, bypassCache?: boolean): T | null {
  if (bypassCache) return null;
  const hit = cacheStore.get(key);
  if (!hit || Date.now() > hit.expiresAt) return null;
  return hit.value as T;
}

function writeCache<T>(key: string, value: T): void {
  cacheStore.set(key, { value, expiresAt: Date.now() + CACHE_TTL_MS });
}

interface GitHubOrgPayload {
  login?: string;
  name?: string;
  description?: string | null;
  blog?: string | null;
  location?: string | null;
  html_url?: string;
  avatar_url?: string;
  public_repos?: number;
  created_at?: string;
}

export async function getOrgOverview(opts?: { bypassCache?: boolean }): Promise<OrgOverview> {
  const org = getOrgName();
  const key = `org:${org}`;
  const cached = readCache<OrgOverview>(key, opts?.bypassCache);
  if (cached) {
    return { ...cached, source: 'cached' };
  }

  const now = new Date().toISOString();
  try {
    const data = await fetchJson<GitHubOrgPayload>(`https://api.github.com/orgs/${encodeURIComponent(org)}`);
    const result: OrgOverview = {
      login: data.login || org,
      name: data.name || ORG_CONFIG.name,
      description: data.description || ORG_CONFIG.fullName,
      blog: data.blog || ORG_CONFIG.websiteUrl,
      location: data.location || ORG_CONFIG.location,
      htmlUrl: data.html_url || ORG_CONFIG.githubUrl,
      avatarUrl: data.avatar_url || '/favicon.svg',
      publicRepos: typeof data.public_repos === 'number' ? data.public_repos : 0,
      createdAt: data.created_at || `${ORG_CONFIG.founded}T00:00:00Z`,
      source: 'live',
      fetchedAt: now,
    };
    writeCache(key, result);
    return result;
  } catch {
    return {
      login: org,
      name: ORG_CONFIG.name,
      description: ORG_CONFIG.fullName,
      blog: ORG_CONFIG.websiteUrl,
      location: ORG_CONFIG.location,
      htmlUrl: ORG_CONFIG.githubUrl,
      avatarUrl: '/favicon.svg',
      publicRepos: 0,
      createdAt: `${ORG_CONFIG.founded}T00:00:00Z`,
      source: 'curated',
      fetchedAt: now,
    };
  }
}

interface GitHubRepoPayload {
  name: string;
  full_name: string;
  description: string | null;
  html_url: string;
  homepage: string | null;
  language: string | null;
  stargazers_count: number;
  forks_count: number;
  updated_at: string;
  topics?: string[];
  fork?: boolean;
}

function mapRepo(item: GitHubRepoPayload, scope: OrgRepo['scope']): OrgRepo {
  return {
    name: item.name,
    fullName: item.full_name,
    description: item.description || 'No repository description provided.',
    htmlUrl: item.html_url,
    homepageUrl: item.homepage && item.homepage.trim() ? item.homepage.trim() : null,
    language: item.language || 'Text',
    stargazersCount: item.stargazers_count ?? 0,
    forksCount: item.forks_count ?? 0,
    updatedAt: item.updated_at || new Date().toISOString(),
    topics: Array.isArray(item.topics) ? item.topics : [],
    scope,
  };
}

export async function getOrgRepos(opts?: { bypassCache?: boolean }): Promise<OrgReposResult> {
  const org = getOrgName();
  const ecosystemUser = getEcosystemUser();
  const key = `repos:${org}:${ecosystemUser}`;
  const cached = readCache<OrgReposResult>(key, opts?.bypassCache);
  if (cached) {
    return { ...cached, source: 'cached' };
  }

  const now = new Date().toISOString();
  try {
    const [orgRaw, ecoRaw] = await Promise.all([
      fetchJson<GitHubRepoPayload[]>(
        `https://api.github.com/orgs/${encodeURIComponent(org)}/repos?per_page=30&sort=updated`,
      ),
      ecosystemUser
        ? fetchJson<GitHubRepoPayload[]>(
            `https://api.github.com/users/${encodeURIComponent(ecosystemUser)}/repos?per_page=10&sort=updated`,
          ).catch(() => [] as GitHubRepoPayload[])
        : Promise.resolve([] as GitHubRepoPayload[]),
    ]);

    const repos = Array.isArray(orgRaw) ? orgRaw.map((r) => mapRepo(r, 'org')) : [];
    const liveEco = Array.isArray(ecoRaw)
      ? ecoRaw.filter((r) => !r.fork).map((r) => mapRepo(r, 'ecosystem'))
      : [];

    const mergedEcoMap = new Map<string, OrgRepo>();
    for (const item of [...liveEco, ...ECOSYSTEM_REPOS]) {
      if (!mergedEcoMap.has(item.fullName)) {
        mergedEcoMap.set(item.fullName, item);
      }
    }

    const result: OrgReposResult = {
      repos,
      ecosystemRepos: Array.from(mergedEcoMap.values()),
      source: 'live',
      fetchedAt: now,
      error: null,
    };
    writeCache(key, result);
    return result;
  } catch (err) {
    return {
      repos: [],
      ecosystemRepos: ECOSYSTEM_REPOS,
      source: 'curated',
      fetchedAt: now,
      error: err instanceof Error ? err.message : 'Failed to reach the GitHub API.',
    };
  }
}

export async function getOrgMembers(opts?: { bypassCache?: boolean }): Promise<OrgMembersResult> {
  const org = getOrgName();
  const key = `members:${org}`;
  const cached = readCache<OrgMembersResult>(key, opts?.bypassCache);
  if (cached) {
    return { ...cached, source: 'cached' };
  }

  const now = new Date().toISOString();
  try {
    const publicMembers = await fetchJson<Array<{ login: string; avatar_url: string; html_url: string }>>(
      `https://api.github.com/orgs/${encodeURIComponent(org)}/public_members?per_page=30`,
    );

    if (!Array.isArray(publicMembers) || publicMembers.length === 0) {
      return {
        members: CURATED_MEMBERS,
        source: 'curated',
        fetchedAt: now,
      };
    }

    const curatedByHandle = new Map(CURATED_MEMBERS.map((m) => [m.handle.toLowerCase(), m]));
    let nextPid = 1001;
    const members: OrgMember[] = publicMembers.map((pm) => {
      const curated = curatedByHandle.get(pm.login.toLowerCase());
      if (curated) {
        return {
          ...curated,
          pid: nextPid++,
          handle: pm.login,
          avatarUrl: pm.avatar_url || curated.avatarUrl,
          githubUrl: pm.html_url || curated.githubUrl,
          source: 'live',
        };
      }
      return {
        pid: nextPid++,
        handle: pm.login,
        name: pm.login,
        role: 'Organization Member',
        location: ORG_CONFIG.location,
        bio: `Public member of ${org}.`,
        avatarUrl: pm.avatar_url || '/avatar-placeholder.svg',
        githubUrl: pm.html_url,
        websiteUrl: pm.html_url,
        stack: ['Open Source', 'GitHub'],
        shell: 'bash / zsh',
        editor: 'Code Editor',
        os: 'Linux / Desktop',
        publicRepos: 0,
        followers: 0,
        source: 'live',
      };
    });

    const result: OrgMembersResult = {
      members,
      source: 'live',
      fetchedAt: now,
    };
    writeCache(key, result);
    return result;
  } catch {
    return {
      members: CURATED_MEMBERS,
      source: 'curated',
      fetchedAt: now,
    };
  }
}

function escapeHtml(raw: string): string {
  return raw
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

function formatInline(raw: string): string {
  let out = escapeHtml(raw);
  out = out.replace(/`([^`]+)`/g, '<code>$1</code>');
  out = out.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
  out = out.replace(/\[([^\]]+)\]\((https:\/\/[^)\s]+)\)/g, '<a href="$2" target="_blank" rel="noopener noreferrer">$1</a>');
  return out;
}

/**
 * Escapes raw HTML first and converts basic GitHub Markdown blocks into safe HTML.
 */
export function renderSafeMarkdown(markdown: string): string {
  const lines = markdown.replace(/\r\n/g, '\n').split('\n');
  const html: string[] = [];
  let inCode = false;
  let codeLines: string[] = [];
  let listType: 'ul' | 'ol' | null = null;

  const closeList = () => {
    if (listType) {
      html.push(listType === 'ul' ? '</ul>' : '</ol>');
      listType = null;
    }
  };

  for (const line of lines) {
    if (line.trim().startsWith('```')) {
      closeList();
      if (inCode) {
        html.push(`<pre><code>${escapeHtml(codeLines.join('\n'))}</code></pre>`);
        codeLines = [];
        inCode = false;
      } else {
        inCode = true;
      }
      continue;
    }

    if (inCode) {
      codeLines.push(line);
      continue;
    }

    const trimmed = line.trim();
    if (!trimmed) {
      closeList();
      continue;
    }

    if (trimmed.startsWith('### ')) {
      closeList();
      html.push(`<h3>${formatInline(trimmed.slice(4))}</h3>`);
    } else if (trimmed.startsWith('## ')) {
      closeList();
      html.push(`<h2>${formatInline(trimmed.slice(3))}</h2>`);
    } else if (trimmed.startsWith('# ')) {
      closeList();
      html.push(`<h1>${formatInline(trimmed.slice(2))}</h1>`);
    } else if (trimmed.startsWith('> ')) {
      closeList();
      html.push(`<blockquote><p>${formatInline(trimmed.slice(2))}</p></blockquote>`);
    } else if (/^[-*]\s+/.test(trimmed)) {
      if (listType !== 'ul') {
        closeList();
        listType = 'ul';
        html.push('<ul>');
      }
      html.push(`<li>${formatInline(trimmed.replace(/^[-*]\s+/, ''))}</li>`);
    } else if (/^\d+\.\s+/.test(trimmed)) {
      if (listType !== 'ol') {
        closeList();
        listType = 'ol';
        html.push('<ol>');
      }
      html.push(`<li>${formatInline(trimmed.replace(/^\d+\.\s+/, ''))}</li>`);
    } else {
      closeList();
      html.push(`<p>${formatInline(trimmed)}</p>`);
    }
  }

  closeList();
  if (inCode && codeLines.length > 0) {
    html.push(`<pre><code>${escapeHtml(codeLines.join('\n'))}</code></pre>`);
  }
  return html.join('\n');
}

export async function getCommunityDoc(
  kind: keyof typeof DEFAULT_DOCS,
  opts?: { bypassCache?: boolean },
): Promise<CommunityDocResult> {
  const org = getOrgName();
  const branch = ORG_CONFIG.defaultBranch;
  const encodedOrg = encodeURIComponent(org);
  const paths: Record<keyof typeof DEFAULT_DOCS, string> = {
    README: `https://raw.githubusercontent.com/${encodedOrg}/.github/${branch}/profile/README.md`,
    CONTRIBUTING: `https://raw.githubusercontent.com/${encodedOrg}/.github/${branch}/CONTRIBUTING.md`,
    SECURITY: `https://raw.githubusercontent.com/${encodedOrg}/.github/${branch}/SECURITY.md`,
  };
  const key = `doc:${org}:${kind}`;
  const cached = readCache<CommunityDocResult>(key, opts?.bypassCache);
  if (cached) {
    return cached;
  }

  const now = new Date().toISOString();
  try {
    const raw = await fetchText(paths[kind]);
    const sanitized = raw.replace(/\u2014/g, '-');
    const result: CommunityDocResult = {
      title: kind,
      html: renderSafeMarkdown(sanitized),
      repoPath: `${org}/.github`,
      source: 'live',
      fetchedAt: now,
    };
    writeCache(key, result);
    return result;
  } catch {
    return {
      title: kind,
      html: renderSafeMarkdown(DEFAULT_DOCS[kind]),
      repoPath: `${org}/.github (local fallback)`,
      source: 'curated',
      fetchedAt: now,
    };
  }
}
