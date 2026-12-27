'use strict';
/* Плеер: рисуется в SVG, звук идёт через настоящий эквалайзер браузера (Web Audio). */
const Player = (() => {
  const C = { hi: '#fff1fa', a: '#ecccdf', b: '#bf8fb0', c: '#855578', d: '#43203f', ink: '#38173a', l1: '#1f0b24', l2: '#542a50', tx: '#ffc9f4', ac: '#ff86dc', sel: '#a3587f' };
  const HZ = [60, 170, 310, 600, 1000, 3000, 6000, 12000, 14000, 16000];
  // первое число: общий уровень, дальше десять полос, всё в децибелах
  const PRESETS = { soft: [0, 5, 3, 0, -3, -2, 1, 3, 4, 2, 0], flat: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0], bass: [-3, 11, 9, 5, 1, 0, 0, 0, 1, 1, 1], water: [2, 8, 7, 4, 0, -5, -10, -12, -12, -12, -12], mist: [0, 6, 5, 3, 0, -2, -5, -7, -8, -9, -9], radio: [2, -12, -12, -6, 3, 6, 4, -3, -12, -12, -12] };
  const box = document.getElementById('amp'), au = new Audio(), T = () => TEXT[lang].p;
  const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
  const S = { tr: 0, on: false, vol: .7, mute: false, shuf: false, rep: false, eqOn: true, auto: false, preset: 'soft', eq: [...PRESETS.soft], eqShow: true, plShow: true, min: {} };
  let lang = 'ru', R = {}, ctx = null, gain, pre, bands = [], an = null, data, msg = '', msgAt = 0, dragging = '', roll = 0;
  const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), mod = (a, n) => (a % n + n) % n;
  const game = i => GAMES.find(g => g.id === TRACKS[i].id), name = i => game(i)[lang][0];
  const ts = s => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
  const total = TRACKS.reduce((n, t) => n + t.len, 0), dur = () => isFinite(au.duration) && au.duration || TRACKS[S.tr].len;

  /* ---------- рисование ---------- */
  function render() {
    const t = T(); let s = '';
    const r = (x, y, w, h, f, q = 0, e = '') => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${f}" rx="${q}" ${e}/>`;
    const tx = (x, y, v, f, z = 8, e = '') => `<text x="${x}" y="${y}" fill="${f}" font-size="${z}" ${e}>${v}</text>`;
    const act = (id, label, inner) => `<g data-do="${id}" role="button" tabindex="0" aria-label="${label}">${inner}</g>`;
    const mid = 'text-anchor="middle"';
    const pill = (id, label, x, y, w, h, v) => act(id, label, r(x, y, w, h, C.d, h / 2) + r(x + .9, y + .9, w - 1.8, h - 1.8, 'url(#aB)', h / 2 - 1, 'data-lamp') + tx(x + w / 2, y + h / 2 + 2.9, v, C.ink, 8, mid));
    const lcd = (x, y, w, h, q) => r(x - 1.5, y - 1.5, w + 3, h + 3, C.c, q + 1) + r(x - 1, y - .5, w + 2.5, h + 2.5, C.hi, q + 1) + r(x, y, w, h, 'url(#aL)', q);
    const knob = hz => { const w = hz ? 14 : 11, h = hz ? 9 : 7; return r(-w / 2, -h / 2, w, h, C.d, 3) + r(-w / 2 + .8, -h / 2 + .8, w - 1.6, h - 1.6, 'url(#aB)', 2.4) + (hz ? r(-1.5, -2, 1, 4, C.c) + r(.8, -2, 1, 4, C.c) : r(-2.5, -.5, 5, 1, C.c)); };
    const slider = (id, label, inner) => `<g data-sl="${id}" role="slider" tabindex="0" aria-label="${label}" aria-valuemin="0" aria-valuemax="100">${inner}</g>`;
    const hsl = (id, label, x, y, w) => slider(id, label, r(x - 7, y - 3, w + 14, 11, 'transparent') + r(x, y, w, 5, C.d, 2.5) + r(x + .7, y + .8, w - 1.4, 3.4, '#6d3f8b', 1.7) + r(x + .7, y + .8, 0, 3.4, 'url(#aV)', 1.7, 'data-fill') + `<g data-knob>${knob(1)}</g>`);
    const win = (id, h, title, inner) => {
      const w = title.length * 6.3 + 18; let q = r(0, 0, 275, h, C.d, 3) + r(1, 1, 273, h - 2, C.hi, 3) + r(2, 2, 272, h - 3, C.c, 3) + r(2, 2, 271, h - 4, 'url(#aM)', 2) + r(3, 3, 269, 12, 'url(#aH)', 1) + r(5, 7, 4, 5, C.b);
      for (const d of [0, 3, 6]) q += r(12, 5 + d, 124 - w / 2, 1, C.b) + r(12, 6 + d, 124 - w / 2, 1, C.d) + r(141 + w / 2, 5 + d, 93 - w / 2, 1, C.b) + r(141 + w / 2, 6 + d, 93 - w / 2, 1, C.d);
      q += tx(137.5, 12.4, title, '#fff', 9, mid + ' letter-spacing="1"');
      [['min', t.lMin, r(2.5, 5, 4, 1.4, C.ink)], ['max', t.lMax, r(2.2, 2.2, 4.6, 4.6, C.ink) + r(3.2, 3.7, 2.6, 2.1, C.a)], ['close', t.lClose, `<path d="M2.4 2.4l4.2 4.2m0-4.2l-4.2 4.2" stroke="${C.ink}" stroke-width="1.3"/>`]].forEach(([k, l, g], i) => { q += act(`${k}:${id}`, `${l}: ${title}`, `<g transform="translate(${240 + i * 10.5} 4.5)">${r(-.8, -2, 10.5, 13, 'transparent')}${r(0, 0, 9, 9, C.d, 1)}${r(.7, .7, 7.6, 7.6, 'url(#aB)', 1)}${g}</g>`); });
      return `<svg data-w="${id}" data-h="${h}" viewBox="0 0 275 ${h}" role="group" aria-label="${title}">${q}${inner}</svg>`;
    };
    /* главное окно */
    s = lcd(9, 20, 257, 45, 7) + `<path data-r="state" fill="${C.ac}"/>` + r(74, 29, 2.4, 2.4, C.tx) + r(74, 36, 2.4, 2.4, C.tx);
    [46, 60, 79, 93].forEach(x => { s += `<g data-dig transform="translate(${x} 24)">` + [[2, 0, 7, 2], [9, 2, 2, 6], [9, 9, 2, 6], [2, 15, 7, 2], [0, 9, 2, 6], [0, 2, 2, 6], [2, 7.5, 7, 2]].map(q => r(...q, C.tx)).join('') + '</g>'; });
    s += `<path data-r="s0" fill="${C.ac}"/><path data-r="s1" fill="${C.tx}"/><path data-r="s2" fill="#fff"/>`;
    s += `<g clip-path="url(#aC)">${tx(118, 31.5, '', C.tx, 8.4, 'data-r="title"')}</g>` + tx(131, 42.5, '', C.tx, 8, 'data-r="kbps" text-anchor="end"') + tx(133, 42.5, 'KBPS', C.ac) + tx(156, 42.5, '44', C.tx) + tx(167, 42.5, 'KHZ', C.ac) + tx(196, 42.5, 'MONO', C.tx, 8, 'data-r="mono"') + tx(226, 42.5, 'STEREO', C.tx, 8, 'data-r="st"');
    s += tx(118, 58, t.vol, C.ac) + hsl('vol', t.lVol, 150, 52.7, 52) + pill('eq', 'Equalizer', 216, 50.5, 20, 11, 'EQ') + pill('pl', 'Playlist', 239, 50.5, 20, 11, 'PL') + hsl('seek', t.lSeek, 10, 72.5, 255);
    const G = { prev: 'M-4-4h2v8h-2zM4-4v8l-5.5-4z', play: 'M-3.2-5.5v11l8-5.5z', pause: 'M-4-4h3v8h-3zM1-4h3v8h-3z', stop: 'M-3.7-3.7h7.4v7.4h-7.4z', next: 'M2-4h2v8h-2zM-4-4v8l5.5-4z', game: 'M0-4.5l4.5 4.7h-9zM-4.5 2h9v2h-9z' };
    const btn = (x, k, l) => { const q = k === 'play' ? 12.5 : 10.5; return act(k, l, `<g transform="translate(${x} 97)"><circle r="${q + 1.6}" fill="${C.c}"/><circle cy=".6" r="${q + 1.2}" fill="${C.hi}"/><circle r="${q}" fill="${C.d}"/><circle r="${q - 1}" fill="url(#a${k === 'play' ? 'Q' : 'R'})"/><ellipse cy="${-q * .45}" rx="${q * .62}" ry="${q * .32}" fill="#fff" opacity=".6"/><path d="${G[k]}" fill="${k === 'play' ? '#fff' : C.ink}"/></g>`); };
    s += btn(22, 'prev', t.lPrev) + btn(49, 'play', t.lPlay) + btn(76, 'pause', t.lPause) + btn(101, 'stop', t.lStop) + btn(126, 'next', t.lNext) + btn(155, 'game', t.lGame) + pill('shuf', t.lRand, 176, 90, 38, 14, t.shuf) + pill('rep', t.rep, 217, 90, 38, 14, t.rep) + `<path data-r="spark" d="M264 91.5l1.6 4 4 1.5-4 1.6-1.6 4-1.6-4-4-1.6 4-1.5z" fill="${C.ac}" stroke="${C.d}" stroke-width=".7"/>`;
    let out = `<svg width="0" height="0" style="position:absolute"><defs>` +
      [['M', [0, C.hi, .18, C.a, .5, C.b, .56, C.a, 1, C.b]], ['B', [0, '#fff', .45, C.a, 1, C.b]], ['L', [0, C.l1, 1, C.l2]], ['H', [0, C.b, .12, C.c, 1, C.d]], ['O', [0, '#ffb5ea', .5, '#e05bbd', 1, '#a8359b']], ['V', [0, '#b765e0', 1, '#ff9fe3'], 1], ['W', [0, '#ffa9e6', 1, '#a552d6']]].map(([k, q, h]) => `<linearGradient id="a${k}" x2="${h ? 1 : 0}" y2="${h ? 0 : 1}">${q.map((c, i) => i % 2 ? '' : `<stop offset="${c}" stop-color="${q[i + 1]}"/>`).join('')}</linearGradient>`).join('') +
      [['R', '#fff', C.a, C.b], ['Q', '#ffc6ef', '#ee6cc8', '#a52f97']].map(([k, a, b, c]) => `<radialGradient id="a${k}" cx=".5" cy=".25" r=".85"><stop stop-color="${a}"/><stop offset=".55" stop-color="${b}"/><stop offset="1" stop-color="${c}"/></radialGradient>`).join('') + `<clipPath id="aC"><rect x="117" y="22" width="143" height="13"/></clipPath></defs></svg>` + win('main', 116, 'ZRYASHA PLAYER', s);
    /* эквалайзер */
    s = pill('eqon', t.on, 9, 20, 24, 12, t.on) + pill('auto', t.auto, 36, 20, 30, 12, t.auto) + pill('presets', t.presets, 208, 20, 57, 12, t.presets) + lcd(86, 20, 104, 14, 3);
    for (let i = 1; i < 10; i++) s += r(86 + i * 10.4, 20, .5, 14, '#ffffff24');
    s += `<path data-r="curve" stroke="${C.ac}" stroke-width="1.6" fill="none" stroke-linejoin="round"/>` + [['+12 ', 48], ['0 ', 73], ['–12 ', 98]].map(([v, y]) => tx(46, y, v + t.db, C.ink, 8, mid)).join('');
    S.eq.forEach((v, i) => { const x = i ? 78 + (i - 1) * 18.8 : 19, l = i ? (HZ[i - 1] < 1000 ? HZ[i - 1] : HZ[i - 1] / 1000 + 'K') : t.pre; s += slider('eq' + i, i ? `${t.lBand} ${l}` : t.pre, r(x - 8, 38, 16, 64, 'transparent') + r(x - 3, 41, 6, 58, C.d, 3) + r(x - 2.1, 41.9, 4.2, 56.2, '#5b3178', 2.1) + r(x - 2.1, 42, 4.2, 10, 'url(#aW)', 2.1, 'data-fill') + `<g data-knob>${knob(0)}</g>`) + tx(x, 110, l, C.ink, 8, mid); });
    out += win('eq', 116, 'EQUALIZER', s);
    /* плейлист */
    s = lcd(8, 19, 250, 66, 3);
    TRACKS.forEach((k, i) => { const y = 22 + i * 15; s += act('track:' + i, name(i), r(10, y, 246, 14.5, C.sel, 2, 'data-row') + `<text x="15" y="${y + 10.5}" font-size="9.6" class="sm">${i + 1}. ${name(i)}</text><text x="251" y="${y + 10.5}" font-size="9.6" class="sm" text-anchor="end">${ts(k.len)}</text>`); });
    s += r(261, 19, 7, 66, C.d, 3) + r(262, 21, 5, 0, 'url(#aB)', 2, 'data-r="bar"');
    [['up', t.lUp, 'M-1-4h2v3h3v2h-3v3h-2v-3h-3v-2h3z'], ['down', t.lDown, 'M-4-1h8v2h-8z'], ['mute', t.lMute, 'M-4.500-1.500h2l3-2.700v8.400l-3-2.700h-2zM2-2.500l1-1a5 5 0 0 1 0 7l-1-1a3.500 3.500 0 0 0 0-5z'], ['rand', t.lRand, 'M0-5l1.500 3.300 3.500.4-2.600 2.400.7 3.600L0 2.900l-3.100 1.800.7-3.600L-5-1.300l3.500-.4z']].forEach(([k, l, d], i) => { s += act(k, l, `<g transform="translate(${21 + i * 25} 103)"><circle r="10" fill="${C.c}"/><circle r="9" fill="${C.d}"/><circle r="8" fill="url(#aR)" data-lamp2/><path d="${d}" fill="${C.ink}"/></g>`); });
    s += lcd(116, 92, 112, 22, 4) + tx(124, 101, '', C.tx, 8.5, 'data-r="sum"') + tx(124, 111, '', C.ac, 8, 'data-r="nth"') + tx(220, 111, '', C.tx, 8.5, 'data-r="t2" text-anchor="end"') + pill('game', t.lGame, 232, 96, 37, 14, t.game);
    out += win('pl', 122, 'PLAYLIST', s);
    box.innerHTML = out; R = {}; box.querySelectorAll('[data-r]').forEach(e => { R[e.dataset.r] = e; });
    R.dig = [...box.querySelectorAll('[data-dig]')].map(g => [...g.children]); R.old = []; say(t.hi, 0); update(); frame();
  }
  const $ = (k, v) => box.querySelectorAll(`[data-${k}="${v}"]`);
  const lamp = (id, on) => $('do', id).forEach(b => { b.setAttribute('aria-pressed', on); const l = b.querySelector('[data-lamp]'); if (l) { l.setAttribute('fill', on ? 'url(#aO)' : 'url(#aB)'); b.querySelector('text').setAttribute('fill', on ? '#fff' : C.ink); } });
  function hset(id, x, y, w, v) { const g = $('sl', id)[0]; g.querySelector('[data-knob]').setAttribute('transform', `translate(${x + w * v} ${y + 2.5})`); g.querySelector('[data-fill]').setAttribute('width', Math.max(0, w * v - 1)); g.setAttribute('aria-valuenow', Math.round(v * 100)); }
  function update() {
    const t = T(), k = TRACKS[S.tr];
    box.querySelectorAll('[data-w]').forEach(w => { const id = w.dataset.w; w.style.display = id === 'eq' && !S.eqShow || id === 'pl' && !S.plShow ? 'none' : ''; w.setAttribute('viewBox', `0 0 275 ${S.min[id] ? 17 : w.dataset.h}`); w.style.overflow = 'hidden'; });
    lamp('eq', S.eqShow); lamp('pl', S.plShow); lamp('shuf', S.shuf); lamp('rep', S.rep); lamp('eqon', S.eqOn); lamp('auto', S.auto);
    $('do', 'mute')[0].setAttribute('aria-pressed', S.mute); $('do', 'mute')[0].querySelector('[data-lamp2]').setAttribute('fill', S.mute ? 'url(#aQ)' : 'url(#aR)');
    hset('vol', 150, 52.7, 52, S.mute ? 0 : S.vol);
    S.eq.forEach((v, i) => { const q = (12 - v) / 24, g = $('sl', 'eq' + i)[0], x = i ? 78 + (i - 1) * 18.8 : 19; g.querySelector('[data-knob]').setAttribute('transform', `translate(${x} ${46 + q * 48})`); const f = g.querySelector('[data-fill]'); f.setAttribute('y', 42 + q * 52); f.setAttribute('height', 56 - q * 52); g.setAttribute('aria-valuenow', Math.round(100 - q * 100)); g.setAttribute('aria-valuetext', `${v.toFixed(0)} ${t.db}`); });
    R.curve.setAttribute('d', S.eq.slice(1).map((v, i) => `${i ? 'L' : 'M'}${88 + i * 11.1} ${21 + (12 - v) / 2}`).join('')); R.curve.style.opacity = S.eqOn ? 1 : .35;
    TRACKS.forEach((q, i) => { const b = $('do', 'track:' + i)[0], on = i === S.tr; b.setAttribute('aria-pressed', on); b.querySelector('[data-row]').setAttribute('fill', on ? C.sel : 'transparent'); b.querySelectorAll('text').forEach(e => e.setAttribute('fill', on ? '#fff' : C.tx)); });
    const h = 62 / TRACKS.length; R.bar.setAttribute('y', 21 + h * S.tr); R.bar.setAttribute('height', h);
    R.kbps.textContent = k.kbps; R.mono.style.opacity = k.stereo ? .35 : 1; R.st.style.opacity = k.stereo ? 1 : .35;
    R.sum.textContent = `${ts(k.len)}/${ts(total)}`; R.nth.textContent = `${t.track} ${S.tr + 1} ${t.of} ${TRACKS.length}`;
    R.state.setAttribute('d', S.on ? 'M17 31l5 3.500l-5 3.500z' : au.currentTime > 0 ? 'M17 31h2v7h-2zM20.500 31h2v7h-2z' : 'M17 31.500h5.500v5.500h-5.500z');
    R.spark.style.opacity = S.on ? 1 : .55;
  }
  function say(m, ms = 1600) { msg = m; msgAt = ms ? performance.now() + ms : Infinity; roll = 0; }

  const SEG = ['abcdef', 'bc', 'abged', 'abgcd', 'fgbc', 'afgcd', 'afgedc', 'abc', 'abcdefg', 'abcdfg'];
  const IDLE = [14, 12, 13, 10, 11, 8, 9, 10, 7, 8, 6, 7, 5, 6, 5, 4, 5, 3, 4, 3, 2, 3, 2, 1], lev = [...IDLE];
  function frame() {
    const now = performance.now(), c = Math.floor(au.currentTime || 0), d = [Math.floor(c / 600), Math.floor(c / 60) % 10, Math.floor(c % 60 / 10), c % 10];
    d.forEach((n, i) => { if (R.old[i] !== n) { R.old[i] = n; R.dig[i].forEach((e, k) => { e.style.opacity = SEG[n].includes('abcdefg'[k]) ? 1 : .07; }); } });
    R.t2.textContent = '0' + ts(c); if (dragging !== 'seek') hset('seek', 10, 72.5, 255, clamp((au.currentTime || 0) / dur()));
    if (msg && now > msgAt) { msg = ''; roll = 0; }
    const line = msg || `${S.tr + 1}. ${name(S.tr)} - ZRYASHA GAMES (${ts(TRACKS[S.tr].len)})`;
    if (R.title.textContent !== line) { R.title.textContent = line; R.w = 0; }
    if (!R.w) R.w = R.title.getComputedTextLength();
    const over = R.w - 140; if (over > 0 && !calm) { roll += .022; const q = roll % 2; R.title.setAttribute('x', 118 - (over + 4) * clamp((q < 1 ? q : 2 - q) * 1.4 - .2)); } else R.title.setAttribute('x', 118);
    if (S.on && an) an.getByteFrequencyData(data);
    const p = ['', '', ''];
    for (let i = 0; i < 24; i++) {
      let v = IDLE[i];
      if (S.on) { if (an) { const a = Math.floor(1.6 * 1.23 ** i), b = Math.max(a + 1, Math.floor(1.6 * 1.23 ** (i + 1))); let m = 0; for (let k = a; k < b && k < data.length; k++) m = Math.max(m, data[k]); v = (m / 255) ** 1.6 * 16; } else v = (1 - i / 34) * 14 * (.3 + .7 * Math.abs(Math.sin(au.currentTime * (2 + i % 5) + i * 1.7))); }
      lev[i] = Math.max(v, lev[i] - 1.1); const n = clamp(Math.round(lev[i]), 1, 15);
      for (let k = 0; k < n; k++) p[k > 9 ? 2 : k > 5 ? 1 : 0] += `M${20 + i * 4} ${60 - k * 1.25}h3v.85h-3z`;
    }
    p.forEach((q, i) => R['s' + i].setAttribute('d', q));
  }
  setInterval(() => { if (!document.hidden && box.firstChild) frame(); }, 50);

  /* ---------- звук ---------- */
  const files = {}, load = i => files[i] ||= fetch(`audio/${TRACKS[i].id}.mp3`).then(r => { if (!r.ok) throw 0; return r.blob(); }).then(b => URL.createObjectURL(b)).catch(() => { delete files[i]; return ''; });
  function graph() {
    if (ctx) return; const A = window.AudioContext || window.webkitAudioContext; if (!A) return;
    ctx = new A(); const src = ctx.createMediaElementSource(au); pre = ctx.createGain(); gain = ctx.createGain(); an = ctx.createAnalyser(); an.fftSize = 512; an.smoothingTimeConstant = .7; data = new Uint8Array(an.frequencyBinCount);
    bands = HZ.map((f, i) => { const b = ctx.createBiquadFilter(); b.type = i ? i === 9 ? 'highshelf' : 'peaking' : 'lowshelf'; b.frequency.value = f; b.Q.value = 1.1; return b; });
    [src, pre, ...bands, gain, an, ctx.destination].reduce((a, b) => (a.connect(b), b));
  }
  function tune() {
    const v = S.mute ? 0 : S.vol ** 1.6; if (!ctx) { au.volume = v; return; }
    au.volume = 1; const n = ctx.currentTime; gain.gain.setTargetAtTime(v, n, .02); pre.gain.setTargetAtTime(S.eqOn ? 10 ** (S.eq[0] / 20) : 1, n, .02); bands.forEach((b, i) => b.gain.setTargetAtTime(S.eqOn ? S.eq[i + 1] : 0, n, .02));
  }
  let turn = 0;
  async function play() {
    const me = ++turn; if (ctx) ctx.resume();
    if (au.dataset.i !== String(S.tr)) {
      const at = S.tr, u = await load(at); if (me !== turn) return;
      if (u && !ctx) try { graph(); ctx?.resume(); } catch (e) { ctx = null; an = null; }
      au.src = u || `audio/${TRACKS[at].id}.mp3`; au.dataset.i = at;
    }
    tune();
    try { await au.play(); if (me !== turn) return; S.on = true; if (msgAt === Infinity) { msg = ''; roll = 0; } load(mod(S.tr + 1, TRACKS.length)); } catch (e) { if (me !== turn) return; S.on = false; say(T().fail, 3000); }
    update();
  }
  function halt(back) { turn++; au.pause(); S.on = false; if (back && au.src) au.currentTime = 0; update(); }
  function track(i, go = S.on) { S.tr = mod(i, TRACKS.length); if (S.auto) preset(TRACKS[S.tr].eq, 0); if (!go) { turn++; au.removeAttribute('src'); delete au.dataset.i; au.load(); } msg = ''; roll = 0; update(); if (go) play(); }
  const other = () => { let n; do n = Math.floor(Math.random() * TRACKS.length); while (n === S.tr); return n; };
  function preset(k, talk = 1) { S.preset = k; S.eq = [...PRESETS[k]]; if (talk) say(`${T().preset}: ${T()[k]}`); tune(); update(); }
  function volume(v) { S.vol = clamp(v); S.mute = false; say(`${T().volume}: ${Math.round(S.vol * 100)}%`, 1100); tune(); update(); }
  au.addEventListener('ended', () => { if (S.rep) { au.currentTime = 0; play(); } else track(S.shuf ? other() : S.tr + 1, true); });

  /* ---------- кнопки и ползунки ---------- */
  function press(id) {
    const [k, a] = id.split(':');
    ({
      play, pause: () => S.on ? halt() : au.dataset.i && au.currentTime ? play() : 0, stop: () => halt(true),
      prev: () => track(S.shuf ? other() : S.tr - 1), next: () => track(S.shuf ? other() : S.tr + 1), track: () => track(+a, true), rand: () => track(other(), true),
      game: () => { const l = game(S.tr).link; if (l) open_(l); }, shuf: () => { S.shuf = !S.shuf; update(); }, rep: () => { S.rep = !S.rep; update(); },
      eq: () => { S.eqShow = !S.eqShow; S.min.eq = false; update(); }, pl: () => { S.plShow = !S.plShow; S.min.pl = false; update(); },
      eqon: () => { S.eqOn = !S.eqOn; tune(); update(); }, auto: () => { S.auto = !S.auto; if (S.auto) preset(TRACKS[S.tr].eq); else update(); },
      presets: () => { S.auto = false; const n = Object.keys(PRESETS); preset(n[(n.indexOf(S.preset) + 1) % n.length]); },
      up: () => volume(S.vol + .1), down: () => volume(S.vol - .1), mute: () => { S.mute = !S.mute; tune(); update(); },
      min: () => { S.min[a] = true; update(); }, max: () => { S.min[a] = false; update(); },
      close: () => { if (a === 'main') { halt(true); S.min.main = true; } else S[a + 'Show'] = false; update(); },
    })[k]();
  }
  function open_(href) { const a = Object.assign(document.createElement('a'), { href, target: '_blank', rel: 'noopener' }); document.body.append(a); a.click(); a.remove(); }
  function slide(id, v) {
    v = clamp(v);
    if (id === 'vol') volume(v);
    else if (id === 'seek') { if (au.src) au.currentTime = v * dur() * .999; hset('seek', 10, 72.5, 255, v); say(`${ts(v * dur())} / ${ts(dur())}`, 900); }
    else { const i = +id.slice(2); S.eq[i] = clamp(Math.round((1 - v) * 24 - 12), -12, 12); S.preset = 'own'; S.auto = false; say(`${i ? HZ[i - 1] + ' HZ' : T().pre}: ${S.eq[i] > 0 ? '+' : ''}${S.eq[i]} ${T().db}`, 1100); tune(); update(); }
  }
  box.addEventListener('click', e => { const b = e.target.closest('[data-do]'); if (b) press(b.dataset.do); });
  box.addEventListener('pointerdown', e => {
    const g = e.target.closest('[data-sl]'); if (!g || e.button) return; e.preventDefault(); g.focus({ focusVisible: false });
    const id = g.dataset.sl, svg = g.ownerSVGElement; dragging = id;
    const mv = q => { const b = svg.getBoundingClientRect(), k = 275 / b.width, x = (q.clientX - b.left) * k, y = (q.clientY - b.top) * k; slide(id, id === 'vol' ? (x - 150) / 52 : id === 'seek' ? (x - 10) / 255 : (y - 46) / 48); };
    const up = () => { dragging = ''; ['pointermove', 'pointerup', 'pointercancel'].forEach((n, i) => removeEventListener(n, i ? up : mv)); };
    addEventListener('pointermove', mv); addEventListener('pointerup', up); addEventListener('pointercancel', up); mv(e);
  });
  box.addEventListener('keydown', e => {
    const b = e.target.closest('[data-do]'), g = e.target.closest('[data-sl]'), id = g?.dataset.sl;
    if (b && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); press(b.dataset.do); }
    const d = { ArrowUp: 1, ArrowRight: 1, ArrowDown: -1, ArrowLeft: -1 }[e.key]; if (!g || !d) return; e.preventDefault();
    if (id === 'vol') slide(id, S.vol + d * .05); else if (id === 'seek') slide(id, (au.currentTime || 0) / dur() + d * .05); else slide(id, (12 - S.eq[+id.slice(2)] - d) / 24);
  });
  addEventListener('load', () => setTimeout(() => load(0), 1200));
  return { setLang(l) { lang = l; render(); }, play, state: S, audio: au };
})();
