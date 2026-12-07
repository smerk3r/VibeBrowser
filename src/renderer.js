const $ = (id) => document.getElementById(id);
const tabsEl = $('tabs');
const viewsEl = $('views');
const address = $('address');
const HOME = 'vibegx://home';
const SEARCH = {
  google: 'https://www.google.com/search?q=',
  yandex: 'https://yandex.com/search/?text=',
  duckduckgo: 'https://duckduckgo.com/?q=',
  bing: 'https://www.bing.com/search?q='
};
let tabs = [];
let activeId = null;
let nextId = 1;
let workspaces = JSON.parse(localStorage.getItem('gx-workspaces') || '["Основное"]');
let currentWorkspace = 0;
let updateUrl = 'https://github.com/smerk3r/VibeBrowser/releases';
let currentUpdate = null;

const read = (key, fallback = []) => {
  try { return JSON.parse(localStorage.getItem(key) || JSON.stringify(fallback)); }
  catch { return fallback; }
};
const write = (key, value) => localStorage.setItem(key, JSON.stringify(value));
function toast(message) {
  const el = $('toast');
  el.textContent = message;
  el.classList.add('show');
  clearTimeout(toast.timer);
  toast.timer = setTimeout(() => el.classList.remove('show'), 2200);
}
function settings() {
  return { language: 'ru', search: 'google', adBlock: true, ...(read('gx-settings', {})) };
}
function normalize(value) {
  const text = String(value || '').trim();
  if (!text) return HOME;
  if (/^https?:\/\//i.test(text)) return text;
  if (/^(localhost|\d{1,3}(\.\d{1,3}){3})(:\d+)?(\/.*)?$/i.test(text) || /^[\w-]+(\.[\w-]+)+(\/.*)?$/.test(text)) return 'https://' + text;
  return (SEARCH[settings().search] || SEARCH.google) + encodeURIComponent(text);
}
function activeTab() { return tabs.find(tab => tab.id === activeId); }
function renderTabs() {
  tabsEl.replaceChildren();
  for (const tab of tabs) {
    const el = document.createElement('div');
    el.className = 'tab' + (tab.id === activeId ? ' active' : '');
    const title = document.createElement('button');
    title.className = 'tab-title';
    title.textContent = tab.title;
    title.title = tab.title;
    title.onclick = () => activate(tab.id);
    const close = document.createElement('button');
    close.className = 'tab-close';
    close.textContent = '×';
    close.title = 'Закрыть вкладку';
    close.onclick = () => closeTab(tab.id);
    const dot = document.createElement('span');
    dot.textContent = tab.private ? '◉' : '●';
    dot.style.color = tab.private ? '#c29aff' : '#f04b60';
    el.append(dot, title, close);
    tabsEl.append(el);
  }
  $('tabCount').textContent = String(tabs.length);
}
function activate(id) {
  activeId = id;
  const tab = activeTab();
  if (!tab) return;
  for (const item of tabs) item.view.classList.toggle('hidden', item.id !== id);
  const onHome = tab.url === HOME;
  $('homeScreen').classList.toggle('hidden', !onHome);
  viewsEl.style.display = onHome ? 'none' : 'block';
  address.value = onHome ? '' : tab.url;
  $('back').disabled = !tab.view.canGoBack();
  $('forward').disabled = !tab.view.canGoForward();
  renderTabs();
}
function openUrl(value) {
  const tab = activeTab();
  if (!tab) return;
  const url = normalize(value);
  tab.url = url;
  if (url === HOME) {
    tab.view.src = 'about:blank';
    tab.title = 'Новая вкладка';
    activate(tab.id);
    return;
  }
  tab.view.src = url;
  activate(tab.id);
}
function newTab(url = HOME, isPrivate = false) {
  const id = nextId++;
  const view = document.createElement('webview');
  view.className = 'hidden';
  view.setAttribute('partition', isPrivate ? 'vibe-private-' + id : 'persist:vibe');
  view.setAttribute('allowpopups', 'false');
  view.setAttribute('webpreferences', 'contextIsolation=yes,sandbox=yes');
  viewsEl.append(view);
  const tab = { id, url, title: isPrivate ? 'Приватная вкладка' : 'Новая вкладка', view, private: isPrivate };
  tabs.push(tab);
  view.addEventListener('page-title-updated', event => {
    tab.title = event.title || 'Страница';
    renderTabs();
  });
  view.addEventListener('did-navigate', event => {
    tab.url = event.url;
    if (activeId === id) address.value = event.url;
    if (!tab.private) saveHistory(tab);
    if (activeId === id) activate(id);
  });
  view.addEventListener('did-navigate-in-page', event => {
    tab.url = event.url;
    if (activeId === id) address.value = event.url;
  });
  view.addEventListener('did-fail-load', event => {
    if (event.errorCode !== -3) toast('Не удалось открыть страницу');
  });
  view.addEventListener('did-stop-loading', () => {
    if (activeId === id) {
      $('back').disabled = !view.canGoBack();
      $('forward').disabled = !view.canGoForward();
    }
  });
  activate(id);
  if (url !== HOME) openUrl(url);
  return tab;
}
function closeTab(id) {
  const index = tabs.findIndex(tab => tab.id === id);
  if (index < 0) return;
  const wasActive = activeId === id;
  tabs[index].view.remove();
  tabs.splice(index, 1);
  if (!tabs.length) newTab();
  else if (wasActive) activate(tabs[Math.max(0, index - 1)].id);
  else renderTabs();
}
function saveHistory(tab) {
  if (!/^https?:/i.test(tab.url)) return;
  const list = read('gx-history').filter(item => item.url !== tab.url);
  list.unshift({ url: tab.url, title: tab.title, time: Date.now() });
  write('gx-history', list.slice(0, 500));
}
function addBookmark() {
  const tab = activeTab();
  if (!tab || tab.private || !/^https?:/i.test(tab.url)) return toast('Сначала открой сайт');
  const list = read('gx-bookmarks');
  if (list.some(item => item.url === tab.url)) return toast('Уже в закладках');
  list.unshift({ url: tab.url, title: tab.title });
  write('gx-bookmarks', list);
  $('bookmark').classList.add('saved');
  $('bookmark').textContent = '★';
  toast('Добавлено в закладки');
}
function setPanelActive(name) {
  document.querySelectorAll('.rail-btn').forEach(button => button.classList.toggle('active', button.dataset.panel === name));
}
function openPanel(name, title, build) {
  $('panelTitle').textContent = title;
  const content = $('panelContent');
  content.replaceChildren();
  build(content);
  $('sidePanel').classList.remove('hidden');
  setPanelActive(name);
}
function makeNote(parent, html) {
  const note = document.createElement('div');
  note.className = 'panel-note';
  note.innerHTML = html;
  parent.append(note);
  return note;
}
function makePanelButton(parent, text, action, primary = false) {
  const button = document.createElement('button');
  button.className = 'panel-button' + (primary ? ' primary' : '');
  button.textContent = text;
  button.onclick = action;
  parent.append(button);
  return button;
}
function renderListPanel(kind) {
  const isBookmarks = kind === 'bookmarks';
  const items = read(isBookmarks ? 'gx-bookmarks' : 'gx-history');
  openPanel(kind, isBookmarks ? 'Закладки' : 'История', parent => {
    if (!items.length) return makeNote(parent, isBookmarks ? 'Здесь появятся страницы, которые ты сохранишь.' : 'История посещений пока пуста.');
    const list = document.createElement('div');
    list.className = 'panel-list';
    items.slice(0, 100).forEach(item => {
      const row = document.createElement('div');
      row.className = 'panel-item';
      const main = document.createElement('div');
      main.className = 'panel-item-main';
      const strong = document.createElement('strong');
      strong.textContent = item.title || item.url;
      const small = document.createElement('small');
      small.textContent = item.url;
      main.append(strong, small);
      const go = document.createElement('button');
      go.textContent = '↗';
      go.title = 'Открыть';
      go.onclick = () => { closePanel(); openUrl(item.url); };
      row.append(main, go);
      if (isBookmarks) {
        const remove = document.createElement('button');
        remove.textContent = '×';
        remove.title = 'Удалить закладку';
        remove.onclick = () => { write('gx-bookmarks', read('gx-bookmarks').filter(x => x.url !== item.url)); renderListPanel('bookmarks'); };
        row.append(remove);
      }
      list.append(row);
    });
    parent.append(list);
    if (!isBookmarks) makePanelButton(parent, 'Очистить историю', () => { write('gx-history', []); renderListPanel('history'); }, true);
  });
}
function renderDownloads(items) {
  openPanel('downloads', 'Загрузки', parent => {
    makePanelButton(parent, 'Открыть папку загрузок', () => window.vibe.openDownloads(), true);
    if (!items.length) return makeNote(parent, 'Здесь появятся файлы, которые ты скачиваешь.');
    const list = document.createElement('div');
    list.className = 'panel-list';
    items.forEach(item => {
      const row = document.createElement('div');
      row.className = 'panel-item';
      const main = document.createElement('div');
      main.className = 'panel-item-main';
      const strong = document.createElement('strong');
      strong.textContent = item.filename;
      const small = document.createElement('small');
      const percent = item.total ? Math.round(item.received / item.total * 100) + '%' : 'Размер неизвестен';
      small.textContent = item.state + ' · ' + percent;
      main.append(strong, small);
      row.append(main);
      list.append(row);
    });
    parent.append(list);
  });
}
function renderSettings() {
  const config = settings();
  openPanel('settings', 'GX Settings', parent => {
    const form = document.createElement('div');
    form.innerHTML = `
      <label class="panel-label" for="settingLanguage">Язык интерфейса</label>
      <select class="panel-select" id="settingLanguage">
        <option value="ru">Русский</option><option value="en">English</option><option value="pl">Polski</option><option value="de">Deutsch</option><option value="es">Español</option>
      </select>
      <label class="panel-label" for="settingSearch">Поисковая система</label>
      <select class="panel-select" id="settingSearch">
        <option value="google">Google</option><option value="yandex">Яндекс</option><option value="duckduckgo">DuckDuckGo</option><option value="bing">Bing</option>
      </select>
      <label class="panel-label" for="settingAdblock">Базовая блокировка рекламы и трекеров</label>
      <select class="panel-select" id="settingAdblock"><option value="true">Включена</option><option value="false">Выключена</option></select>
      <label class="panel-label" for="settingTheme">Оформление</label>
      <select class="panel-select" id="settingTheme"><option value="red">GX Red</option><option value="ember">Ember</option><option value="steel">Steel</option></select>
      <div class="panel-actions"><button class="panel-button primary" id="saveSettings">Сохранить настройки</button></div>`;
    parent.append(form);
    $('settingLanguage').value = config.language;
    $('settingSearch').value = config.search;
    $('settingAdblock').value = String(config.adBlock);
    $('settingTheme').value = config.theme || 'red';
    $('saveSettings').onclick = async () => {
      const next = {
        language: $('settingLanguage').value,
        search: $('settingSearch').value,
        adBlock: $('settingAdblock').value === 'true',
        theme: $('settingTheme').value
      };
      write('gx-settings', next);
      await window.vibe.setAdBlock(next.adBlock);
      applyTheme(next.theme);
      toast('Настройки сохранены');
    };
    makeNote(parent, 'Блокировка использует локальный список известных рекламных и аналитических доменов. Это базовая фильтрация, а не полная защита от всей рекламы.');
  });
}
function applyTheme(theme = 'red') {
  const palettes = {
    red: ['#09090c','#111116','#e51d36','#ff4056'],
    ember: ['#100b09','#19120e','#d65a20','#ff8a45'],
    steel: ['#0b0d12','#151922','#64758e','#9bb9e8']
  };
  const p = palettes[theme] || palettes.red;
  document.documentElement.style.setProperty('--bg', p[0]);
  document.documentElement.style.setProperty('--surface', p[1]);
  document.documentElement.style.setProperty('--red', p[2]);
  document.documentElement.style.setProperty('--red2', p[3]);
  document.documentElement.style.setProperty('--glow', p[2] + '38');
}
function renderStore() {
  openPanel('store', 'GX Store', parent => {
    makeNote(parent, '<strong>GX THEMES</strong><br>Выбирай оформление браузера. Дополнительные расширения появятся в магазине после настройки каталога и проверки безопасности.');
    const grid = document.createElement('div');
    grid.className = 'theme-grid';
    [['GX Red','red'],['Ember','ember'],['Steel','steel']].forEach(([name, theme]) => {
      const card = document.createElement('button');
      card.className = 'theme-card ' + theme + (settings().theme === theme ? ' active' : '');
      card.textContent = name;
      card.onclick = () => {
        const next = settings(); next.theme = theme; write('gx-settings', next); applyTheme(theme); renderStore(); toast(name + ' применена');
      };
      grid.append(card);
    });
    parent.append(grid);
  });
}
function renderAI() {
  openPanel('ai', 'Vibe AI', parent => {
    makeNote(parent, '<strong>AI-ПАНЕЛЬ ГОТОВА К ПОДКЛЮЧЕНИЮ</strong><br>Для настоящих ответов нужен AI-провайдер и безопасный серверный ключ. В этой версии ключи не запрашиваются и не хранятся в браузере.');
    const input = document.createElement('textarea');
    input.className = 'panel-input';
    input.rows = 4;
    input.style.height = 'auto';
    input.style.marginTop = '14px';
    input.placeholder = 'Напиши вопрос для будущего AI-помощника...';
    input.disabled = true;
    parent.append(input);
    makeNote(parent, 'Чат, анализ открытой страницы и ответы AI будут включены после подключения сервера AI.');
  });
}
function renderProfile() {
  const profile = read('gx-profile', { nickname: 'Player', avatar: 'V' });
  openPanel('profile', 'Vibe Profile', parent => {
    makeNote(parent, '<strong>ЛОКАЛЬНЫЙ ПРОФИЛЬ</strong><br>Пока профиль хранится только на этом компьютере. Синхронизация между устройствами требует отдельного сервера аккаунтов.');
    const label = document.createElement('label');
    label.className = 'panel-label';
    label.textContent = 'Никнейм';
    const input = document.createElement('input');
    input.className = 'panel-input';
    input.value = profile.nickname;
    const save = makePanelButton(parent, 'Сохранить профиль', () => {
      const nickname = input.value.trim().slice(0, 24) || 'Player';
      write('gx-profile', { nickname, avatar: nickname[0].toUpperCase() });
      $('profile').textContent = nickname[0].toUpperCase();
      toast('Профиль сохранён локально');
    }, true);
    parent.append(label, input);
  });
}
function renderWorkspaces() {
  const list = $('workspaceList');
  list.replaceChildren();
  workspaces.forEach((name, index) => {
    const button = document.createElement('button');
    button.className = 'workspace-chip';
    button.textContent = (index === currentWorkspace ? '● ' : '') + name;
    button.onclick = () => { currentWorkspace = index; renderWorkspaces(); toast('Пространство: ' + name); };
    list.append(button);
  });
}
function createWorkspace() {
  const name = prompt('Название нового пространства:');
  if (!name || !name.trim()) return;
  workspaces.push(name.trim().slice(0, 24));
  write('gx-workspaces', workspaces);
  currentWorkspace = workspaces.length - 1;
  renderWorkspaces();
}
function closePanel() {
  $('sidePanel').classList.add('hidden');
  document.querySelectorAll('.rail-btn').forEach(button => button.classList.remove('active'));
}
function showPanelByName(name) {
  if (name === 'bookmarks' || name === 'history') return renderListPanel(name);
  if (name === 'downloads') return window.vibe.getDownloads().then(renderDownloads);
  if (name === 'settings') return renderSettings();
  if (name === 'store') return renderStore();
  if (name === 'ai') return renderAI();
  if (name === 'profile') return renderProfile();
  closePanel();
  $('homeScreen').classList.toggle('hidden', activeTab()?.url !== HOME);
}
function updateClock() {
  const now = new Date();
  $('clock').textContent = now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  $('dateLabel').textContent = now.toLocaleDateString([], { day: '2-digit', month: 'short', weekday: 'short' }).toUpperCase();
  const memory = performance.memory ? Math.round(performance.memory.usedJSHeapSize / 1048576) : null;
  $('memoryValue').textContent = memory ? memory + ' MB' : 'GX';
  $('memoryBar').style.width = memory ? Math.min(100, memory / 8) + '%' : '8%';
}
function finishOnboarding() {
  const next = {
    language: $('firstLanguage').value,
    search: $('firstSearch').value,
    adBlock: true,
    theme: 'red'
  };
  write('gx-settings', next);
  localStorage.setItem('gx-onboarded', '1');
  window.vibe.setAdBlock(true);
  $('onboarding').classList.add('hidden');
  newTab();
}
$('newTab').onclick = () => newTab();
$('addressForm').onsubmit = event => { event.preventDefault(); closePanel(); openUrl(address.value); };
$('searchForm').onsubmit = event => { event.preventDefault(); closePanel(); openUrl($('searchInput').value); };
$('back').onclick = () => activeTab()?.view.goBack();
$('forward').onclick = () => activeTab()?.view.goForward();
$('reload').onclick = () => activeTab()?.view.reload();
$('home').onclick = () => { closePanel(); openUrl(HOME); };
$('bookmark').onclick = addBookmark;
$('private').onclick = () => { newTab(HOME, true); toast('Приватная вкладка: история не сохраняется'); };
$('downloads').onclick = () => showPanelByName('downloads');
$('devtools').onclick = () => activeTab()?.view.openDevTools();
$('menu').onclick = () => {
  const choice = prompt('VibeBrowser GX\n1 — Настройки\n2 — Закладки\n3 — История\n4 — GX Store\n5 — О браузере');
  if (choice === '1') renderSettings();
  if (choice === '2') renderListPanel('bookmarks');
  if (choice === '3') renderListPanel('history');
  if (choice === '4') renderStore();
  if (choice === '5') {
    openPanel('about', 'О VibeBrowser GX', parent => {
      makeNote(parent, '<strong>VibeBrowser GX ' + '2.0.0</strong><br>Красно-чёрный браузер на Chromium / Electron. Автор проекта: smerk3r.');
      makePanelButton(parent, 'Открыть GitHub', () => window.vibe.openExternal('https://github.com/smerk3r/VibeBrowser'));
    });
  }
};
$('closePanel').onclick = closePanel;
$('newWorkspace').onclick = createWorkspace;
$('performanceInfo').onclick = () => toast('Мониторинг показывает память интерфейса GX, не всю память Windows');
$('addShortcut').onclick = () => {
  const url = prompt('Адрес сайта для быстрого доступа:');
  if (!url) return;
  const normalized = normalize(url);
  if (!/^https?:/i.test(normalized)) return;
  const button = document.createElement('button');
  const icon = document.createElement('span');
  icon.className = 'site-icon add';
  icon.textContent = '↗';
  const label = document.createElement('small');
  label.textContent = new URL(normalized).hostname.replace(/^www\./, '');
  button.append(icon, label);
  button.onclick = () => openUrl(normalized);
  $('speedDial').insertBefore(button, $('addShortcut'));
};
$('finishOnboarding').onclick = finishOnboarding;
document.querySelectorAll('[data-panel]').forEach(button => button.addEventListener('click', () => showPanelByName(button.dataset.panel)));
document.querySelectorAll('[data-url]').forEach(button => button.addEventListener('click', () => { closePanel(); openUrl(button.dataset.url); }));
window.addEventListener('keydown', event => {
  if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'l') { event.preventDefault(); address.focus(); address.select(); }
  if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 't') { event.preventDefault(); newTab(); }
  if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'w') { event.preventDefault(); closeTab(activeId); }
  if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'h') { event.preventDefault(); renderListPanel('history'); }
  if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'd') { event.preventDefault(); addBookmark(); }
});
window.vibe.onDownloadsUpdated(items => {
  if (!$('sidePanel').classList.contains('hidden') && $('panelTitle').textContent === 'Загрузки') renderDownloads(items);
});
window.vibe.onUpdateAvailable(update => {
  currentUpdate = update;
  updateUrl = update.url;
  $('updateBanner').classList.remove('hidden');
  $('updateBanner').querySelector('span').textContent = 'Доступна версия ' + update.version + '.';
});
$('openUpdate').onclick = () => window.vibe.openExternal(updateUrl);
$('dismissUpdate').onclick = () => $('updateBanner').classList.add('hidden');

(async function boot() {
  const config = settings();
  applyTheme(config.theme || 'red');
  await window.vibe.setAdBlock(config.adBlock);
  const profile = read('gx-profile', { nickname: 'Player' });
  document.querySelector('.profile-dot').textContent = (profile.nickname || 'V')[0].toUpperCase();
  renderWorkspaces();
  updateClock();
  setInterval(updateClock, 1000);
  setTimeout(() => {
    $('splash').classList.add('hidden');
    if (!localStorage.getItem('gx-onboarded')) $('onboarding').classList.remove('hidden');
    else newTab();
  }, 1650);
  if (localStorage.getItem('gx-onboarded')) $('onboarding').classList.add('hidden');
})();
const originalFinish = finishOnboarding;
finishOnboarding = function () {
  originalFinish();
  localStorage.setItem('gx-onboarded', '1');
};
