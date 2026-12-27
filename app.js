'use strict';
{
const $ = id => document.getElementById(id), all = q => document.querySelectorAll(q);
const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
const el = (tag, props = {}, ...kids) => { const e = Object.assign(document.createElement(tag), props); e.append(...kids); return e; };
const mod = (a, n) => (a % n + n) % n, save = (k, v) => { try { localStorage.setItem(k, v); } catch (e) {} }, read = k => { try { return localStorage.getItem(k); } catch (e) { return null; } };
let L = 'ru'; const t = k => TEXT[L][k];
const img = (id, kind) => el('img', { src: `img/${id}-${kind}`, alt: '', className: 'tint', draggable: false });

/* ---------- ярлычки ---------- */
const icons = GAMES.map((g, i) => {
  const e = el(g.link ? 'a' : 'button', { className: 'ico' }, el('span', {}, img(g.id, 'icon.png')), el('b'));
  if (g.link) Object.assign(e, { href: g.link, target: '_blank', rel: 'noopener' });
  else { const s = el('em'); s.dataset.t = 'soon'; e.append(s); e.addEventListener('click', () => showCover(i)); }
  if (g.fresh) { const s = el('em'); s.dataset.t = 'fresh'; e.append(s); }
  $('icons').append(e); return e;
});
// туман дышит: время от времени одна игра сама показывает свои цвета
let last = -1;
if (!calm) setInterval(() => { if (document.hidden) return; icons[last]?.classList.remove('lit'); let n; do n = Math.floor(Math.random() * icons.length); while (n === last); last = n; icons[n].classList.add('lit'); }, 1900);

/* ---------- туман вкл/выкл ---------- */
let mist = MIST;
function setMist(v) { mist = v; document.documentElement.classList.toggle('mist', v); $('mist').textContent = t(v ? 'mistOn' : 'mistOff'); $('mist').setAttribute('aria-pressed', v); }
$('mist').addEventListener('click', () => setMist(!mist));

/* ---------- обложки ---------- */
let cur = 0;
const covers = GAMES.map((g, i) => { const b = el('button', {}, img(g.id, 'sq.jpg')); b.addEventListener('click', () => { if (moved) return; if (i !== cur) pick(i); else if (g.link) $('play').click(); }); $('flow').append(b); return b; });
function pick(i) {
  cur = mod(i, GAMES.length); const g = GAMES[cur], n = GAMES.length;
  covers.forEach((b, k) => {
    let d = mod(k - cur, n); if (d > n / 2) d -= n; const a = Math.abs(d), s = Math.sign(d);
    b.style.transform = d ? `translateX(${s * (22 + a * 34)}%) translateZ(${-60 - a * 12}px) rotateY(${-s * 52}deg)` : 'none';
    b.style.zIndex = 20 - a; b.style.opacity = a > 4 ? 0 : 1; b.style.visibility = a > 4 ? 'hidden' : ''; b.classList.toggle('mid', !d); b.setAttribute('aria-label', GAMES[k][L][0]); b.tabIndex = a > 4 ? -1 : 0;
  });
  $('name').textContent = g[L][0]; $('about').textContent = g[L][1];
  const p = $('play'); p.textContent = g.link ? t('play') : t('soon'); p.classList.toggle('no', !g.link); if (g.link) p.href = g.link; else p.removeAttribute('href');
}
function showCover(i) { pick(i); $('covers').scrollIntoView({ block: 'center' }); }
$('prev').addEventListener('click', () => pick(cur - 1)); $('next').addEventListener('click', () => pick(cur + 1));
$('covers').addEventListener('keydown', e => { if (e.key === 'ArrowLeft') pick(cur - 1); if (e.key === 'ArrowRight') pick(cur + 1); });
let moved = false; // перелистывание пальцем или мышкой
$('flow').addEventListener('pointerdown', e => {
  moved = false; let x = e.clientX;
  const mv = q => { if (Math.abs(q.clientX - x) > 46) { pick(cur + (q.clientX < x ? 1 : -1)); x = q.clientX; moved = true; } };
  const up = () => { removeEventListener('pointermove', mv); removeEventListener('pointerup', up); removeEventListener('pointercancel', up); setTimeout(() => { moved = false; }); };
  addEventListener('pointermove', mv); addEventListener('pointerup', up); addEventListener('pointercancel', up);
});

/* ---------- случайная игра ---------- */
const ready = GAMES.map((g, i) => i).filter(i => GAMES[i].link), any = () => ready[Math.floor(Math.random() * ready.length)];
const reels = [...$('reels').children].map(e => e.firstElementChild), CELL = 83, at = k => `translateY(${17 - CELL * k}px)`, face = i => img(GAMES[i].id, '0.jpg');
let won = -1, lock = false;
reels.forEach((r, k) => { r.append(face(ready[k]), face(ready[k + 2]), face(ready[k + 4])); r.style.transform = at(1); });
const snd = (f, v) => { const s = new Audio(`audio/${f}.mp3`); s.volume = v; s.play().catch(() => {}); };
function slotText() {
  $('spin').textContent = t(lock ? 'spinning' : won >= 0 ? 'again' : 'spin');
  $('won').replaceChildren(won >= 0 ? el('a', { href: GAMES[won].link, target: '_blank', rel: 'noopener', textContent: t('got') + GAMES[won][L][0] }) : t('spinHint'));
}
function lucky() {
  if (lock) return; const old = won; let n; do n = any(); while (n === old && ready.length > 1);
  lock = true; won = -1; $('spin').disabled = true; $('reels').classList.remove('hit'); slotText(); let left = 3;
  reels.forEach((r, k) => {
    const len = 14 + k * 8, keep = [...r.children]; r.append(...Array.from({ length: len }, (_, i) => face(i === len - 2 ? n : any())));
    const end = keep.length + len - 2, done = () => { r.replaceChildren(...[...r.children].slice(-3)); r.style.transform = at(1); snd('coin', .4); if (--left) return; lock = false; won = n; $('spin').disabled = false; $('reels').classList.add('hit'); slotText(); snd('win', .5); pick(n); };
    if (calm) return done();
    const a = r.animate([{ transform: at(1) }, { transform: at(end) }], { duration: 1000 + k * 550, easing: 'cubic-bezier(.2,.6,.25,1.03)', fill: 'forwards' }); a.onfinish = () => { done(); a.cancel(); };
  });
}
$('spin').addEventListener('click', lucky);

/* ---------- ссылки по странице ---------- */
if (GAMES.every(g => g.link)) all('.tosoon').forEach(a => a.remove()); // «скоро» видно, только пока есть игры без ссылки
all('a[href^="#"]').forEach(a => a.addEventListener('click', e => {
  e.preventDefault(); const id = a.getAttribute('href').slice(1);
  if (a.classList.contains('tosoon')) return showCover(GAMES.findIndex(g => !g.link));
  if (id === 'top') return scrollTo({ top: 0 });
  $(id).scrollIntoView({ block: 'nearest' }); if (a.classList.contains('lucky')) lucky();
}));

/* ---------- звёздочки ---------- */
$('stars').innerHTML = [16, 24, 14, 28, 18, 34, 18, 28, 14, 24, 16].map((s, i) => `<svg width="${s}" height="${s}" viewBox="0 0 10 10" shape-rendering="crispEdges" style="animation-delay:${-i * .7}s"><path fill="#4a2747" d="M4 0h2v3h4v2H9v1H8v1h1v3H7V9H6V8H4v1H3v1H1V7h1V6H1V5H0V3h4z"/><path fill="${i % 2 ? '#ffd9ef' : '#e98fc0'}" d="M4 1h2v3h3v1H8v1H7v2h1v1H7V8H3v1H2V8h1V6H2V5H1V4h3z"/></svg>`).join('');
let sp = 0; if (!calm && matchMedia('(pointer:fine)').matches) addEventListener('pointermove', e => {
  if (e.timeStamp - sp < 70) return; sp = e.timeStamp; const s = el('i', { className: 'sp', textContent: '✦' }); s.style.left = e.clientX + 6 + Math.random() * 10 + 'px'; s.style.top = e.clientY + 8 + Math.random() * 10 + 'px'; document.body.append(s); setTimeout(() => s.remove(), 800);
});

/* ---------- язык: выбранный раньше, иначе язык браузера ---------- */
function setLang(l) {
  L = l; document.documentElement.lang = l;
  all('[data-t]').forEach(e => { e.textContent = t(e.dataset.t); }); all('[data-a]').forEach(e => e.setAttribute('aria-label', t(e.dataset.a)));
  document.querySelector('[data-t=b1]').prepend(GAMES.length + ' ');
  icons.forEach((e, i) => { e.querySelector('b').textContent = GAMES[i][L][0]; });
  $('lang').setAttribute('aria-label', t('other')); [...$('lang').children].forEach((s, i) => s.classList.toggle('on', (i ? 'en' : 'ru') === l));
  Player.setLang(l); setMist(mist); slotText(); pick(cur);
}
$('lang').addEventListener('click', () => { setLang(L === 'ru' ? 'en' : 'ru'); save('lang', L); });
const was = read('lang');
setLang(TEXT[was] ? was : /^(ru|uk|be|kk)/i.test(navigator.language) ? 'ru' : 'en');
}
