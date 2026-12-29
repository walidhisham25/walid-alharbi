window.appReady = true;
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const root = document.documentElement, still = matchMedia('(prefers-reduced-motion:reduce)').matches;
const wait = ms => new Promise(r => setTimeout(r, ms));
// Run a callback only while an element is on screen.
const whileSeen = (el, fn, t = .25) => new IntersectionObserver(e => fn(e[0].isIntersecting), { threshold: t }).observe(el);

/* Intro: the red dot counts in, then lands as the unread badge on the phone */
async function intro() {
  const load = $('.load'), fly = $('#fly'), n = $('.load b'), hi = $('.load p');
  if (!root.classList.contains('intro')) { load.remove(); fly.remove(); return; }
  try { sessionStorage.seen = 1; } catch (e) {}
  const words = ['Hello', 'Merhaba', 'مرحبا', 'Hallo'], t0 = performance.now(), D = 1300, y = innerHeight * .5;
  await new Promise(done => (function f(t) {
    const p = Math.min(1, Math.max(0, (t - t0) / D)), e = 1 - (1 - p) ** 2;
    n.textContent = Math.round(e * 100); hi.textContent = words[Math.min(3, p * 4 | 0)];
    fly.style.transform = `translate(${24 + e * (innerWidth * .62 - 24)}px,${y - Math.abs(Math.sin(p * 9)) * 90 * (1 - p)}px)`;
    p < 1 ? requestAnimationFrame(f) : done();
  })(t0));
  setTimeout(done, 1500);
  root.classList.add('go'); load.classList.add('out');
  const b = $('#badge').getBoundingClientRect(), from = fly.style.transform;
  const a = fly.animate([{ transform: from }, { transform: `translate(${b.x}px,${b.y}px) scale(${b.width / 44})` }], { duration: 850, delay: 150, easing: 'cubic-bezier(.6,0,.2,1)', fill: 'forwards' });
  function done() { fly.remove(); load.remove(); }
  await a.finished; done();
}

/* Demo chat */
const talk = {
  ar: [['in', 'مرحبا، كم تكلفة زراعة الأسنان؟'], ['out', 'أهلاً بك. هل لديك صورة أشعة حديثة؟'], ['in', 'نعم، سأرسلها الآن'], ['out', 'ممتاز. حجزت لك استشارة مجانية غداً الساعة 11.'], ['sys', 'Saved to CRM, language: Arabic']],
  tr: [['in', 'Merhaba, implant fiyatı nedir?'], ['out', 'Merhaba! Güncel bir röntgeniniz var mı?'], ['in', 'Evet, şimdi gönderiyorum'], ['out', 'Harika. Yarın 11.00 için ücretsiz görüşmenizi ayırdım.'], ['sys', 'Saved to CRM, language: Turkish']],
  en: [['in', 'Hi, how much are implants?'], ['out', 'Hello! Do you have a recent X-ray?'], ['in', 'Yes, sending it now'], ['out', 'Great. I booked your free consultation for 11:00 tomorrow.'], ['sys', 'Saved to CRM, language: English']],
  de: [['in', 'Hallo, was kosten Implantate?'], ['out', 'Guten Tag! Haben Sie ein aktuelles Röntgenbild?'], ['in', 'Ja, ich schicke es jetzt'], ['out', 'Sehr gut. Ihre kostenlose Beratung ist morgen um 11 Uhr.'], ['sys', 'Saved to CRM, language: German']],
};
const chat = $('#chat'), badge = $('#badge'); let run = 0;
const bubble = (k, t, l) => { const d = document.createElement('div'); d.className = 'm ' + k; if (k === 'ty') { d.className = 'm out ty'; d.innerHTML = '<i></i><i></i><i></i>'; } else { d.textContent = t; if (k !== 'sys') { d.lang = l; d.dir = 'auto'; } } chat.append(d); return d; };
async function play(l, auto) {
  const me = ++run, ok = () => me === run;
  $$('#langs button').forEach(b => b.setAttribute('aria-pressed', b.dataset.l === l));
  chat.textContent = ''; badge.classList.remove('read');
  if (still) { talk[l].forEach(m => bubble(m[0], m[1], l)); badge.classList.add('read'); return; }
  for (const [k, t] of talk[l]) {
    if (k === 'out') { badge.classList.add('read'); const y = bubble('ty'); await wait(850); y.remove(); if (!ok()) return; }
    bubble(k, t, l); await wait(k === 'in' ? 900 : 1300); if (!ok()) return;
  }
  await wait(3200); while (document.hidden || scrollY > innerHeight) { await wait(1000); if (!ok()) return; }
  if (ok() && auto) { const ks = Object.keys(talk); play(ks[(ks.indexOf(l) + 1) % ks.length], true); }
}
$('#langs').onclick = e => e.target.dataset.l && play(e.target.dataset.l, false);

