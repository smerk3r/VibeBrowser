const $ = (id) => document.getElementById(id);
const tabs = [];
let activeId = null;
let nextId = 1;
const STORAGE_KEY = 'vibebrowser.settings.v1';

async function checkForUpdates(showUpToDate = false) {
  const bar = document.getElementById('updateNotice');
  const label = document.getElementById('updateNoticeText');
  if (!bar || !label || !window.vibe?.checkUpdates) return;
  bar.hidden = false;
  label.textContent = 'Проверяем обновления…';
  try {
    const result = await window.vibe.checkUpdates();
    if (result.updateAvailable) {
      label.textContent = 'Доступно обновление VibeBrowser GX ' + result.latestVersion;
      bar.hidden = false;
      bar.classList.add('update-available');
      const action = document.getElementById('updateNoticeAction');
      action.textContent = 'Скачать обновление';
      action.onclick = () => window.vibe.openExternal(result.url);
    } else if (result.ok) {
      bar.hidden = !showUpToDate;
      bar.classList.remove('update-available');
      label.textContent = 'У вас последняя версия VibeBrowser GX (' + result.currentVersion + ')';
      document.getElementById('updateNoticeAction').textContent = 'Проверить снова';
    } else {
      bar.hidden = !showUpToDate;
      label.textContent = 'Не удалось проверить обновления. Проверьте подключение к интернету.';
    }
  } catch {
    bar.hidden = !showUpToDate;
    label.textContent = 'Не удалось проверить обновления.';
  }
}


