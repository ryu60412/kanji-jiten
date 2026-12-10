import { refreshBadge, dailyBonus } from './store.js';
import { hydrateIcons } from './icons.js';
import home from './views/home.js';
import dict from './views/dict.js';
import detail from './views/detail.js';
import quiz from './views/quiz.js';
import write from './views/write.js';
import house from './views/house.js';

// ハッシュルーティング（GitHub Pages でも 404 にならない）
const routes = [
  [/^#?\/?$/, home, 'home'],
  [/^#\/dict(?:\/(.+))?$/, dict, 'dict'],
  [/^#\/kanji\/(.+)$/, detail, 'dict'],
  [/^#\/quiz$/, quiz, 'quiz'],
  [/^#\/write(?:\/(.+))?$/, write, 'write'],
  [/^#\/house$/, house, 'house'],
];
let cleanup = null;

async function render() {
  let hash = location.hash || '#/';
  if (hash === '#/stickers') { location.replace('#/house'); return; }   // 旧シール画面 → おうち
  const view = document.getElementById('view');
  if (cleanup) { try { cleanup(); } catch {} cleanup = null; }
  for (const [re, fn, tab] of routes) {
    const m = hash.match(re);
    if (!m) continue;
    document.querySelectorAll('.tabbar a').forEach(a => a.classList.toggle('active', a.dataset.tab === tab));
    view.innerHTML = '<p class="notice">よみこみちゅう…</p>';
    cleanup = await fn(view, ...m.slice(1).map(x => x && decodeURIComponent(x))) || null;
    hydrateIcons(view);
    view.focus({ preventScroll: true });
    window.scrollTo(0, 0); view.scrollTo(0, 0);
    return;
  }
  location.hash = '#/';
}

// コインを もらったら トーストで おしらせ
const toastBox = document.createElement('div');
toastBox.className = 'toast-box'; toastBox.setAttribute('aria-live', 'polite');
document.body.appendChild(toastBox);
addEventListener('coins', e => {
  const t = document.createElement('div');
  t.className = 'toast';
  t.innerHTML = `<span class="coin" aria-hidden="true">★</span><b>+${e.detail.n}</b> ${e.detail.reason || ''}`;
  toastBox.appendChild(t);
  setTimeout(() => t.classList.add('out'), 2600);
  setTimeout(() => t.remove(), 3200);
});

addEventListener('hashchange', render);
hydrateIcons();
refreshBadge();
const hint = document.querySelector('.rotate-hint');
if (hint) {
  if (sessionStorage.getItem('rotateHintClosed')) hint.remove();
  else hint.querySelector('.rotate-close').addEventListener('click', () => { hint.remove(); sessionStorage.setItem('rotateHintClosed', '1'); });
}
render().then(() => setTimeout(dailyBonus, 600));