/* Hero: drifting messages that move away from the pointer */
function field() {
  const c = $('#bg'), x = c.getContext('2d'), hero = $('.hero'); let W, H, P = [], on = true, mx = -999, my = -999;
  const size = () => { const r = Math.min(2, devicePixelRatio); W = hero.clientWidth; H = hero.clientHeight; c.width = W * r; c.height = H * r; x.setTransform(r, 0, 0, r, 0, 0); P = Array.from({ length: Math.min(80, W * H / 15000 | 0) }, (_, i) => ({ x: Math.random() * W, y: Math.random() * H, r: 1.5 + Math.random() ** 3 * 9, a: .16 + Math.random() * .4, vx: .12 + Math.random() * .4, vy: (Math.random() - .5) * .16, red: i % 13 === 0 })); draw(); };
  function draw() {
    x.clearRect(0, 0, W, H); x.setLineDash([3, 6]); x.strokeStyle = 'rgba(239,232,222,.3)';
    for (let i = 0; i < P.length; i++) { const p = P[i]; for (let j = i + 1; j < P.length; j++) { const q = P[j], d = Math.hypot(p.x - q.x, p.y - q.y); if (d < 125) { x.globalAlpha = 1 - d / 125; x.beginPath(); x.moveTo(p.x, p.y); x.lineTo(q.x, q.y); x.stroke(); } } }
    for (const p of P) { x.globalAlpha = p.red ? 1 : p.a; x.fillStyle = p.red ? '#D21624' : '#EFE8DE'; x.beginPath(); x.arc(p.x, p.y, p.red ? 6 : p.r, 0, 7); x.fill(); }
    x.globalAlpha = 1;
  }
  (function tick() { if (on && !still) { for (const p of P) { const dx = p.x - mx, dy = p.y - my, d = Math.hypot(dx, dy) || 1; if (d < 150) { p.x += dx / d * (150 - d) * .06; p.y += dy / d * (150 - d) * .06; } p.x += p.vx; p.y += p.vy; if (p.x > W + 20) p.x = -20; if (p.y < -20) p.y = H + 20; if (p.y > H + 20) p.y = -20; } draw(); } requestAnimationFrame(tick); })();
  size(); let w0 = innerWidth; addEventListener('resize', () => { if (innerWidth !== w0) { w0 = innerWidth; size(); } }); whileSeen(hero, v => on = v, 0);
  const ph = $('.phone>div');
  hero.addEventListener('pointermove', e => { if (e.pointerType !== 'mouse' || still) return; mx = e.clientX; my = e.clientY + scrollY; ph.style.setProperty('--ry', (e.clientX / innerWidth - .5) * 18 + 'deg'); ph.style.setProperty('--rx', (.5 - e.clientY / innerHeight) * 14 + 'deg'); });
  hero.addEventListener('pointerleave', () => mx = -999);
}

/* Marquee */
{ const m = $('#mq'); const k = [...m.children].map(n => { const c = n.cloneNode(true); c.setAttribute('aria-hidden', 'true'); return c; }); m.append(...k); }

/* Statement fills in as you read; work cards settle back as the next arrives */
const say = $('#say'); say.innerHTML = say.textContent.split(' ').map(w => `<span>${w}</span>`).join(' ');
const words = $$('span', say), cards = $$('.card'), wide = matchMedia('(min-width:861px)');
function onScroll() {
  const r = say.getBoundingClientRect(), p = (innerHeight * .86 - r.top) / (r.height + innerHeight * .22);
  words.forEach((w, i) => w.classList.toggle('on', still || i / words.length < p));
  cards.forEach((c, i) => { const n = cards[i + 1]; if (!n || !wide.matches || still) return c.style.scale = ''; const q = 1 - Math.min(1, Math.max(0, (n.getBoundingClientRect().top - 84) / innerHeight)); c.style.scale = 1 - q * .045; });
}
let tk = false; addEventListener('scroll', () => { if (!tk) { tk = true; requestAnimationFrame(() => { onScroll(); tk = false; }); } }, { passive: true }); onScroll();

/* Sync demo */
{ const box = $('#sync'), pk = $('#pk'), sides = $$('.sys', box); let busy = 0;
  const set = (s, i) => $$('button', s).forEach((b, j) => b.setAttribute('aria-pressed', i === j));
  sides.forEach(s => set(s, 1));
  async function change(side, i) { const me = ++busy, o = sides[1 - side], a = $$('button', sides[side])[i], b = $$('button', o)[i]; set(sides[side], i);
    if (!still) { const R = box.getBoundingClientRect(), k = R.width / box.offsetWidth, A = a.getBoundingClientRect(), y = (A.y - R.y) / k + 14, xa = side ? (A.x - R.x) / k - 20 : (A.right - R.x) / k + 2, B = b.getBoundingClientRect(), xb = side ? (B.right - R.x) / k + 2 : (B.x - R.x) / k - 20;
      await pk.animate([{ transform: `translate(${xa}px,${y}px)`, opacity: 1 }, { transform: `translate(${xb}px,${y}px)`, opacity: 1 }], { duration: 480, easing: 'ease-in-out' }).finished; }
    if (me === busy) set(o, i); }
  let touched = false, seen = false, i = 1; sides.forEach((s, k) => $$('button', s).forEach((b, j) => b.onclick = () => { touched = true; change(k, j); }));
  whileSeen(box, v => seen = v); if (!still) setInterval(() => { if (seen && !touched && !document.hidden) { i = (i + 1) % 4; change(i % 2, i); } }, 2200); }

