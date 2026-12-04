import { ORG_CONFIG } from '../data/org';

export type TmuxThemeId =
  | 'obsidian'
  | 'obsidian-light'
  | 'tokyo-night'
  | 'gruvbox'
  | 'catppuccin'
  | 'dracula';

export interface TmuxThemeMeta {
  id: TmuxThemeId;
  label: string;
  scheme: 'dark' | 'light';
  themeColor: string;
}

export const TMUX_THEMES: TmuxThemeMeta[] = [
  { id: 'obsidian', label: 'Obsidian Violet (Default)', scheme: 'dark', themeColor: '#0d0b14' },
  { id: 'obsidian-light', label: 'Obsidian Light', scheme: 'light', themeColor: '#ffffff' },
  { id: 'tokyo-night', label: 'Tokyo Night', scheme: 'dark', themeColor: '#1a1b26' },
  { id: 'gruvbox', label: 'Gruvbox Dark', scheme: 'dark', themeColor: '#282828' },
  { id: 'catppuccin', label: 'Catppuccin Mocha', scheme: 'dark', themeColor: '#1e1e2e' },
  { id: 'dracula', label: 'Dracula', scheme: 'dark', themeColor: '#222430' },
];

export interface CommandEntry {
  cmd: string;
  desc: string;
  keywords: string[];
}

export const COMMAND_CATALOG: CommandEntry[] = [
  { cmd: ':0', desc: 'Switch to 0:home', keywords: ['home', 'index', '0'] },
  { cmd: ':1', desc: 'Switch to 1:members (htop)', keywords: ['members', 'team', 'htop', '1'] },
  { cmd: ':2', desc: 'Switch to 2:repos (git log)', keywords: ['repos', 'github', 'git', '2'] },
  { cmd: ':3', desc: 'Switch to 3:about (README)', keywords: ['about', 'readme', '3'] },
  { cmd: ':4', desc: 'Switch to 4:showcase (catalog)', keywords: ['showcase', 'gallery', 'projects', '4'] },
  { cmd: ':5', desc: 'Switch to 5:contribute (CONTRIBUTING)', keywords: ['contribute', 'pr', 'security', '5'] },
  { cmd: ':security', desc: 'Open security policy (SECURITY.md)', keywords: ['security', 'vulnerability'] },
  { cmd: ':vsplit', desc: 'Split viewport left-right (Ctrl+B %)', keywords: ['split', 'vsplit', 'pane', '%'] },
  { cmd: ':hsplit', desc: 'Split viewport top-bottom (Ctrl+B ")', keywords: ['hsplit', 'split', 'pane', '"'] },
  { cmd: ':zoom', desc: 'Toggle active pane zoom (Ctrl+B z)', keywords: ['zoom', 'maximize', 'z'] },
  { cmd: ':close', desc: 'Close secondary pane (Ctrl+B x)', keywords: ['close', 'pane', 'x'] },
  { cmd: ':theme', desc: 'Cycle to next terminal theme', keywords: ['theme', 'color', 'palette'] },
  { cmd: ':theme obsidian', desc: 'Default Obsidian Violet Dark theme', keywords: ['theme', 'obsidian', 'dark'] },
  { cmd: ':theme obsidian-light', desc: 'Light theme Obsidian Light', keywords: ['theme', 'light', 'obsidian'] },
  { cmd: ':theme tokyo-night', desc: 'Tokyo Night theme', keywords: ['theme', 'tokyo'] },
  { cmd: ':theme gruvbox', desc: 'Gruvbox Dark theme', keywords: ['theme', 'gruvbox'] },
  { cmd: ':theme catppuccin', desc: 'Catppuccin Mocha theme', keywords: ['theme', 'catppuccin'] },
  { cmd: ':theme dracula', desc: 'Dracula theme', keywords: ['theme', 'dracula'] },
  { cmd: ':crt', desc: 'Toggle CRT scanlines overlay', keywords: ['crt', 'scanline'] },
  { cmd: ':refresh', desc: 'Refresh live GitHub API data', keywords: ['refresh', 'sync', 'reload'] },
  { cmd: ':whoami', desc: 'Show active session identity', keywords: ['whoami', 'info'] },
  { cmd: ':github', desc: `Open github.com/${ORG_CONFIG.login} in a new tab`, keywords: ['github', 'org'] },
  { cmd: ':help', desc: 'Open keybindings and themes guide (?)', keywords: ['help', 'shortcuts', 'guide'] },
  { cmd: ':q!', desc: 'Vim-style emergency exit (friendly notice)', keywords: ['quit', 'q', 'vim'] },
];

