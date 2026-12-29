{
const $ = i => document.getElementById(i), esc = s => String(s).replace(/[&<>"']/g, c => '&#' + c.charCodeAt() + ';');
const SOUNDS = [['','None'],['rain','Rain'],['ocean','Ocean'],['stream','Stream'],['fire','Fireplace'],['brown','Brown noise'],['drone','Deep hum']];
const st = Object.assign({ bg:'', vol:4, after:0, len:10, fav:[], snd:'rain', mins:30 }, (() => { try { return JSON.parse(localStorage.lowlight || '{}'); } catch { return {}; } })());
const save = () => { try { localStorage.lowlight = JSON.stringify(st); } catch {} };
const by = id => SESSIONS.find(s => s.id === id);
const mmss = s => { s = Math.max(0, Math.round(s)); return (s / 60 | 0) + ':' + String(s % 60).padStart(2, '0'); };
const secs = s => s.cyc ? st.len * 60 : (s.stop || s.len) - (s.start || 0);
const mins = s => s.cyc ? '5 to 20 min' : Math.round(secs(s) / 60) + ' min';

/* pictures */
let uid = 0;
const P = { lake:['#5a2338','#e0705c','#ffd3a8','#7d2f43','#4d1c30','#2a111c'], dune:['#6e2a35','#f08a62','#ffe0b8','#b5533f','#7e3338','#3c1722'], sea:['#28263f','#a2566b','#ffc9a6','#5d3a58','#3d2a47','#201628'], wood:['#1f3036','#7e6a62','#f7cfa2','#35464a','#23343a','#142026'], fire:['#381318','#c14a2c','#ffb35c','#6b2320','#4a181b','#240c10'], still:['#2b1a30','#7d4564','#f3b9a6','#4c2b48','#362038','#1c1120'] };
function art(k, big) {
  const c = P[k] || P.lake, g = 'g' + ++uid, W = 400, H = big ? 460 : 400;
  const base = `<defs><linearGradient id="${g}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${c[0]}"/><stop offset="1" stop-color="${c[1]}"/></linearGradient></defs><rect x="-400" width="1200" height="${H}" fill="url(#${g})"/>`;
  const star = [[60,60],[130,110],[330,54],[24,150],[372,140],[196,40],[250,92],[90,190]].map(p => `<circle cx="${p[0]}" cy="${p[1]}" r="1.8" fill="${c[2]}"/>`).join('');
  const moon = `<circle cx="282" cy="150" r="78" fill="${c[2]}" opacity=".14"/><circle cx="282" cy="150" r="50" fill="${c[2]}"/><path d="M282 100a50 50 0 0 1 0 100a62 62 0 0 0 0-100" fill="${c[1]}" opacity=".32"/>`;
  let s;
  if (k === 'sea') s = (big ? star : moon) + [250,290,330,370].map((y, i) => `<path d="M-400 ${y}${'q50 -26 100 0t100 0'.repeat(6)}V500H-400Z" fill="${c[[1,3,4,5][i]]}"/>`).join('') + (big ? '' : `<path d="M250 262h64M262 276h40" stroke="${c[2]}" stroke-width="4" stroke-linecap="round"/>`);
  else if (k === 'dune') s = moon + `<path d="M-400 290Q-160 210 60 270T420 240T800 280V500H-400Z" fill="${c[3]}"/><path d="M-400 340Q-100 250 170 320T800 300V500H-400Z" fill="${c[4]}"/><path d="M170 320Q240 340 330 318Q250 380 60 420Q150 360 170 320" fill="${c[3]}" opacity=".5"/><path d="M-400 400Q0 330 260 390T800 380V500H-400Z" fill="${c[5]}"/>`;
  else if (k === 'fire') s = `<path d="M-400 330H800V500H-400Z" fill="${c[5]}"/><circle cx="200" cy="260" r="130" fill="${c[2]}" opacity=".16"/><path d="M200 120q70 80 62 140a62 66 0 0 1-124 0q0-40 30-66q2 26 18 32q-8-56 14-106" fill="${c[1]}"/><path d="M200 200q38 42 32 74a32 34 0 0 1-64 0q2-34 32-74" fill="${c[2]}"/><path d="M110 330l180-22M110 308l180 22" stroke="${c[3]}" stroke-width="20" stroke-linecap="round"/>`;
  else if (k === 'still') s = [170,130,92,56].map((r, i) => `<circle cx="200" cy="200" r="${r}" fill="${c[2]}" opacity="${.08 + i * .1}"/>`).join('');
  else {
    const t = (x, y, h) => `<path d="M${x} ${y-h}l${h*.24} ${h*.42}h-${h*.1}l${h*.18} ${h*.58}H${x-h*.32}l${h*.18}-${h*.58}h-${h*.1}Z"/>`;
    s = star + moon + `<path d="M-400 280L-240 200L-120 270L20 176L120 252L220 214L330 270L470 190L620 270L800 210V500H-400Z" fill="${c[3]}"/><path d="M20 176L60 270L-40 290L-120 270Z" fill="${c[4]}" opacity=".45"/><path d="M-400 300Q0 270 400 296T800 300V500H-400Z" fill="${c[4]}"/>` +
      `<path d="M-400 330H800V500H-400Z" fill="${c[1]}" opacity=".5"/><path d="M246 344h72M232 358h100" stroke="${c[2]}" stroke-width="5" stroke-linecap="round" opacity=".8"/><g fill="${c[5]}">${t(24,400,150)}${t(80,410,104)}${t(378,404,130)}${t(-60,400,130)}${t(470,400,150)}${t(560,404,110)}${t(-160,404,160)}${t(660,404,150)}${t(-270,404,120)}</g><path d="M-400 398Q100 372 330 400T800 396V500H-400Z" fill="${c[5]}"/>`;
  }
  return `<svg viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${base}${s}</svg>`;
}
const PLAY = '<svg width="30" height="30" viewBox="0 0 30 30" fill="currentColor"><path d="M9 5.500a1.500 1.500 0 0 1 2.300-1.300l13 9.500a1.600 1.600 0 0 1 0 2.600l-13 9.500A1.500 1.500 0 0 1 9 24.500Z"/></svg>', PAUSE = '<svg width="30" height="30" viewBox="0 0 30 30" fill="currentColor"><rect x="6" y="4" width="6.500" height="22" rx="2.500"/><rect x="17.500" y="4" width="6.500" height="22" rx="2.500"/></svg>';
const HEART = '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.200" stroke-linejoin="round"><path d="M12 20.500S3.500 15.500 3.500 9.300A4.700 4.700 0 0 1 12 6.600a4.700 4.700 0 0 1 8.500 2.700C20.500 15.500 12 20.500 12 20.500Z"/></svg>';

/* pages */
const row = (s, big, small) => `<div class="row"><button class="main" data-play="${s.id}"><span class="pic">${art(s.art)}</span><span><h3>${esc(big)}</h3><small>${esc(small)}</small></span></button><button class="fav" data-fav="${s.id}" aria-pressed="${st.fav.includes(s.id)}" aria-label="Favourite: ${esc(s.title)}">${HEART}</button></div>`;
const chips = (el, list, cur, fn) => { el.innerHTML = list.map(([v, l]) => `<button data-v="${esc(v)}" aria-pressed="${String(v) === String(cur)}">${esc(l)}</button>`).join(''); el.onclick = e => { const b = e.target.closest('[data-v]'); if (b) { for (const o of el.children) o.setAttribute('aria-pressed', o === b); fn(b.dataset.v); } }; };
let filter = 'All';
function lists() {
  const top = by(BEST);
  $('start').innerHTML = `<span class="disc">${PLAY}</span><span><b>${esc(top.title)}</b>${mins(top)}, ${esc(top.by)}</span>`; $('start').dataset.play = top.id;
  $('needs').innerHTML = NEEDS.map(([id, t]) => { const s = by(id); return row(s, t, `${s.title}, ${mins(s)}`); }).join('');
  $('list').innerHTML = SESSIONS.filter(s => filter === 'All' || (filter === 'Favourites' ? st.fav.includes(s.id) : s.kind === filter)).map(s => row(s, s.title, `${mins(s)}${s.by ? ', ' + s.by : ''}. ${s.note}`)).join('') || '<p>Tap a heart to keep a session here.</p>';
}
const h = new Date().getHours();
$('hi').textContent = h < 5 ? 'Awake at night?' : h < 12 ? 'Good morning' : h < 18 ? 'Good afternoon' : 'Good evening';
$('hero').insertAdjacentHTML('afterbegin', art('lake', 1));
chips($('filt'), ['All', ...new Set(SESSIONS.map(s => s.kind)), 'Favourites'].map(x => [x, x]), filter, v => { filter = v; lists(); });
$('cred').insertAdjacentHTML('beforeend', CREDITS.map(c => `<p>${c}</p>`).join(''));
$('tiles').innerHTML = SOUNDS.slice(1).map(([v, l]) => `<button data-s="${v}" aria-pressed="${v === st.snd}">${art({ rain:'wood', ocean:'sea', stream:'lake', fire:'fire', brown:'dune', drone:'still' }[v])}<span>${l}</span></button>`).join('');
$('tiles').onclick = e => { const b = e.target.closest('[data-s]'); if (!b) return; st.snd = b.dataset.s; save(); for (const o of $('tiles').children) o.setAttribute('aria-pressed', o === b); };
chips($('mins'), [15,30,45,60,120].map(m => [m, m + ' min']), st.mins, v => { st.mins = +v; save(); });
$('play2').onclick = () => open({ id:'snd', title: SOUNDS.find(s => s[0] === st.snd)[1], note:'Fades out by itself', art: { rain:'wood', ocean:'sea', stream:'lake', fire:'fire', brown:'dune', drone:'still' }[st.snd], sound: st.snd });
$('nav').innerHTML = [['tonight','Tonight','<path d="M20 14.500A8.500 8.500 0 1 1 10 4a7 7 0 0 0 10 10.500Z"/>'],['library','Sessions','<path d="M4 6h16M4 12h16M4 18h10"/>'],['sounds','Sounds','<path d="M4 10v4M8 7v10M12 4v16M16 8v8M20 10.500v3"/>']].map(([i, l, p]) => `<a href="#${i}"><svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.200" stroke-linecap="round" stroke-linejoin="round">${p}</svg>${l}</a>`).join('');
function route() { const v = ['tonight','library','sounds'].includes(location.hash.slice(1)) ? location.hash.slice(1) : 'tonight'; for (const i of ['tonight','library','sounds']) $(i).hidden = i !== v; for (const a of $('nav').children) a.hash === '#' + v ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current'); scrollTo(0, 0); }
addEventListener('hashchange', route); route(); lists();
document.querySelector('main').addEventListener('click', e => {
  const f = e.target.closest('[data-fav]'), p = e.target.closest('[data-play]');
  if (f) { const i = f.dataset.fav; st.fav = st.fav.includes(i) ? st.fav.filter(x => x !== i) : [...st.fav, i]; save(); lists(); }
  else if (p) open(by(p.dataset.play));
});

/* player: A carries the voice or breathing tones, B the background sound */
const A = $('A'), B = $('B'), got = {};
let cur = null, run = 0, swap = false, total = 0, hasB = false, dimT = 0, done = false, holding = false;
const HUSH = (() => { const n = 800, b = new Uint8Array(44 + n * 2), d = new DataView(b.buffer), w = (o, s) => [...s].forEach((c, i) => b[o+i] = c.charCodeAt()); w(0,'RIFF'); d.setUint32(4, 36+n*2, true); w(8,'WAVEfmt '); d.setUint32(16,16,true); d.setUint16(20,1,true); d.setUint16(22,1,true); d.setUint32(24,8000,true); d.setUint32(28,16000,true); d.setUint16(32,2,true); d.setUint16(34,16,true); w(36,'data'); d.setUint32(40,n*2,true); return URL.createObjectURL(new Blob([b], { type:'audio/wav' })); })();
async function bytes(file, tell) {
  if (got[file]) return got[file];
  const r = await fetch('audio/' + file); if (!r.ok) throw Error(r.status);
  const size = +r.headers.get('content-length') || 0, rd = r.body.getReader(), parts = []; let n = 0;
  for (;;) { const { done, value } = await rd.read(); if (done) break; parts.push(value); n += value.length; tell && tell(size ? Math.min(99, n / size * 100 | 0) + '%' : (n / 1e6).toFixed(1) + ' MB'); }
  const b = new Uint8Array(n); let o = 0; for (const p of parts) { b.set(p, o); o += p.length; }
  return got[file] = b;
}
function put(el, blob, at) {
  return new Promise(ok => { const old = el.src, go = () => { el.removeEventListener('loadedmetadata', go); if (at) el.currentTime = at; ok(); }; el.addEventListener('loadedmetadata', go); el.src = URL.createObjectURL(blob); el.load(); if (old.startsWith('blob:') && old !== HUSH) URL.revokeObjectURL(old); });
}
const level = () => (st.vol - 10) * 1.8 + 4;
const both = () => { A.play().catch(() => stuck()); if (hasB && !B.ended) B.play().catch(() => {}); };
const stuck = () => { $('msg').textContent = 'Tap play to start.'; ui(); };
const playing = () => cur && !swap && !A.paused || cur && !swap && A.ended && hasB && !B.paused;
async function background(at, my) {
  const s = cur; hasB = false;
  if (s.sound || !st.bg) { B.pause(); return; }
  const b = await bytes('amb-' + st.bg + '.mp3'); if (my !== run) return;
  const extra = st.after * 60, x = MP3.loop(b, total + extra, level(), extra ? 120 : 25);
  await put(B, x.blob, at); if (my !== run) return; hasB = true;
}
async function load(at, start) {
  const my = ++run, s = cur; swap = true; done = false; A.pause(); B.pause(); $('msg').textContent = 'Loading…'; ui();
  try {
    const b = await bytes(s.sound ? 'amb-' + s.sound + '.mp3' : s.file, t => my === run && ($('msg').textContent = 'Loading ' + t));
    if (my !== run) return;
    const x = s.sound ? MP3.loop(b, st.mins * 60, level(), 120) : s.cyc ? MP3.loop(b, st.len * 60, 0, 60) : MP3.clip(b, s.start, s.stop, s.gain || 0, s.fade || 12);
    total = x.dur; await put(A, x.blob, Math.min(at, total - 1)); if (my !== run) return;
    await background(at, my); if (my !== run) return;
    swap = false; $('msg').textContent = ''; if (start) both(); wakeDim(); ui();
  } catch (e) { if (my === run) { swap = false; got[s.file] = null; $('msg').textContent = 'Could not load the audio. Check your connection, then tap play.'; A.removeAttribute('src'); ui(); } }
}
function open(s) {
  cur = s; done = false;
  for (const e of [A, B]) { e.src = HUSH; e.play().catch(() => {}); } // iPhone: unlock both players inside this tap
  $('pic').innerHTML = ''; $('art').querySelector('svg.bgp')?.remove(); $('art').insertAdjacentHTML('afterbegin', art(s.art, 1).replace('<svg', '<svg class="bgp"'));
  $('orb').hidden = !s.cyc; $('ttl').textContent = s.title; $('by').textContent = s.by ? s.kind + ', read by ' + s.by : s.note;
  $('lenw').hidden = !s.cyc; $('aftw').hidden = !!s.sound; $('bg').parentElement.hidden = !!s.sound;
  $('pl').hidden = false; $('pl').scrollTop = 0; document.body.style.overflow = 'hidden'; opts(); $('x').focus({ preventScroll:true });
  if ('mediaSession' in navigator) { try { navigator.mediaSession.metadata = new MediaMetadata({ title:s.title, artist:s.by || 'Lowlight', album:'Lowlight' }); for (const [k, f] of [['play', both], ['pause', hold], ['seekbackward', () => jump(-15)], ['seekforward', () => jump(15)]]) navigator.mediaSession.setActionHandler(k, f); } catch {} }
  load(0, true);
}
function opts() {
  chips($('len'), [5,10,15,20].map(m => [m, m + ' min']), st.len, v => { st.len = +v; save(); const p = !A.paused; load(0, p || !A.currentTime); });
  chips($('bg'), SOUNDS, st.bg, v => { st.bg = v; save(); opt2(); rebg(); });
  chips($('aft'), [[0,'Silence'],[15,'15 min more sound'],[30,'30 min more'],[60,'1 hour more']], st.after, v => { st.after = +v; save(); rebg(); });
  $('vol').value = st.vol; opt2();
}
function opt2() { const s = cur.sound; $('lv').hidden = !s && !st.bg; $('aftw').hidden = !!s || !st.bg; $('vol').style.setProperty('--p', (st.vol - 1) / 9 * 100 + '%'); }
async function rebg() {
  if (swap || !cur) return; // load() reads the newest choice itself
  const my = ++run, on = !A.paused || !B.paused && hasB; try { await background(A.ended ? total : A.currentTime, my); if (my !== run) return; if (hasB) { B.currentTime = A.currentTime; if (on) B.play().catch(() => {}); } } catch { $('msg').textContent = 'Could not load that sound.'; }
}
function hold() { A.pause(); B.pause(); ui(); }
function jump(d, abs) { if (swap || !cur) return; const t = Math.max(0, Math.min(total - 1, abs ?? A.currentTime + d)), on = playing(); done = false; A.currentTime = t; if (hasB) B.currentTime = t; if (on) both(); ui(); }
function close() { run++; clearTimeout(dimT); for (const e of [A, B]) { e.pause(); e.removeAttribute('src'); e.load(); } hasB = false; cur = null; swap = false; $('pl').hidden = true; $('dark').hidden = true; document.body.style.overflow = ''; }
function ui() {
  if (!cur) return; const p = playing(), t = done ? total : swap ? 0 : A.currentTime || 0;
  $('pp').innerHTML = p ? PAUSE : PLAY; $('pp').setAttribute('aria-label', p ? 'Pause' : 'Play');
  if (!holding) { $('pos').value = total ? t / total * 1000 : 0; } $('pos').style.setProperty('--p', $('pos').value / 10 + '%');
  $('t1').textContent = mmss(holding ? $('pos').value / 1000 * total : t); $('t2').textContent = total ? mmss(total) : '';
}
function wakeDim() { clearTimeout(dimT); dimT = setTimeout(() => { if (cur && playing()) $('dark').hidden = false; }, 25000); }
function end() { done = true; hasB = false; $('msg').textContent = 'Finished. Sleep well.'; ui(); }
A.addEventListener('ended', () => { if (!cur || swap) return; if (hasB && !B.ended && st.after) ui(); else end(); });
B.addEventListener('ended', () => { if (cur && !swap && (A.ended || !hasB)) end(); });
// a phone call or the lock screen can pause one of the two: keep them together
A.addEventListener('pause', () => { if (cur && !swap && !A.ended && hasB) B.pause(); ui(); });
A.addEventListener('play', () => { if (cur && !swap && hasB && B.paused && !B.ended) B.play().catch(() => {}); ui(); });
A.addEventListener('timeupdate', () => { if (hasB && !swap && !A.ended && Math.abs(B.currentTime - A.currentTime) > 5) B.currentTime = A.currentTime; ui(); });
$('pp').onclick = () => { if (swap) return; if (!A.src) { for (const e of [A, B]) { e.src = HUSH; e.play().catch(() => {}); } return load(0, true); } if (playing()) hold(); else { if (done) { A.currentTime = 0; $('msg').textContent = ''; done = false; if (st.bg && !cur.sound) { load(0, true); return; } } else if (A.ended) { if (hasB) B.play(); ui(); return; } $('msg').textContent = ''; both(); } };
$('bk').onclick = () => jump(-15); $('fw').onclick = () => jump(15); $('x').onclick = close;
$('pos').oninput = () => { holding = true; ui(); }; $('pos').onchange = () => { holding = false; jump(0, $('pos').value / 1000 * total); };
$('vol').oninput = () => { st.vol = +$('vol').value; opt2(); }; $('vol').onchange = () => { save(); cur.sound ? load(A.currentTime, !A.paused) : rebg(); };
$('dark').onclick = () => { $('dark').hidden = true; wakeDim(); };
$('pl').addEventListener('pointerdown', wakeDim); addEventListener('keydown', e => { if (!cur) return; if (!$('dark').hidden) { $('dark').hidden = true; wakeDim(); return; } wakeDim(); if (e.key === 'Escape') close(); });
const still = matchMedia('(prefers-reduced-motion:reduce)').matches; let word = '';
(function beat() {
  requestAnimationFrame(beat); if (!cur || !cur.cyc || !$('dark').hidden) return;
  const [a, b, c, d] = cur.cyc, T = a + b + c + d, p = swap ? 0 : A.currentTime % T, e = x => x * x * (3 - 2 * x);
  const [w, v] = p < a ? ['Breathe in', e(p / a)] : p < a + b ? ['Hold', 1] : p < a + b + c ? ['Breathe out', 1 - e((p - a - b) / c)] : ['Hold', 0];
  if (!still) $('orb').style.transform = `scale(${.45 + .55 * v})`; else $('orb').style.transform = 'scale(.8)';
  if (w !== word) $('orb').firstChild.textContent = word = w;
  $('orb').firstChild.style.transform = still ? '' : `scale(${1 / (.45 + .55 * v)})`;
})();
}