/* Migration: scatter to grid */
{ const c = $('#mig'), x = c.getContext('2d'), N = 530; let W, H, P, t0 = 0, on = false;
  const size = () => { const r = Math.min(2, devicePixelRatio); W = c.clientWidth; H = c.clientHeight; c.width = W * r; c.height = H * r; x.setTransform(r, 0, 0, r, 0, 0); const s = Math.sqrt(W * H / N) * .97, cols = Math.floor(W / s); P = Array.from({ length: N }, (_, i) => ({ sx: Math.random() * W, sy: Math.random() * H, gx: (i % cols + .5) * W / cols, gy: ((i / cols | 0) + .5) * H / Math.ceil(N / cols), r: s * .3, q: .5 + Math.random() * 1.1, bad: Math.random() < .22, d: (i % cols) / cols * 900 + Math.random() * 500 })); };
  function draw(now) { const t = still ? 1e5 : now - t0; x.clearRect(0, 0, W, H);
    for (const p of P) { const k = Math.min(1, Math.max(0, (t - 500 - p.d) / 1000)), e = k < .5 ? 4 * k ** 3 : 1 - (-2 * k + 2) ** 3 / 2, w = (1 - e) * 5; x.fillStyle = p.bad && e < .9 ? '#D21624' : '#1664B0'; x.beginPath(); x.arc(p.sx + (p.gx - p.sx) * e + Math.sin(now / 700 + p.d) * w, p.sy + (p.gy - p.sy) * e + Math.cos(now / 800 + p.d) * w, Math.max(1, p.r * (p.q + (1 - p.q) * e)), 0, 7); x.fill(); }
    if (on && t < 2700) requestAnimationFrame(draw); }
  const go = () => { P.forEach(p => { p.sx = Math.random() * W; p.sy = Math.random() * H; }); t0 = performance.now(); requestAnimationFrame(draw); };
  size(); whileSeen(c, v => { const was = on; on = v; if (v && !was) go(); }, .4); $('#again').onclick = go; let w1 = innerWidth; addEventListener('resize', () => { if (innerWidth !== w1) { w1 = innerWidth; size(); t0 = -1e5; draw(performance.now()); } }); }

/* Small loops, only while visible */
function loop(el, items, ms, step) { let i = 0, on = false; step(0); if (still) return; whileSeen(el, v => on = v); setInterval(() => { if (on && !document.hidden) { i = (i + 1) % items; step(i); } }, ms); }
{ const r = $$('#route div'); loop($('#route'), r.length, 1500, i => r.forEach((d, j) => d.classList.toggle('on', i === j)));
  const p = $$('#pipe li'); loop($('#pipe'), p.length + 1, 1000, i => p.forEach((d, j) => { d.classList.toggle('on', still || j <= i); d.classList.toggle('now', !still && j === i); }));
  loop($('#br'), 2, 3500, i => $('#br').classList.toggle('alt', !!i));
  const h = $('#hey span'), g = ['Merhaba', 'مرحبا', 'Hello', 'Hallo']; loop($('#hey'), g.length, 2600, i => { if (h.textContent === g[i]) return; h.classList.add('sw'); setTimeout(() => { h.textContent = g[i]; h.classList.remove('sw'); }, 380); }); }

/* On touch screens the service cards turn red as they pass the middle */
if (matchMedia('(hover:none)').matches) { const o = new IntersectionObserver(es => es.forEach(e => e.target.classList.toggle('hit', e.isIntersecting)), { rootMargin: '-46% 0px -46% 0px' }); $$('.fan article').forEach(a => o.observe(a)); }

/* Code tabs */
{ const t = $$('.tabs button'), pick = b => t.forEach(o => { const s = o === b; o.setAttribute('aria-selected', s); o.tabIndex = s ? 0 : -1; $('#' + o.getAttribute('aria-controls')).hidden = !s; });
  t.forEach((b, i) => { b.onclick = () => pick(b); b.onkeydown = e => { const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (d) { const n = t[(i + d + t.length) % t.length]; pick(n); n.focus(); } }; }); }

field(); intro().then(() => play('ar', true));
