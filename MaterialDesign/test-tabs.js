/*!
 * Тестовый скрипт с MaterialMenu v1.1.0 (MaterialDesign.js)
 * FAB → меню-навигация → панели с вкладками (Главная / Настройки / О программе)
 *
 * Установка: вставить в консоль (F12 / Eruda) или подключить как userscript.
 * Зависимость: MaterialMenu (загружается автоматически по URL).
 */
(function () {
  'use strict';

  // ======== КОНФИГ ========
  const MENU_URL = 'https://raw.githubusercontent.com/alex009games-cyber/TelegramScriptMenu/refs/heads/main/MaterialDesign/MaterialDesign.js';
  const SECRET_KEY = '1234';
  const STORAGE_KEY = 'tm-authed-v1';

  // ======== ЗАГРУЗКА MaterialMenu ========
  function loadMenu(cb) {
    if (window.MaterialMenu) { cb(); return; }
    const s = document.createElement('script');
    s.src = MENU_URL + '?t=' + Date.now();
    s.onload = cb;
    s.onerror = () => console.error('[Test] Не удалось загрузить MaterialMenu.');
    document.head.appendChild(s);
  }

  // ======== ХРАНЕНИЕ ========
  const isAuthed = () => { try { return localStorage.getItem(STORAGE_KEY) === '1'; } catch (e) { return false; } };
  const setAuthed = () => { try { localStorage.setItem(STORAGE_KEY, '1'); } catch (e) {} };
  const clearAuthed = () => { try { localStorage.removeItem(STORAGE_KEY); } catch (e) {} };

  // ======== СТИЛИ (Material 3) ========
  const CSS = `
    .tm-overlay {
      position: fixed; inset: 0;
      background: rgba(0,0,0,.32);
      display: flex; align-items: center; justify-content: center;
      z-index: 2147483647;
      opacity: 0; pointer-events: none;
      transition: opacity .2s;
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Arial, sans-serif;
    }
    .tm-overlay.open { opacity: 1; pointer-events: auto; }

    .tm-dialog, .tm-panel {
      background: #ECE6F0; color: #1D1B20;
      border-radius: 28px; padding: 24px;
      min-width: 280px; max-width: 420px;
      box-shadow: 0 8px 28px rgba(0,0,0,.32), 0 2px 8px rgba(0,0,0,.15);
      transform: scale(.9);
      transition: transform .2s cubic-bezier(.2,0,0,1);
    }
    .tm-overlay.open .tm-dialog,
    .tm-overlay.open .tm-panel { transform: scale(1); }

    .tm-title { font-size: 20px; font-weight: 500; margin-bottom: 16px; }

    .tm-input {
      width: 100%; padding: 12px 16px;
      border: 1.5px solid rgba(29,27,32,.2);
      border-radius: 12px; background: transparent;
      font-size: 16px; outline: none; color: inherit;
    }
    .tm-input:focus { border-color: #6750A4; }

    .tm-actions { display: flex; justify-content: flex-end; gap: 8px; margin-top: 20px; }

    .tm-btn {
      border: 0; border-radius: 999px; padding: 10px 24px;
      font-size: 14px; font-weight: 500; cursor: pointer;
      background: transparent; color: #6750A4;
      transition: background .15s;
    }
    .tm-btn:hover { background: rgba(103,80,164,.08); }
    .tm-btn.primary { background: #6750A4; color: #fff; }
    .tm-btn.primary:hover { background: #5a4490; }
    .tm-btn.danger { color: #B3261E; }
    .tm-btn.danger:hover { background: rgba(179,38,30,.08); }

    .tm-panel-header {
      display: flex; align-items: center; justify-content: space-between;
      margin-bottom: 16px;
    }
    .tm-panel-title { font-size: 18px; font-weight: 500; }
    .tm-close {
      width: 32px; height: 32px; border: 0; border-radius: 50%;
      background: transparent; cursor: pointer;
      font-size: 20px; line-height: 1; color: inherit; opacity: .6;
    }
    .tm-close:hover { background: rgba(29,27,32,.08); }

    /* Переключатель */
    .tm-switch-row { display: flex; align-items: center; justify-content: space-between; padding: 12px 0; }
    .tm-switch-label { font-size: 15px; }
    .tm-switch {
      position: relative; width: 52px; height: 32px;
      border-radius: 16px; background: rgba(29,27,32,.2);
      cursor: pointer; transition: background .2s;
      border: 2px solid transparent; flex-shrink: 0;
    }
    .tm-switch::after {
      content: ''; position: absolute; top: 4px; left: 4px;
      width: 24px; height: 24px; border-radius: 50%;
      background: #fff; box-shadow: 0 1px 3px rgba(0,0,0,.3);
      transition: transform .2s cubic-bezier(.2,0,0,1);
    }
    .tm-switch.on { background: #6750A4; border-color: #6750A4; }
    .tm-switch.on::after { transform: translateX(20px); }

    /* Ползунок */
    .tm-slider-row { padding: 12px 0; }
    .tm-slider-header { display: flex; justify-content: space-between; margin-bottom: 8px; font-size: 15px; }
    .tm-slider-value { color: #6750A4; font-weight: 500; }
    .tm-slider {
      -webkit-appearance: none; appearance: none;
      width: 100%; height: 4px; border-radius: 2px;
      background: linear-gradient(to right, #6750A4 var(--p, 0%), rgba(29,27,32,.2) var(--p, 0%));
      outline: none; cursor: pointer;
    }
    .tm-slider::-webkit-slider-thumb {
      -webkit-appearance: none; width: 20px; height: 20px;
      border-radius: 50%; background: #6750A4;
      box-shadow: 0 1px 3px rgba(0,0,0,.3); cursor: pointer;
    }
    .tm-slider::-moz-range-thumb {
      width: 20px; height: 20px; border-radius: 50%;
      background: #6750A4; border: 0; cursor: pointer;
    }

    .tm-footer {
      display: flex; justify-content: space-between; align-items: center;
      margin-top: 20px; padding-top: 16px;
      border-top: 1px solid rgba(29,27,32,.1);
      font-size: 12px; opacity: .8;
    }
    .tm-footer-status { color: #6750A4; font-weight: 500; }

    @media (prefers-color-scheme: dark) {
      .tm-dialog, .tm-panel { background: #2B2930; color: #E6E0E9; }
      .tm-input { border-color: rgba(230,224,233,.2); }
      .tm-switch { background: rgba(230,224,233,.2); }
      .tm-switch::after { background: #E6E0E9; }
      .tm-close:hover { background: rgba(230,224,233,.08); }
      .tm-slider { background: linear-gradient(to right, #D0BCFF var(--p, 0%), rgba(230,224,233,.2) var(--p, 0%)); }
      .tm-slider::-webkit-slider-thumb { background: #D0BCFF; }
      .tm-footer { border-top-color: rgba(230,224,233,.1); }
      .tm-footer-status { color: #D0BCFF; }
    }
  `;

  function injectStyles() {
    if (document.getElementById('tm-styles')) return;
    const style = document.createElement('style');
    style.id = 'tm-styles';
    style.textContent = CSS;
    document.head.appendChild(style);
  }

  function createEl(tag, cls, text) {
    const el = document.createElement(tag);
    if (cls) el.className = cls;
    if (text != null) el.textContent = text;
    return el;
  }

  // ======== ГЛАВНАЯ ЛОГИКА ========
  function init() {
    injectStyles();

    // ---- FAB ----
    const fab = document.createElement('button');
    fab.setAttribute('aria-label', 'Открыть меню');
    Object.assign(fab.style, {
      position: 'fixed', bottom: '24px', right: '24px',
      width: '56px', height: '56px', borderRadius: '16px',
      border: '0', background: '#6750A4', color: '#fff',
      fontSize: '24px', cursor: 'pointer',
      boxShadow: '0 1px 3px rgba(0,0,0,.3), 0 4px 8px 3px rgba(0,0,0,.15), 0 6px 12px rgba(103,80,164,.25)',
      zIndex: '2147483646',
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      transition: 'box-shadow .2s, transform .2s',
    });
    fab.textContent = '☰';
    fab.addEventListener('mouseenter', () => {
      fab.style.boxShadow = '0 1px 3px rgba(0,0,0,.3), 0 6px 12px 4px rgba(0,0,0,.18), 0 8px 16px rgba(103,80,164,.32)';
    });
    fab.addEventListener('mouseleave', () => {
      fab.style.boxShadow = '0 1px 3px rgba(0,0,0,.3), 0 4px 8px 3px rgba(0,0,0,.15), 0 6px 12px rgba(103,80,164,.25)';
    });

    fab.addEventListener('click', () => {
      if (!isAuthed()) { showKeyDialog(); return; }
      showNavigationMenu();
    });
    document.body.appendChild(fab);

    // ---- Диалог ввода ключа ----
    function showKeyDialog() {
      const overlay = createEl('div', 'tm-overlay');
      const dialog = createEl('div', 'tm-dialog');
      const title = createEl('div', 'tm-title', 'Введите ключ');
      const input = createEl('input', 'tm-input');
      input.type = 'password'; input.placeholder = 'Ключ доступа'; input.autocomplete = 'off';
      const actions = createEl('div', 'tm-actions');
      const cancelBtn = createEl('button', 'tm-btn', 'Отмена');
      const okBtn = createEl('button', 'tm-btn primary', 'Войти');
      actions.append(cancelBtn, okBtn);
      dialog.append(title, input, actions);
      overlay.appendChild(dialog);
      document.body.appendChild(overlay);
      requestAnimationFrame(() => overlay.classList.add('open'));
      input.focus();

      const close = () => { overlay.classList.remove('open'); setTimeout(() => overlay.remove(), 220); };
      const tryLogin = () => {
        if (input.value.trim() === SECRET_KEY) {
          setAuthed(); close(); setTimeout(showNavigationMenu, 250);
        } else {
          input.style.borderColor = '#B3261E'; input.placeholder = 'Неверный ключ';
          input.value = ''; input.focus();
          setTimeout(() => { input.style.borderColor = ''; input.placeholder = 'Ключ доступа'; }, 1500);
        }
      };
      okBtn.addEventListener('click', tryLogin);
      input.addEventListener('keydown', (e) => { if (e.key === 'Enter') tryLogin(); if (e.key === 'Escape') close(); });
      cancelBtn.addEventListener('click', close);
      overlay.addEventListener('click', (e) => { if (e.target === overlay) close(); });
    }

    // ---- Меню-навигация (использует MaterialMenu.fab) ----
    function showNavigationMenu() {
      // Создаём FAB через MaterialMenu — он сам откроет меню
      if (document.getElementById('mm-nav-fab')) {
        // Уже создан — просто эмулируем клик
        document.getElementById('mm-nav-fab').click();
        return;
      }

      const items = [
        { label: 'Главная', icon: '🏠', onClick: () => showTab('home') },
        { label: 'Настройки', icon: 'settings', onClick: () => showTab('settings') },
        { label: 'О программе', icon: 'info', onClick: () => showTab('about') },
        { divider: true },
        { label: 'Выйти', icon: 'close', danger: true, onClick: () => { clearAuthed(); } },
      ];

      const fabMenu = MaterialMenu.fab(items, {
        icon: '☰',
        position: 'bottom-right',
        offset: 24,
        label: 'Навигация',
      });
      fabMenu.id = 'mm-nav-fab';
      // Скрываем старый FAB, чтобы не было двух
      fab.style.display = 'none';
    }

    // ---- Панели вкладок ----
    function showTab(tabId) {
      // Закрываем предыдущую панель, если есть
      const prev = document.querySelector('.tm-overlay[data-tab]');
      if (prev) prev.remove();

      const overlay = createEl('div', 'tm-overlay');
      overlay.dataset.tab = tabId;
      const panel = createEl('div', 'tm-panel');

      // Заголовок
      const header = createEl('div', 'tm-panel-header');
      const title = createEl('div', 'tm-panel-title',
        tabId === 'home' ? 'Главная' :
        tabId === 'settings' ? 'Настройки' : 'О программе'
      );
      const closeBtn = createEl('button', 'tm-close', '✕');
      header.append(title, closeBtn);
      panel.appendChild(header);

      // Контент в зависимости от вкладки
      if (tabId === 'home') {
        const p = createEl('p', null, 'Добро пожаловать! Это тестовая панель.');
        p.style.margin = '0 0 16px'; p.style.opacity = '.8';
        panel.appendChild(p);

        const stat = createEl('div', 'tm-footer');
        const status = createEl('span', 'tm-footer-status', '● Активно');
        stat.appendChild(status);
        panel.appendChild(stat);

      } else if (tabId === 'settings') {
        // Переключатель
        const switchRow = createEl('div', 'tm-switch-row');
        const switchLabel = createEl('span', 'tm-switch-label', 'Автоматизация');
        const switchEl = createEl('div', 'tm-switch');
        switchEl.setAttribute('role', 'switch');
        switchEl.tabIndex = 0;
        let switchState = false;
        const toggle = () => {
          switchState = !switchState;
          switchEl.classList.toggle('on', switchState);
          switchEl.setAttribute('aria-checked', String(switchState));
        };
        switchEl.addEventListener('click', toggle);
        switchEl.addEventListener('keydown', (e) => { if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); toggle(); } });
        switchRow.append(switchLabel, switchEl);
        panel.appendChild(switchRow);

        // Ползунок
        const sliderRow = createEl('div', 'tm-slider-row');
        const sliderHeader = createEl('div', 'tm-slider-header');
        const sliderLabel = createEl('span', null, 'Скорость');
        const sliderValue = createEl('span', 'tm-slider-value', '50');
        sliderHeader.append(sliderLabel, sliderValue);
        const slider = createEl('input', 'tm-slider');
        slider.type = 'range'; slider.min = '0'; slider.max = '100'; slider.value = '50';
        slider.setAttribute('aria-label', 'Скорость');
        const updateSlider = () => {
          const val = Number(slider.value);
          sliderValue.textContent = val;
          slider.style.setProperty('--p', val + '%');
        };
        slider.addEventListener('input', updateSlider);
        updateSlider();
        sliderRow.append(sliderHeader, slider);
        panel.appendChild(sliderRow);

      } else if (tabId === 'about') {
        const p = createEl('p', null, 'MaterialMenu v1.1.0 — оптимизированная версия.');
        p.style.margin = '0 0 8px'; p.style.opacity = '.8';
        panel.appendChild(p);
        const p2 = createEl('p', null, 'Zero deps, Shadow DOM, Material 3.');
        p2.style.margin = '0'; p2.style.opacity = '.6'; p2.style.fontSize = '13px';
        panel.appendChild(p2);
      }

      overlay.appendChild(panel);
      document.body.appendChild(overlay);
      requestAnimationFrame(() => overlay.classList.add('open'));

      const close = () => { overlay.classList.remove('open'); setTimeout(() => overlay.remove(), 220); };
      closeBtn.addEventListener('click', close);
      overlay.addEventListener('click', (e) => { if (e.target === overlay) close(); });
      const escHandler = (e) => { if (e.key === 'Escape') { close(); document.removeEventListener('keydown', escHandler); } };
      document.addEventListener('keydown', escHandler);
    }
  }

  // ======== СТАРТ ========
  loadMenu(init);
})();