export type ParsedCommand =
  | { type: 'navigate'; path: string; label: string }
  | { type: 'theme'; themeId?: TmuxThemeId }
  | { type: 'split'; direction: 'lr' | 'tb' }
  | { type: 'focusPane' }
  | { type: 'zoomPane' }
  | { type: 'closePane' }
  | { type: 'toggleCrt' }
  | { type: 'refresh' }
  | { type: 'help' }
  | { type: 'external'; url: string; label: string }
  | { type: 'message'; text: string; tone?: 'ok' | 'warn' | 'danger' };

const ROUTE_MAP: Record<string, { path: string; label: string }> = {
  '0': { path: '/', label: '0:home' },
  home: { path: '/', label: '0:home' },
  '1': { path: '/members', label: '1:members' },
  members: { path: '/members', label: '1:members' },
  '2': { path: '/repos', label: '2:repos' },
  repos: { path: '/repos', label: '2:repos' },
  '3': { path: '/about', label: '3:about' },
  about: { path: '/about', label: '3:about' },
  '4': { path: '/showcase', label: '4:showcase' },
  showcase: { path: '/showcase', label: '4:showcase' },
  gallery: { path: '/showcase', label: '4:showcase' },
  '5': { path: '/contribute', label: '5:contribute' },
  contribute: { path: '/contribute', label: '5:contribute' },
  security: { path: '/security', label: 'SECURITY.md' },
};

export function parseTmuxCommand(rawInput: string): ParsedCommand {
  const cleaned = rawInput.trim().replace(/^:/, '').toLowerCase();
  if (!cleaned) {
    return { type: 'message', text: 'Type a command (e.g. :theme, :repos, :vsplit, :help).', tone: 'warn' };
  }

  if (ROUTE_MAP[cleaned]) {
    const dest = ROUTE_MAP[cleaned];
    return { type: 'navigate', path: dest.path, label: dest.label };
  }

  if (cleaned === 'theme') {
    return { type: 'theme' };
  }

  if (cleaned.startsWith('theme ')) {
    const arg = cleaned.slice(6).trim() as TmuxThemeId;
    const match = TMUX_THEMES.find((t) => t.id === arg);
    if (!match) {
      return {
        type: 'message',
        text: `Unknown theme "${arg}". Available: ${TMUX_THEMES.map((t) => t.id).join(', ')}.`,
        tone: 'danger',
      };
    }
    return { type: 'theme', themeId: match.id };
  }

  if (cleaned === 'vsplit' || cleaned === 'split' || cleaned === '%') {
    return { type: 'split', direction: 'lr' };
  }
  if (cleaned === 'hsplit' || cleaned === '"') {
    return { type: 'split', direction: 'tb' };
  }
  if (cleaned === 'o' || cleaned === 'focus' || cleaned === 'next-pane') {
    return { type: 'focusPane' };
  }
  if (cleaned === 'z' || cleaned === 'zoom') {
    return { type: 'zoomPane' };
  }
  if (cleaned === 'x' || cleaned === 'close') {
    return { type: 'closePane' };
  }
  if (cleaned === 'crt') {
    return { type: 'toggleCrt' };
  }
  if (cleaned === 'refresh' || cleaned === 'sync') {
    return { type: 'refresh' };
  }
  if (cleaned === 'help' || cleaned === '?') {
    return { type: 'help' };
  }
  if (cleaned === 'whoami') {
    return {
      type: 'message',
      text: `guest@${ORG_CONFIG.slug} (session [${ORG_CONFIG.slug}], org github.com/${ORG_CONFIG.login})`,
      tone: 'ok',
    };
  }
  if (cleaned === 'github' || cleaned === 'org') {
    return { type: 'external', url: ORG_CONFIG.githubUrl, label: `github.com/${ORG_CONFIG.login}` };
  }
  if (cleaned === 'q' || cleaned === 'q!' || cleaned === 'wq') {
    return {
      type: 'message',
      text: `Session [${ORG_CONFIG.slug}] stays attached. Use window tabs or Ctrl+B 0..5.`,
      tone: 'warn',
    };
  }

  return {
    type: 'message',
    text: `Command ":${cleaned}" not found. Try :help or choose from the list.`,
    tone: 'danger',
  };
}

export function filterCommands(query: string): CommandEntry[] {
  const q = query.trim().replace(/^:/, '').toLowerCase();
  if (!q) return COMMAND_CATALOG;
  return COMMAND_CATALOG.filter(
    (item) =>
      item.cmd.toLowerCase().includes(q) ||
      item.desc.toLowerCase().includes(q) ||
      item.keywords.some((kw) => kw.includes(q)),
  );
}
