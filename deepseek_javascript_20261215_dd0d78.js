/*!
 * MaterialMenu v1.0.0
 * Красивое плавающее меню в стиле Material 3. Zero deps, Shadow DOM.
 * MIT License · https://github.com/USERNAME/material-menu
 *
 * Быстрый старт:
 *   <script src="material-menu.js"></script>
 *
 *   // 1) Привязать к кнопке (ПКМ или клик)
 *   MaterialMenu.attach(document.querySelector('#btn'), [
 *     { label: 'Редактировать', icon: 'edit',   onClick: () => console.log('edit') },
 *     { label: 'Копировать',    icon: 'copy',   shortcut: 'Ctrl+C' },
 *     { divider: true },
 *     { label: 'Удалить',       icon: 'delete', danger: true },
 *   ]);
 *
 *   // 2) Показать программно
 *   MaterialMenu.show({ x: 100, y: 100, items: [...] });
 *
 *   // 3) Готовая кнопка-FAB, открывающая меню
 *   MaterialMenu.fab([...items], { icon: '⚙', position: 'bottom-right' });
 */
(function (global) {
  'use strict';
  if (global.MaterialMenu) return;

  /* ══════════════════════════════════════════════════════════
   *  ИКОНКИ (Material Symbols, 24px, filled)
   * ══════════════════════════════════════════════════════════ */
  const ICONS = {
    edit:     '<svg viewBox="0 0 24 24"><path d="M3 17.25V21h3.75L17.81 9.94l-3.75-3.75L3 17.25zM20.71 7.04a1 1 0 0 0 0-1.41l-2.34-2.34a1 1 0 0 0-1.41 0l-1.83 1.83 3.75 3.75 1.83-1.83z"/></svg>',
    copy:     '<svg viewBox="0 0 24 24"><path d="M16 1H4a2 2 0 0 0-2 2v14h2V3h12V1zm3 4H8a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h11a2 2 0 0 0 2-2V7a2 2 0 0 0-2-2zm0 16H8V7h11v14z"/></svg>',
    delete:   '<svg viewBox="0 0 24 24"><path d="M6 19a2 2 0 0 0 2 2h8a2 2 0 0 0 2-2V7H6v12zM19 4h-3.5l-1-1h-5l-1 1H5v2h14V4z"/></svg>',
    share:    '<svg viewBox="0 0 24 24"><path d="M18 16.08a2.9 2.9 0 0 0-1.96.77L8.91 12.7A2.9 2.9 0 0 0 9 12c0-.24-.04-.47-.09-.7l7.05-4.11A2.9 2.9 0 0 0 18 8a3 3 0 1 0-3-3c0 .24.04.47.09.7L8.04 9.81A2.9 2.9 0 0 0 6 9a3 3 0 0 0 0 6c.79 0 1.5-.31 2.04-.81l7.12 4.16A2.88 2.88 0 0 0 15 19a3 3 0 1 0 3-2.92z"/></svg>',
    download: '<svg viewBox="0 0 24 24"><path d="M19 9h-4V3H9v6H5l7 7 7-7zM5 18v2h14v-2H5z"/></svg>',
    upload:   '<svg viewBox="0 0 24 24"><path d="M9 16h6v-6h4l-7-7-7 7h4v6zm-4 2h14v2H5v-2z"/></svg>',
    settings: '<svg viewBox="0 0 24 24"><path d="M19.14 12.94c.04-.3.06-.61.06-.94 0-.32-.02-.64-.07-.94l2.03-1.58a.49.49 0 0 0 .12-.61l-1.92-3.32a.49.49 0 0 0-.59-.22l-2.39.96a7.4 7.4 0 0 0-1.62-.94l-.36-2.54A.49.49 0 0 0 13.9 2h-3.8c-.24 0-.44.17-.48.41l-.36 2.54a7.4 7.4 0 0 0-1.62.94l-2.39-.96a.49.49 0 0 0-.59.22L2.74 8.87a.49.49 0 0 0 .12.61l2.03 1.58c-.05.3-.09.63-.09.94s.02.64.07.94l-2.03 1.58a.49.49 0 0 0-.12.61l1.92 3.32c.12.22.37.29.59.22l2.39-.96c.5.38 1.03.7 1.62.94l.36 2.54c.05.24.24.41.48.41h3.8c.24 0 .44-.17.48-.41l.36-2.54c.59-.24 1.13-.56 1.62-.94l2.39.96c.22.08.47 0 .59-.22l1.92-3.32a.49.49 0 0 0-.12-.61l-2.01-1.58zM12 15.6A3.6 3.6 0 1 1 12 8.4a3.6 3.6 0 0 1 0 7.2z"/></svg>',
    link:     '<svg viewBox="0 0 24 24"><path d="M3.9 12A3.1 3.1 0 0 1 7 8.9h4V7H7a5 5 0 0 0 0 10h4v-1.9H7a3.1 3.1 0 0 1-3.1-3.1zM8 13h8v-2H8v2zm9-6h-4v1.9h4a3.1 3.1 0 0 1 0 6.2h-4V17h4a5 5 0 0 0 0-10z"/></svg>',
    star:     '<svg viewBox="0 0 24 24"><path d="M12 17.27L18.18 21l-1.64-7.03L22 9.24l-7.19-.61L12 2 9.19 8.63 2 9.24l5.46 4.73L5.82 21z"/></svg>',
    refresh:  '<svg viewBox="0 0 24 24"><path d="M17.65 6.35A8 8 0 1 0 19.73 14h-2.08A6 6 0 1 1 12 6c1.66 0 3.14.69 4.22 1.78L13 11h7V4l-2.35 2.35z"/></svg>',
    info:     '<svg viewBox="0 0 24 24"><path d="M11 7h2v2h-2zm0 4h2v6h-2zm1-9A10 10 0 1 0 22 12 10 10 0 0 0 12 2zm0 18a8 8 0 1 1 8-8 8 8 0 0 1-8 8z"/></svg>',
    warning:  '<svg viewBox="0 0 24 24"><path d="M1 21h22L12 2 1 21zm12-3h-2v-2h2v2zm0-4h-2v-4h2v4z"/></svg>',
    add:      '<svg viewBox="0 0 24 24"><path d="M19 13h-6v6h-2v-6H5v-2h6V5h2v6h6v2z"/></svg>',
    save:     '<svg viewBox="0 0 24 24"><path d="M17 3H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V7l-4-4zm-5 16a3 3 0 1 1 0-6 3 3 0 0 1 0 6zm3-10H5V5h10v4z"/></svg>',
    close:    '<svg viewBox="0 0 24 24"><path d="M19 6.41L17.59 5 12 10.59 6.41 5 5 6.41 10.59 12 5 17.59 6.41 19 12 13.41 17.59 19 19 17.59 13.41 12z"/></svg>',
    chevron:  '<svg viewBox="0 0 24 24"><path d="M10 6L8.59 7.41 13.17 12l-4.58 4.59L10 18l6-6z"/></svg>',
    check:    '<svg viewBox="0 0 24 24"><path d="M9 16.17L4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41z"/></svg>',
  };

  /* ══════════════════════════════════════════════════════════
   *  СТИЛИ (Material 3 tokens)
   * ══════════════════════════════════════════════════════════ */
  const CSS = `
    :host { all: initial; }
    *, *::before, *::after { box-sizing: border-box; }

    .mm-backdrop {
      position: fixed; inset: 0;
      background: transparent;
      opacity: 0; pointer-events: none;
      transition: opacity .12s linear;
    }
    .mm-backdrop.open { opacity: 1; pointer-events: auto; }

    .mm-menu {
      position: fixed;
      min-width: 180px; max-width: 320px;
      padding: 8px;
      background: var(--mm-surface, #ECE6F0);
      color: var(--mm-on-surface, #1D1B20);
      border-radius: 16px;
      box-shadow:
        0 1px 2px rgba(0,0,0,.30),
        0 2px 6px 2px rgba(0,0,0,.15);
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Arial, sans-serif;
      font-size: 14px; line-height: 1.4;
      user-select: none; -webkit-user-select: none;
      transform-origin: top left;
      transform: scale(.85); opacity: 0;
      transition:
        transform .20s cubic-bezier(.2, 0, 0, 1),
        opacity   .15s cubic-bezier(.2, 0, 0, 1);
      pointer-events: auto;
      outline: none;
    }
    .mm-menu.open { transform: scale(1); opacity: 1; }

    .mm-item {
      display: flex; align-items: center; gap: 12px;
      height: 40px; padding: 0 12px;
      border-radius: 12px;
      cursor: pointer; position: relative; overflow: hidden;
      outline: none;
      transition: background-color .15s linear, color .15s linear;
    }
    .mm-item:hover, .mm-item.focused { background: rgba(29, 27, 32, .08); }
    .mm-item:active { background: rgba(29, 27, 32, .12); }
    .mm-item.danger { color: #B3261E; }
    .mm-item.danger:hover, .mm-item.danger.focused { background: rgba(179, 38, 30, .08); }
    .mm-item.disabled { opacity: .38; pointer-events: none; }

    .mm-icon {
      width: 20px; height: 20px; flex-shrink: 0;
      display: flex; align-items: center; justify-content: center;
    }
    .mm-icon svg { width: 20px; height: 20px; fill: currentColor; display: block; }
    .mm-icon.emoji { font-size: 16px; line-height: 1; }

    .mm-label {
      flex: 1; min-width: 0;
      white-space: nowrap; overflow: hidden; text-overflow: ellipsis;
    }
    .mm-shortcut {
      font-size: 12px; opacity: .55;
      font-variant-numeric: tabular-nums;
      margin-left: 12px;
    }
    .mm-arrow {
      width: 20px; height: 20px; flex-shrink: 0;
      display: flex; align-items: center; justify-content: center;
      opacity: .6; margin-left: 8px;
    }
    .mm-arrow svg { width: 20px; height: 20px; fill: currentColor; display: block; }

    .mm-divider {
      height: 1px;
      background: rgba(29, 27, 32, .12);
      margin: 6px 8px;
    }

    .mm-ripple {
      position: absolute;
      border-radius: 50%;
      background: rgba(29, 27, 32, .22);
      transform: scale(0);
      animation: mm-ripple .55s cubic-bezier(.4, 0, .2, 1);
      pointer-events: none;
    }
    @keyframes mm-ripple { to { transform: scale(3); opacity: 0; } }

    /* ───── FAB (Material 3) ───── */
    .mm-fab {
      position: fixed;
      width: 56px; height: 56px;
      border: 0; border-radius: 16px;
      background: var(--mm-accent, #6750A4);
      color: #fff;
      cursor: pointer;
      display: flex; align-items: center; justify-content: center;
      font-size: 24px;
      box-shadow:
        0 1px 3px rgba(0,0,0,.30),
        0 4px 8px 3px rgba(0,0,0,.15),
        0 6px 12px rgba(103, 80, 164, .25);
      transition: box-shadow .2s, transform .2s;
      overflow: hidden; z-index: 2147483640;
      -webkit-tap-highlight-color: transparent;
    }
    .mm-fab:hover {
      box-shadow:
        0 1px 3px rgba(0,0,0,.30),
        0 6px 12px 4px rgba(0,0,0,.18),
        0 8px 16px rgba(103, 80, 164, .32);
    }
    .mm-fab:active { transform: scale(.96); }
    .mm-fab::before {
      content: '';
      position: absolute; inset: 0;
      background: #fff; opacity: 0;
      transition: opacity .15s;
      pointer-events: none;
    }
    .mm-fab:hover::before { opacity: .08; }
    .mm-fab:active::before { opacity: .16; }
    .mm-fab .mm-ripple { background: #fff; opacity: .4; }
    .mm-fab-icon { position: relative; z-index: 1; }

    /* ───── Тёмная тема ───── */
    @media (prefers-color-scheme: dark) {
      .mm-menu {
        background: var(--mm-surface, #2B2930);
        color: var(--mm-on-surface, #E6E0E9);
        box-shadow:
          0 1px 2px rgba(0,0,0,.5),
          0 4px 12px 2px rgba(0,0,0,.4);
      }
      .mm-item:hover, .mm-item.focused { background: rgba(230, 224, 233, .08); }
      .mm-item:active { background: rgba(230, 224, 233, .12); }
      .mm-item.danger { color: #F2B8B5; }
      .mm-item.danger:hover, .mm-item.danger.focused { background: rgba(242, 184, 181, .08); }
      .mm-divider { background: rgba(230, 224, 233, .12); }
      .mm-ripple { background: rgba(230, 224, 233, .22); }
    }

    /* ───── Принудительные темы ───── */
    :host([data-theme="light"]) .mm-menu {
      background: #ECE6F0; color: #1D1B20;
    }
    :host([data-theme="dark"]) .mm-menu {
      background: #2B2930; color: #E6E0E9;
    }
    :host([data-theme="dark"]) .mm-divider { background: rgba(230, 224, 233, .12); }
    :host([data-theme="dark"]) .mm-item:hover,
    :host([data-theme="dark"]) .mm-item.focused { background: rgba(230, 224, 233, .08); }
    :host([data-theme="dark"]) .mm-item.danger { color: #F2B8B5; }
  `;

  /* ══════════════════════════════════════════════════════════
   *  СОСТОЯНИЕ
   * ══════════════════════════════════════════════════════════ */
  let root, shadow, backdrop, layer;
  let activeMenu = null;
  let activeSubmenu = null;
  let focusedMenu = null;
  let submenuTimer = null;
  let theme = 'auto';       // 'auto' | 'light' | 'dark'
  let accent = null;        // override

  /* ══════════════════════════════════════════════════════════
   *  ИНИЦИАЛИЗАЦИЯ SHADOW ROOT
   * ══════════════════════════════════════════════════════════ */
  function ensureRoot() {
    if (root) return;
    root = document.createElement('div');
    root.style.cssText =
      'all:initial; position:fixed; inset:0; z-index:2147483645; ' +
      'pointer-events:none; display:block;';
    shadow = root.attachShadow({ mode: 'open' });

    const style = document.createElement('style');
    style.textContent = CSS;
    shadow.appendChild(style);

    backdrop = document.createElement('div');
    backdrop.className = 'mm-backdrop';
    backdrop.addEventListener('click', closeAll);
    backdrop.addEventListener('contextmenu', e => e.preventDefault());
    shadow.appendChild(backdrop);

    layer = document.createElement('div');
    layer.style.cssText = 'position:fixed; inset:0; pointer-events:none;';
    shadow.appendChild(layer);

    document.documentElement.appendChild(root);
    document.addEventListener('keydown', onKeyDown, true);
    applyTheme();
  }

  function applyTheme() {
    if (!root) return;
    if (theme === 'auto') root.removeAttribute('data-theme');
    else root.setAttribute('data-theme', theme);

    if (accent) {
      root.style.setProperty('--mm-accent', accent);
      root.style.setProperty('--mm-accent-rgb', hexToRgbStr(accent));
    }
  }

  function hexToRgbStr(hex) {
    const m = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
    return m ? `${parseInt(m[1],16)}, ${parseInt(m[2],16)}, ${parseInt(m[3],16)}` : '103, 80, 164';
  }

  /* ══════════════════════════════════════════════════════════
   *  КЛАВИАТУРНАЯ НАВИГАЦИЯ
   * ══════════════════════════════════════════════════════════ */
  function onKeyDown(e) {
    if (!activeMenu) return;

    if (e.key === 'Escape') {
      e.preventDefault();
      if (activeSubmenu) {
        const parentItem = activeSubmenu._parentItem;
        closeSubmenu();
        focusedMenu = activeMenu;
        if (parentItem) setFocused(activeMenu, parentItem);
      } else {
        closeAll();
      }
      return;
    }

    const t = e.composedPath()[0];
    if (t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA' || t.isContentEditable)) return;

    const menu = focusedMenu || activeMenu;
    if (!menu) return;
    const items = Array.from(menu.querySelectorAll(':scope > .mm-item:not(.disabled)'));
    if (!items.length) return;
    const cur = menu.querySelector('.mm-item.focused');
    let idx = items.indexOf(cur);

    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault();
      if (idx === -1) idx = e.key === 'ArrowUp' ? items.length - 1 : 0;
      else idx = (idx + (e.key === 'ArrowDown' ? 1 : -1) + items.length) % items.length;
      setFocused(menu, items[idx]);
    } else if (e.key === 'ArrowRight') {
      const target = cur || items[0];
      if (target && target._item && target._item.children) {
        e.preventDefault();
        setFocused(menu, target);
        openSubmenu(target);
        if (activeSubmenu) {
          focusedMenu = activeSubmenu;
          const sub = activeSubmenu.querySelectorAll(':scope > .mm-item:not(.disabled)');
          if (sub[0]) setFocused(activeSubmenu, sub[0]);
        }
      }
    } else if (e.key === 'ArrowLeft') {
      if (menu._parentItem) {
        e.preventDefault();
        const p = menu._parentItem;
        closeSubmenu();
        focusedMenu = activeMenu;
        setFocused(activeMenu, p);
      }
    } else if (e.key === 'Enter' || e.key === ' ') {
      if (cur) { e.preventDefault(); cur.click(); }
    }
  }

  function setFocused(menu, el) {
    menu.querySelectorAll('.mm-item.focused').forEach(x => x.classList.remove('focused'));
    if (el) el.classList.add('focused');
  }

  /* ══════════════════════════════════════════════════════════
   *  ПОСТРОЕНИЕ МЕНЮ
   * ══════════════════════════════════════════════════════════ */
  function resolveIcon(icon) {
    if (typeof icon !== 'string') return null;
    if (icon.startsWith('<')) return { html: icon, isSvg: true };
    if (ICONS[icon]) return { html: ICONS[icon], isSvg: true };
    return { html: icon, isSvg: false };
  }

  function createMenuEl(items, parentItem = null) {
    const menu = document.createElement('div');
    menu.className = 'mm-menu';
    menu.setAttribute('role', 'menu');
    menu._parentItem = parentItem;
    menu.tabIndex = -1;

    items.forEach(item => {
      if (item.divider) {
        const d = document.createElement('div');
        d.className = 'mm-divider';
        d.setAttribute('role', 'separator');
        menu.appendChild(d);
        return;
      }

      const el = document.createElement('div');
      el.className = 'mm-item';
      el.setAttribute('role', 'menuitem');
      el._item = item;
      el.tabIndex = -1;

      if (item.disabled) {
        el.classList.add('disabled');
        el.setAttribute('aria-disabled', 'true');
      }
      if (item.danger) el.classList.add('danger');

      const icon = resolveIcon(item.icon);
      if (icon) {
        const ic = document.createElement('span');
        ic.className = 'mm-icon' + (icon.isSvg ? '' : ' emoji');
        ic.innerHTML = icon.html;
        el.appendChild(ic);
      }

      const lbl = document.createElement('span');
      lbl.className = 'mm-label';
      lbl.textContent = item.label || '';
      el.appendChild(lbl);

      if (item.shortcut) {
        const sc = document.createElement('span');
        sc.className = 'mm-shortcut';
        sc.textContent = item.shortcut;
        el.appendChild(sc);
      }

      if (item.children) {
        const ar = document.createElement('span');
        ar.className = 'mm-arrow';
        ar.innerHTML = ICONS.chevron;
        el.appendChild(ar);
      }

      el.addEventListener('click', e => {
        if (item.disabled || item.children) return;
        ripple(el, e);
        const cb = item.onClick;
        setTimeout(() => {
          closeAll();
          if (typeof cb === 'function') cb(e);
        }, 90);
      });

      if (item.children) {
        el.addEventListener('mouseenter', () => {
          clearTimeout(submenuTimer);
          openSubmenu(el);
        });
        el.addEventListener('mouseleave', () => {
          submenuTimer = setTimeout(closeSubmenu, 280);
        });
      }

      menu.appendChild(el);
    });

    return menu;
  }

  /* ══════════════════════════════════════════════════════════
   *  ПОДМЕНЮ
   * ══════════════════════════════════════════════════════════ */
  function openSubmenu(parentEl) {
    if (activeSubmenu && activeSubmenu._parentItem === parentEl) return;
    closeSubmenu();
    const item = parentEl._item;
    if (!item || !item.children) return;

    const menu = createMenuEl(item.children, parentEl);
    menu.addEventListener('mouseenter', () => clearTimeout(submenuTimer));
    menu.addEventListener('mouseleave', () => {
      submenuTimer = setTimeout(closeSubmenu, 280);
    });

    layer.appendChild(menu);
    activeSubmenu = menu;

    const r = parentEl.getBoundingClientRect();
    menu.style.left = r.right + 'px';
    menu.style.top = r.top + 'px';

    requestAnimationFrame(() => {
      menu.classList.add('open');
      const mw = menu.offsetWidth, mh = menu.offsetHeight;

      if (r.right + mw > window.innerWidth - 8) {
        menu.style.left = Math.max(8, r.left - mw) + 'px';
      }
      if (r.top + mh > window.innerHeight - 8) {
        menu.style.top = Math.max(8, window.innerHeight - mh - 8) + 'px';
      }
    });
  }

  function closeSubmenu() {
    if (activeSubmenu) {
      activeSubmenu.remove();
      activeSubmenu = null;
    }
    if (focusedMenu !== activeMenu) focusedMenu = activeMenu;
  }

  /* ══════════════════════════════════════════════════════════
   *  RIPPLE
   * ══════════════════════════════════════════════════════════ */
  function ripple(el, e) {
    const r = el.getBoundingClientRect();
    const size = Math.max(r.width, r.height) * 1.2;
    const s = document.createElement('span');
    s.className = 'mm-ripple';
    s.style.width = s.style.height = size + 'px';
    s.style.left = ((e.clientX ?? r.left + r.width / 2) - r.left - size / 2) + 'px';
    s.style.top  = ((e.clientY ?? r.top + r.height / 2) - r.top - size / 2) + 'px';
    el.appendChild(s);
    setTimeout(() => s.remove(), 600);
  }

  /* ══════════════════════════════════════════════════════════
   *  ПОКАЗ / ЗАКРЫТИЕ
   * ══════════════════════════════════════════════════════════ */
  function closeAll() {
    closeSubmenu();
    if (activeMenu) {
      const m = activeMenu;
      activeMenu = null;
      focusedMenu = null;
      m.classList.remove('open');
      backdrop.classList.remove('open');
      setTimeout(() => m.remove(), 220);
    }
  }

  function show(opts) {
    ensureRoot();
    closeAll();
    if (!opts || !Array.isArray(opts.items) || !opts.items.length) return;

    const menu = createMenuEl(opts.items);
    layer.appendChild(menu);
    activeMenu = menu;
    focusedMenu = menu;
    backdrop.classList.add('open');

    // Измеряем до показа
    menu.style.visibility = 'hidden';
    menu.style.left = '-9999px';
    menu.style.top = '-9999px';
    const w = menu.offsetWidth, h = menu.offsetHeight;
    menu.style.visibility = '';

    // Позиционирование
    let x = opts.x ?? 0, y = opts.y ?? 0;
    let originX = 'left', originY = 'top';

    if (opts.anchor) {
      const r = opts.anchor.getBoundingClientRect();
      x = r.left;
      y = r.bottom + 4;
      if (opts.anchorSide === 'top') {
        y = r.top - h - 4;
        originY = 'bottom';
      }
    }

    // Прижимаем к краям viewport
    if (x + w > window.innerWidth - 8) {
      x = window.innerWidth - w - 8;
      originX = 'right';
    }
    if (y + h > window.innerHeight - 8) {
      y = window.innerHeight - h - 8;
      originY = 'bottom';
    }
    if (x < 8) { x = 8; originX = 'left'; }
    if (y < 8) { y = 8; originY = 'top'; }

    menu.style.left = x + 'px';
    menu.style.top = y + 'px';
    menu.style.transformOrigin = `${originX} ${originY}`;

    requestAnimationFrame(() => menu.classList.add('open'));
    return menu;
  }

  /* ══════════════════════════════════════════════════════════
   *  attach() — привязать к элементу
   * ══════════════════════════════════════════════════════════ */
  function attach(el, items, opts = {}) {
    if (!el) return () => {};
    const event = opts.event || 'contextmenu';
    const handler = e => {
      e.preventDefault();
      if (event === 'contextmenu') {
        show({ items, x: e.clientX, y: e.clientY });
      } else {
        show({ items, anchor: el });
      }
    };
    el.addEventListener(event, handler);
    return () => el.removeEventListener(event, handler);
  }

  /* ══════════════════════════════════════════════════════════
   *  fab() — Material 3 FAB, открывающий меню
   * ══════════════════════════════════════════════════════════ */
  function fab(items, opts = {}) {
    ensureRoot();
    const btn = document.createElement('button');
    btn.className = 'mm-fab';
    btn.setAttribute('aria-label', opts.label || 'Menu');
    btn.style.left = btn.style.top = btn.style.right = btn.style.bottom = '';

    const pos = opts.position || 'bottom-right';
    const gap = opts.offset ?? 24;
    if (pos.includes('bottom')) btn.style.bottom = gap + 'px'; else btn.style.top = gap + 'px';
    if (pos.includes('right'))  btn.style.right  = gap + 'px'; else btn.style.left = gap + 'px';

    btn.innerHTML = `<span class="mm-fab-icon">${opts.icon || '☰'}</span>`;

    btn.addEventListener('click', e => {
      const r = btn.getBoundingClientRect();
      const size = Math.max(r.width, r.height);
      const rip = document.createElement('span');
      rip.className = 'mm-ripple';
      rip.style.width = rip.style.height = size + 'px';
      rip.style.left = (e.clientX - r.left - size / 2) + 'px';
      rip.style.top  = (e.clientY - r.top  - size / 2) + 'px';
      btn.appendChild(rip);
      setTimeout(() => rip.remove(), 600);

      show({
        items,
        anchor: btn,
        anchorSide: pos.includes('bottom') ? 'top' : 'bottom',
      });
    });

    layer.appendChild(btn);
    return btn;
  }

  /* ══════════════════════════════════════════════════════════
   *  configure() — тема и акцент
   * ══════════════════════════════════════════════════════════ */
  function configure(opts = {}) {
    if (opts.theme) { theme = opts.theme; applyTheme(); }
    if (opts.accent !== undefined) {
      accent = opts.accent;
      applyTheme();
      // Обновляем FAB-кнопки
      if (layer) {
        layer.querySelectorAll('.mm-fab').forEach(b => {
          if (accent) b.style.background = accent;
        });
      }
    }
  }

  /* ══════════════════════════════════════════════════════════
   *  ПУБЛИЧНЫЙ API
   * ══════════════════════════════════════════════════════════ */
  global.MaterialMenu = {
    show,
    attach,
    fab,
    close: closeAll,
    configure,
    ICONS,
  };

})(window);