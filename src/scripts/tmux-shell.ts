import { TMUX_WINDOWS } from '../data/org';
import {
  COMMAND_CATALOG,
  TMUX_THEMES,
  filterCommands,
  parseTmuxCommand,
  type TmuxThemeId,
} from '../lib/tmux-commands';

const THEME_MAP = new Map(TMUX_THEMES.map((t) => [t.id, t]));
const THEME_IDS = TMUX_THEMES.map((t) => t.id);

function isEditableTarget(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) return false;
  const tag = target.tagName;
  return tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || target.isContentEditable;
}

function attachLightDismissFallback(dialog: HTMLDialogElement): void {
  if ('closedBy' in HTMLDialogElement.prototype) return;

  const outside = (e: PointerEvent) => {
    const r = dialog.getBoundingClientRect();
    return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
  };

  let pressedOutside = false;
  dialog.addEventListener('pointerdown', (e) => {
    pressedOutside = outside(e);
  });
  dialog.addEventListener('pointerup', (e) => {
    if (pressedOutside && outside(e)) {
      dialog.close();
    }
    pressedOutside = false;
  });
}

function escapeHtmlText(value: string): string {
  return value
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

function initTmuxShell(): void {
  const root = document.documentElement;
  const panesElRaw = document.querySelector<HTMLElement>('[data-tmux-panes]');
  const pane0Raw = panesElRaw?.querySelector<HTMLElement>('[data-pane="0"]');
  const hintsEl = document.getElementById('tmux-hints');
  const noticeEl = document.querySelector<HTMLElement>('[data-tmux-notice]');
  const prefixBtn = document.querySelector<HTMLButtonElement>('[data-tmux-prefix]');
  const paletteDialog = document.getElementById('tmux-palette') as HTMLDialogElement | null;
  const helpDialog = document.getElementById('tmux-help') as HTMLDialogElement | null;
  const paletteForm = document.querySelector<HTMLFormElement>('[data-palette-form]');
  const paletteInput = document.getElementById('palette-input') as HTMLInputElement | null;
  const paletteList = document.querySelector<HTMLUListElement>('[data-palette-list]');
  const paletteOutput = document.querySelector<HTMLElement>('[data-palette-output]');
  const themeLabel = document.querySelector<HTMLElement>('[data-tmux-theme-label]');
  const crtToggleBtn = document.querySelector<HTMLButtonElement>('[data-crt-toggle]');

  if (!panesElRaw || !pane0Raw) return;
  const panesEl: HTMLElement = panesElRaw;
  const pane0: HTMLElement = pane0Raw;

  let prefixArmed = false;
  let prefixTimer: number | undefined;
  let noticeTimer: number | undefined;
  let secondaryPane: HTMLElement | null = null;
  let activePaneIndex = 0;
  let zoomed = false;
  let selectedCmdIndex = 0;

  function showNotice(msg: string): void {
    if (!noticeEl) return;
    noticeEl.textContent = msg;
    window.clearTimeout(noticeTimer);
    noticeTimer = window.setTimeout(() => {
      if (noticeEl.textContent === msg) {
        noticeEl.textContent = '';
      }
    }, 4500);
  }

  function getActiveTheme(): TmuxThemeId {
    for (const id of THEME_IDS) {
      if (root.classList.contains(`theme-${id}`)) return id;
    }
    return 'obsidian';
  }

  function applyTheme(themeId: TmuxThemeId, announce = true): void {
    const meta = THEME_MAP.get(themeId) ?? TMUX_THEMES[0];
    for (const id of THEME_IDS) {
      root.classList.remove(`theme-${id}`);
    }
    root.classList.add(`theme-${meta.id}`);

    const metaScheme = document.querySelector('meta[name="color-scheme"]');
    if (metaScheme) metaScheme.setAttribute('content', meta.scheme);
    const metaColor = document.querySelector('meta[name="theme-color"]');
    if (metaColor) metaColor.setAttribute('content', meta.themeColor);

    try {
      localStorage.setItem('hytam-tmux.theme', meta.id);
    } catch {}

    if (themeLabel) themeLabel.textContent = meta.id;
    document.querySelectorAll<HTMLButtonElement>('[data-theme-choice]').forEach((btn) => {
      btn.setAttribute('aria-pressed', btn.dataset.themeChoice === meta.id ? 'true' : 'false');
    });

    if (announce) {
      showNotice(`Active theme: ${meta.label}`);
    }
  }

  function cycleTheme(): void {
    const current = getActiveTheme();
    const idx = THEME_IDS.indexOf(current);
    const next = THEME_IDS[(idx + 1) % THEME_IDS.length];
    applyTheme(next);
  }

  function syncCrtUi(): void {
    const enabled = root.classList.contains('crt-enabled');
    if (crtToggleBtn) {
      crtToggleBtn.setAttribute('aria-pressed', enabled ? 'true' : 'false');
      crtToggleBtn.textContent = `CRT Scanlines: ${enabled ? 'ON' : 'OFF'}`;
    }
  }

  function toggleCrt(): void {
    const enabled = root.classList.toggle('crt-enabled');
    try {
      localStorage.setItem('hytam-tmux.crt', enabled ? '1' : '0');
    } catch {}
    syncCrtUi();
    showNotice(`CRT scanlines ${enabled ? 'enabled' : 'disabled'}.`);
  }

  function setPrefixArmed(next: boolean): void {
    prefixArmed = next;
    window.clearTimeout(prefixTimer);
    if (prefixBtn) {
      prefixBtn.setAttribute('aria-pressed', next ? 'true' : 'false');
      prefixBtn.classList.toggle('tmux-vkey--armed', next);
    }
    if (hintsEl) {
      hintsEl.hidden = !next;
    }
    if (next) {
      prefixTimer = window.setTimeout(() => setPrefixArmed(false), 4500);
    }
  }

  function setActivePane(idx: number): void {
    activePaneIndex = secondaryPane ? idx : 0;
    pane0.classList.toggle('tmux-pane--active', activePaneIndex === 0);
    if (secondaryPane) {
      secondaryPane.classList.toggle('tmux-pane--active', activePaneIndex === 1);
    }
    if (zoomed) {
      pane0.hidden = activePaneIndex !== 0;
      if (secondaryPane) secondaryPane.hidden = activePaneIndex !== 1;
    }
  }

  async function loadRouteIntoSecondaryPane(routePath: string): Promise<void> {
    if (!secondaryPane) return;
    const body = secondaryPane.querySelector<HTMLElement>('[data-secondary-body]');
    if (!body) return;

    body.innerHTML = `<p class="tmux-muted" role="status">Loading ${escapeHtmlText(routePath)}...</p>`;
    try {
      const res = await fetch(routePath, { headers: { Accept: 'text/html' } });
      if (!res.ok) {
        throw new Error(`HTTP ${res.status}`);
      }
      const html = await res.text();
      const parsed = new DOMParser().parseFromString(html, 'text/html');
      const incoming = parsed.querySelector('.tmux-pane-content');
      if (!incoming) {
        throw new Error('Pane content not found.');
      }
      body.innerHTML = '';
      body.appendChild(incoming.cloneNode(true));
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Failed to load pane.';
      body.innerHTML = `<div class="repo-state-box repo-state-box--error"><p class="tmux-danger">Failed to load ${escapeHtmlText(routePath)}: ${escapeHtmlText(msg)}</p><p><a href="${escapeHtmlText(routePath)}" class="tmux-vkey">Open directly</a></p></div>`;
    }
  }

  function openSplitPane(direction: 'lr' | 'tb'): void {
    panesEl.classList.remove('tmux-panes--lr', 'tmux-panes--tb');
    panesEl.classList.add(direction === 'lr' ? 'tmux-panes--lr' : 'tmux-panes--tb');

    if (secondaryPane) {
      setActivePane(1);
      showNotice(`Split layout switched to ${direction === 'lr' ? 'left-right' : 'top-bottom'}.`);
      return;
    }

    const currentPath = window.location.pathname;
    const defaultTarget = currentPath === '/repos' ? '/members' : '/repos';

    const sec = document.createElement('section');
    sec.className = 'tmux-pane';
    sec.dataset.pane = '1';
    sec.setAttribute('aria-label', 'Pane 1');

    const bar = document.createElement('div');
    bar.className = 'tmux-pane-bar';

    const leftGroup = document.createElement('div');
    leftGroup.className = 'tmux-pane-bar-group';

    const label = document.createElement('label');
    label.setAttribute('for', 'pane-1-route');
    label.className = 'tmux-muted';
    label.textContent = 'pane 1:';

    const select = document.createElement('select');
    select.id = 'pane-1-route';
    select.className = 'tmux-select';
    for (const win of TMUX_WINDOWS) {
      const opt = document.createElement('option');
      opt.value = win.path;
      opt.textContent = win.key;
      if (win.path === defaultTarget) opt.selected = true;
      select.appendChild(opt);
    }
    select.addEventListener('change', () => {
      void loadRouteIntoSecondaryPane(select.value);
    });

    leftGroup.append(label, select);

    const rightGroup = document.createElement('div');
    rightGroup.className = 'tmux-pane-bar-group';

    const focusBtn = document.createElement('button');
    focusBtn.type = 'button';
    focusBtn.className = 'tmux-vkey';
    focusBtn.textContent = '[o] Focus';
    focusBtn.addEventListener('click', () => setActivePane(activePaneIndex === 0 ? 1 : 0));

    const openLink = document.createElement('a');
    openLink.href = defaultTarget;
    openLink.className = 'tmux-vkey';
    openLink.textContent = 'Open full';
    select.addEventListener('change', () => {
      openLink.href = select.value;
    });

    const closeBtn = document.createElement('button');
    closeBtn.type = 'button';
    closeBtn.className = 'tmux-vkey';
    closeBtn.textContent = '[x] Close';
    closeBtn.addEventListener('click', closeSplitPane);

    rightGroup.append(focusBtn, openLink, closeBtn);
    bar.append(leftGroup, rightGroup);

    const body = document.createElement('div');
    body.dataset.secondaryBody = '';

    sec.append(bar, body);
    sec.addEventListener('click', () => setActivePane(1));
    panesEl.appendChild(sec);
    secondaryPane = sec;
    setActivePane(1);
    void loadRouteIntoSecondaryPane(defaultTarget);
    showNotice(`${direction === 'lr' ? 'Left-right' : 'Top-bottom'} split pane active.`);
  }

  function closeSplitPane(): void {
    if (!secondaryPane) {
      showNotice('Only one pane is active.');
      return;
    }
    secondaryPane.remove();
    secondaryPane = null;
    zoomed = false;
    pane0.hidden = false;
    panesEl.classList.remove('tmux-panes--lr', 'tmux-panes--tb');
    setActivePane(0);
    showNotice('Secondary pane closed.');
  }

  function toggleZoomPane(): void {
    if (!secondaryPane) {
      showNotice('Zoom requires at least two panes (Ctrl+B %).');
      return;
    }
    zoomed = !zoomed;
    pane0.hidden = zoomed && activePaneIndex !== 0;
    secondaryPane.hidden = zoomed && activePaneIndex !== 1;
    showNotice(zoomed ? `Zoomed pane ${activePaneIndex}.` : 'Zoom disabled.');
  }

  function renderPaletteList(query: string): void {
    if (!paletteList) return;
    const items = filterCommands(query);
    paletteList.innerHTML = '';

    if (items.length === 0) {
      const li = document.createElement('li');
      li.className = 'tmux-muted';
      li.textContent = 'No matching commands.';
      paletteList.appendChild(li);
      selectedCmdIndex = -1;
      return;
    }

    if (selectedCmdIndex < 0 || selectedCmdIndex >= items.length) {
      selectedCmdIndex = 0;
    }

    items.forEach((item, idx) => {
      const li = document.createElement('li');
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'palette-cmd-btn';
      btn.dataset.cmd = item.cmd;
      btn.setAttribute('aria-selected', idx === selectedCmdIndex ? 'true' : 'false');

      const nameSpan = document.createElement('span');
      nameSpan.className = 'palette-cmd-name';
      nameSpan.textContent = item.cmd;

      const descSpan = document.createElement('span');
      descSpan.className = 'palette-cmd-desc';
      descSpan.textContent = item.desc;

      btn.append(nameSpan, descSpan);
      btn.addEventListener('click', () => {
        executeCommand(item.cmd);
      });
      li.appendChild(btn);
      paletteList.appendChild(li);
    });
  }

  function openPalette(prefill = ''): void {
    if (!paletteDialog) return;
    if (helpDialog?.open) helpDialog.close();
    if (!paletteDialog.open) paletteDialog.showModal();
    if (paletteInput) {
      paletteInput.value = prefill;
      paletteInput.focus();
    }
    if (paletteOutput) paletteOutput.textContent = '';
    selectedCmdIndex = 0;
    renderPaletteList(prefill);
  }

  function openHelp(): void {
    if (!helpDialog) return;
    if (paletteDialog?.open) paletteDialog.close();
    if (!helpDialog.open) helpDialog.showModal();
  }

  function executeCommand(raw: string): void {
    const parsed = parseTmuxCommand(raw);
    switch (parsed.type) {
      case 'navigate':
        paletteDialog?.close();
        window.location.assign(parsed.path);
        return;
      case 'theme':
        if (parsed.themeId) applyTheme(parsed.themeId);
        else cycleTheme();
        paletteDialog?.close();
        return;
      case 'split':
        paletteDialog?.close();
        openSplitPane(parsed.direction);
        return;
      case 'focusPane':
        paletteDialog?.close();
        if (!secondaryPane) showNotice('No secondary pane open. Press Ctrl+B %.');
        else setActivePane(activePaneIndex === 0 ? 1 : 0);
        return;
      case 'zoomPane':
        paletteDialog?.close();
        toggleZoomPane();
        return;
      case 'closePane':
        paletteDialog?.close();
        closeSplitPane();
        return;
      case 'toggleCrt':
        paletteDialog?.close();
        toggleCrt();
        return;
      case 'refresh':
        paletteDialog?.close();
        document.dispatchEvent(new CustomEvent('tmux:refresh'));
        showNotice('Refreshing live GitHub data...');
        return;
      case 'help':
        paletteDialog?.close();
        openHelp();
        return;
      case 'external':
        paletteDialog?.close();
        window.open(parsed.url, '_blank', 'noopener,noreferrer');
        showNotice(`Opening ${parsed.label}`);
        return;
      case 'message':
        if (paletteOutput) {
          paletteOutput.textContent = parsed.text;
          paletteOutput.className = `palette-output ${parsed.tone ? `tmux-${parsed.tone}` : ''}`;
        }
        showNotice(parsed.text);
        return;
    }
  }

  // Initial state sync
  applyTheme(getActiveTheme(), false);
  syncCrtUi();
  pane0.addEventListener('click', () => setActivePane(0));

  if (paletteDialog) {
    attachLightDismissFallback(paletteDialog);
    paletteDialog.addEventListener('close', () => {
      paletteDialog.returnValue = '';
    });
  }
  if (helpDialog) {
    attachLightDismissFallback(helpDialog);
    helpDialog.addEventListener('close', () => {
      helpDialog.returnValue = '';
    });
  }

  prefixBtn?.addEventListener('click', () => setPrefixArmed(!prefixArmed));

  document.querySelectorAll<HTMLElement>('[data-tmux-palette]').forEach((el) => {
    el.addEventListener('click', () => openPalette());
  });
  document.querySelectorAll<HTMLElement>('[data-tmux-help]').forEach((el) => {
    el.addEventListener('click', () => openHelp());
  });
  document.querySelectorAll<HTMLButtonElement>('[data-theme-choice]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const id = btn.dataset.themeChoice as TmuxThemeId | undefined;
      if (id && THEME_MAP.has(id)) applyTheme(id);
    });
  });
  crtToggleBtn?.addEventListener('click', toggleCrt);

  document.querySelectorAll<HTMLButtonElement>('[data-hint-action]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const action = btn.dataset.hintAction;
      setPrefixArmed(false);
      if (action === 'vsplit') openSplitPane('lr');
      else if (action === 'hsplit') openSplitPane('tb');
      else if (action === 'focus') {
        if (secondaryPane) setActivePane(activePaneIndex === 0 ? 1 : 0);
        else showNotice('No secondary pane open.');
      } else if (action === 'zoom') toggleZoomPane();
      else if (action === 'close') closeSplitPane();
      else if (action === 'theme') cycleTheme();
      else if (action === 'palette') openPalette();
      else if (action === 'help') openHelp();
    });
  });

  paletteInput?.addEventListener('input', () => {
    selectedCmdIndex = 0;
    renderPaletteList(paletteInput.value);
  });

  paletteInput?.addEventListener('keydown', (e) => {
    const items = filterCommands(paletteInput.value);
    if (e.key === 'ArrowDown' && items.length > 0) {
      e.preventDefault();
      selectedCmdIndex = (selectedCmdIndex + 1) % items.length;
      renderPaletteList(paletteInput.value);
    } else if (e.key === 'ArrowUp' && items.length > 0) {
      e.preventDefault();
      selectedCmdIndex = (selectedCmdIndex - 1 + items.length) % items.length;
      renderPaletteList(paletteInput.value);
    }
  });

  paletteForm?.addEventListener('submit', (e) => {
    e.preventDefault();
    const raw = paletteInput?.value.trim() ?? '';
    if (raw) {
      const exactMatches = COMMAND_CATALOG.some(
        (c) => c.cmd.toLowerCase() === raw.toLowerCase() || c.cmd.toLowerCase() === `:${raw.toLowerCase()}`,
      );
      if (!exactMatches) {
        const suggestions = filterCommands(raw);
        if (suggestions.length > 0 && selectedCmdIndex >= 0 && raw.indexOf(' ') === -1) {
          const directParsed = parseTmuxCommand(raw);
          if (directParsed.type !== 'message') {
            executeCommand(raw);
            return;
          }
          executeCommand(suggestions[selectedCmdIndex].cmd);
          return;
        }
      }
      executeCommand(raw);
    } else {
      const suggestions = filterCommands('');
      if (suggestions[selectedCmdIndex]) {
        executeCommand(suggestions[selectedCmdIndex].cmd);
      }
    }
  });

  document.addEventListener('keydown', (e) => {
    if (e.ctrlKey && e.key.toLowerCase() === 'b') {
      e.preventDefault();
      setPrefixArmed(!prefixArmed);
      return;
    }

    if (prefixArmed) {
      e.preventDefault();
      const k = e.key;
      setPrefixArmed(false);
      const winTarget = TMUX_WINDOWS.find((w) => String(w.index) === k);
      if (winTarget) {
        window.location.assign(winTarget.path);
      } else if (k === '%') {
        openSplitPane('lr');
      } else if (k === '"') {
        openSplitPane('tb');
      } else if (k === 'o') {
        if (secondaryPane) setActivePane(activePaneIndex === 0 ? 1 : 0);
      } else if (k === 'z') {
        toggleZoomPane();
      } else if (k === 'x') {
        closeSplitPane();
      } else if (k === 't') {
        cycleTheme();
      } else if (k === ':') {
        openPalette();
      } else if (k === '?') {
        openHelp();
      } else if (k !== 'Escape') {
        showNotice(`Unknown shortcut Ctrl+B "${k}".`);
      }
      return;
    }

    const anyModalOpen = Boolean(document.querySelector('dialog[open]'));
    if (anyModalOpen || isEditableTarget(e.target) || e.ctrlKey || e.metaKey || e.altKey) {
      return;
    }

    if (e.key === ':') {
      e.preventDefault();
      openPalette();
    } else if (e.key === '?') {
      e.preventDefault();
      openHelp();
    }
  });
}

initTmuxShell();