function loadSettings(){try{return JSON.parse(localStorage.getItem(STORAGE_KEY))||{bookmarks:[],theme:'dark',profile:'Гость'}}catch{return {bookmarks:[],theme:'dark',profile:'Гость'}}}
let settings = loadSettings();
document.body.classList.toggle('light', settings.theme === 'light');
function persist(){localStorage.setItem(STORAGE_KEY,JSON.stringify(settings));}
function normalizeUrl(value){
  const v=value.trim(); if(!v)return null;
  if(/^https?:\/\//i.test(v))return v;
  if(/^[\w.-]+\.[a-z]{2,}([/:?#].*)?$/i.test(v))return 'https://'+v;
  return 'https://www.google.com/search?q='+encodeURIComponent(v);
}
function faviconUrl(url){
  try { const host = new URL(url).hostname; return 'https://icons.duckduckgo.com/ip3/'+encodeURIComponent(host)+'.ico'; }
  catch { return ''; }
}
function homeMarkup(){return `
  <section class="home-page">
    <div class="home-clock" id="clock"></div>
    <h1 class="home-title">Vibe<span>Browser GX</span></h1>
    <p class="home-sub">Твой интернет. Твой ритм.</p>
    <form class="search-box" id="homeSearch"><input id="homeQuery" placeholder="Искать в интернете или ввести адрес..." autocomplete="off"><button>Найти</button></form>
    <div class="quick-links">
      <a class="quick-link" href="https://www.youtube.com" aria-label="YouTube"><span class="quick-icon"><img src="https://cdn.simpleicons.org/youtube/FF0033" alt="YouTube"></span><span>YouTube</span></a>
      <a class="quick-link" href="https://www.google.com" aria-label="Google"><span class="quick-icon"><img src="https://cdn.simpleicons.org/google/4285F4" alt="Google"></span><span>Google</span></a>
      <a class="quick-link" href="https://github.com" aria-label="GitHub"><span class="quick-icon"><img src="https://cdn.simpleicons.org/github/FFFFFF" alt="GitHub"></span><span>GitHub</span></a>
      <a class="quick-link" href="https://discord.com" aria-label="Discord"><span class="quick-icon"><img src="https://cdn.simpleicons.org/discord/5865F2" alt="Discord"></span><span>Discord</span></a>
      <a class="quick-link" href="https://www.twitch.tv" aria-label="Twitch"><span class="quick-icon"><img src="https://cdn.simpleicons.org/twitch/9146FF" alt="Twitch"></span><span>Twitch</span></a>
      <a class="quick-link" href="https://telegram.org" aria-label="Telegram"><span class="quick-icon"><img src="https://cdn.simpleicons.org/telegram/26A5E4" alt="Telegram"></span><span>Telegram</span></a>
    </div>
    <div class="home-bottom">VIBE BROWSER GX · GLASS INTERFACE</div>
  </section>`;}
function updateClock(){const el=document.getElementById('clock');if(el)el.textContent=new Intl.DateTimeFormat(undefined,{weekday:'long',day:'numeric',month:'long',hour:'2-digit',minute:'2-digit'}).format(new Date()).toUpperCase();}
function createTab(url=null){
  const id=nextId++; const tab={id,url,title:url?new URL(url).hostname:'Новая вкладка',view:null,home:!url,icon:null};
  tabs.push(tab); renderTabs(); activateTab(id); if(url)navigate(tab,url); else showHome(tab);
}
function renderTabs(){
  $('tabs').innerHTML='';
  for(const tab of tabs){const el=document.createElement('div');el.className='tab'+(tab.id===activeId?' active':'');
    if(tab.url){const icon=document.createElement('img');icon.className='tab-favicon';icon.alt='';icon.src=tab.icon||faviconUrl(tab.url);icon.onerror=()=>{icon.hidden=true};el.append(icon);}
    const title=document.createElement('span');title.className='tab-title';title.textContent=tab.title;
    const close=document.createElement('button');close.className='tab-close';close.textContent='×';close.title='Закрыть вкладку';
    close.addEventListener('click',e=>{e.stopPropagation();closeTab(tab.id)});
    el.append(title,close);el.addEventListener('click',()=>activateTab(tab.id));$('tabs').append(el);
  }
}
function activateTab(id){activeId=id;const tab=tabs.find(t=>t.id===id);if(!tab)return;
  for(const t of tabs)if(t.view)t.view.style.display=t.id===id?'block':'none';
  $('address').value=tab.url||'';renderTabs();$('statusText').textContent=tab.url?'Открыта страница':'Готово';
}
function showHome(tab){
  if(tab.view)tab.view.remove();tab.view=document.createElement('div');tab.view.className='browser-view home-view';tab.view.style.background='transparent';tab.view.innerHTML=homeMarkup();$('viewHost').append(tab.view);
  tab.home=true;tab.url=null;tab.title='Новая вкладка';tab.icon=null;updateClock();
  tab.view.querySelector('#homeSearch').addEventListener('submit',e=>{e.preventDefault();const url=normalizeUrl(tab.view.querySelector('#homeQuery').value);if(url)navigate(tab,url)});
  tab.view.querySelectorAll('.quick-link').forEach(a=>a.addEventListener('click',e=>{e.preventDefault();navigate(tab,a.href)}));
  renderTabs();
}
function navigate(tab,url){
  const safe=normalizeUrl(url);if(!safe)return;
  if(tab.view)tab.view.remove();tab.url=safe;tab.title=new URL(safe).hostname;tab.icon=faviconUrl(safe);tab.home=false;
  const view=document.createElement('webview');view.className='browser-view';view.setAttribute('src',safe);view.setAttribute('partition','persist:vibe');view.setAttribute('allowpopups','false');
  view.addEventListener('page-title-updated',e=>{tab.title=e.title||tab.title;renderTabs()});
  view.addEventListener('did-navigate',e=>{tab.url=e.url;tab.icon=faviconUrl(e.url);if(tab.id===activeId)$('address').value=e.url;renderTabs()});
  view.addEventListener('did-navigate-in-page',e=>{tab.url=e.url;if(tab.id===activeId)$('address').value=e.url});
  view.addEventListener('did-fail-load',e=>{if(e.errorCode!==-3){$('statusText').textContent='Ошибка загрузки: '+e.errorDescription+' · проверьте сеть или прокси';}});
  tab.view=view;$('viewHost').append(view);activateTab(tab.id);$('address').value=safe;$('statusText').textContent='Загрузка…';
  view.addEventListener('did-finish-load',async()=>{
    $('statusText').textContent='Готово';
    try {
      const bodyText=await view.executeJavaScript('document.body ? document.body.innerText.slice(0,12000) : ""');
      if(/unusual traffic|подозрительный трафик|detected unusual traffic/i.test(bodyText)){
        $('statusText').textContent='Google запросил проверку сети · возможен VPN/прокси или общий IP';
      }
    } catch {}
  });
}
function closeTab(id){const index=tabs.findIndex(t=>t.id===id);if(index<0)return;const [tab]=tabs.splice(index,1);if(tab.view)tab.view.remove();if(!tabs.length){createTab();return}if(activeId===id)activateTab(tabs[Math.max(0,index-1)].id);else renderTabs();}
$('newTab').addEventListener('click',()=>createTab());
$('addressForm').addEventListener('submit',e=>{e.preventDefault();const tab=tabs.find(t=>t.id===activeId);const url=normalizeUrl($('address').value);if(url)navigate(tab,url)});
$('back').addEventListener('click',()=>{const t=tabs.find(x=>x.id===activeId);if(t?.view?.canGoBack())t.view.goBack()});
$('forward').addEventListener('click',()=>{const t=tabs.find(x=>x.id===activeId);if(t?.view?.canGoForward())t.view.goForward()});
$('reload').addEventListener('click',()=>{const t=tabs.find(x=>x.id===activeId);if(t?.view&&!t.home)t.view.reload();else showHome(t)});
$('home').addEventListener('click',()=>{const t=tabs.find(x=>x.id===activeId);showHome(t);activateTab(t.id)});
$('bookmark').addEventListener('click',()=>{const t=tabs.find(x=>x.id===activeId);if(!t?.url)return;settings.bookmarks.push({url:t.url,title:t.title});persist();$('statusText').textContent='Добавлено в закладки'});
$('themeBtn').addEventListener('click',()=>{settings.theme=settings.theme==='light'?'dark':'light';document.body.classList.toggle('light',settings.theme==='light');persist()});
$('profileBtn').addEventListener('click',()=>{const name=prompt('Имя профиля:',settings.profile||'Гость');if(name&&name.trim()){settings.profile=name.trim().slice(0,32);$('profileBtn').textContent=settings.profile[0].toUpperCase();persist()}});
createTab();
setInterval(updateClock,30000);
checkForUpdates(false);
document.getElementById('updateNoticeAction')?.addEventListener('click', () => checkForUpdates(true));
