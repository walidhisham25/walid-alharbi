const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const root = document.documentElement, still = matchMedia('(prefers-reduced-motion:reduce)').matches;
const wait = ms => new Promise(r => setTimeout(r, ms));
const whileSeen = (el, fn, t = .25) => new IntersectionObserver(e => fn(e[0].isIntersecting), { threshold: t }).observe(el);
const press = (bs, on) => bs.forEach(b => b.setAttribute('aria-pressed', b === on));
requestAnimationFrame(() => root.classList.add('go')); setTimeout(() => root.classList.add('go'), 300);

/* Hero: strands of conversation. They bend away from the pointer; one of them is the patient. */
{ const c = $('#bg'), x = c.getContext('2d'), h = $('.hero'); let W, H, on = true, mx = -1e4, my = 0, px = -1e4, py = 0;
  const size = () => { const r = Math.min(2, devicePixelRatio); W = h.clientWidth; H = h.clientHeight; c.width = W * r; c.height = H * r; x.setTransform(r, 0, 0, r, 0, 0); };
  const N = 26, yAt = (i, X, t) => { const k = i / (N - 1), u = X / W; let y = H * (.1 + k * .86) + Math.sin(u * 5 + t * .35 + i * .42) * H * .055 * (1 - Math.abs(k - .5)) + Math.sin(u * 11 - t * .5 + i * .9) * 7; const dx = X - px, dy = y - py, d = Math.hypot(dx, dy); if (d < 190) y += (dy < 0 ? -1 : 1) * (1 - d / 190) ** 2 * 58; return y; };
  function draw(ms) { const t = ms / 1000; px += (mx - px) * .12; py += (my - py) * .12; x.clearRect(0, 0, W, H);
    for (let i = 0; i < N; i++) { const me = i === 10; x.beginPath(); for (let X = -10; X <= W + 14; X += 14) { const y = yAt(i, X, t); X < 0 ? x.moveTo(X, y) : x.lineTo(X, y); }
      x.strokeStyle = me ? '#FFB52E' : `rgba(156,195,245,${.07 + .13 * Math.sin(i / (N - 1) * Math.PI)})`; x.lineWidth = me ? 3 : 1.2; x.stroke();
      if (me || i % 3 === 2) { const X = ((t * (26 + i * 2) + i * 217) % (W + 80)) - 40; x.fillStyle = me ? '#FFB52E' : 'rgba(234,241,250,.75)'; x.beginPath(); x.arc(X, yAt(i, X, t), me ? 9 : 3.2, 0, 7); x.fill(); } } }
  size(); draw(4000); (function tick(t) { if (on && !still) draw(t + 4000); requestAnimationFrame(tick); })(0);
  addEventListener('resize', () => { size(); if (still) draw(4000); }); whileSeen(h, v => on = v, 0);
  h.addEventListener('pointermove', e => { if (px < -5e3) { px = e.clientX; py = e.clientY + scrollY; } mx = e.clientX; my = e.clientY + scrollY; }); h.addEventListener('pointerleave', () => { mx = px = -1e4; }); }

/* The thread that runs through the journey */
const thread = { len: 0 };
function layThread() { const box = $('.trip').getBoundingClientRect(), nodes = $$('[data-n]').map(n => { const r = n.getBoundingClientRect(); return { x: r.left - box.left + r.width / 2, y: r.top - box.top + r.height / 2, h: r.height }; }); let d;
  if (innerWidth <= 900) { d = `M23 0V${box.height}`; }
  else { d = `M${box.width * .72} 0`; let p = { x: box.width * .72, y: 0 }; for (const n of [...nodes, { x: box.width * .5, y: box.height }]) { const m = (p.y + n.y) / 2; d += ` C${p.x} ${m} ${n.x} ${m} ${n.x} ${n.y}`; p = n; } }
  $$('#thread path').forEach(e => e.setAttribute('d', d)); const l = $('#thread .l'); thread.len = l.getTotalLength(); thread.h = box.height; l.style.strokeDasharray = thread.len; pull(); }
function pull() { if (!thread.len) return; const l = $('#thread .l'), y = innerHeight * .62 - $('.trip').getBoundingClientRect().top; let a = 0, b = thread.len; if (y <= 0) b = 0; else if (y >= thread.h || still) a = b; else for (let i = 0; i < 16; i++) { const m = (a + b) / 2; l.getPointAtLength(m).y < y ? a = m : b = m; }
  l.style.strokeDashoffset = thread.len - b; const p = l.getPointAtLength(b), c = $('#thread circle'); c.setAttribute('cx', p.x); c.setAttribute('cy', p.y); c.style.opacity = b > 0 && b < thread.len ? 1 : 0; }

/* Dock: the time follows the story, and night turns to day */
const marks = $$('[data-t]'), dock = $('#dock');
function where() { let cur = marks[0]; for (const m of marks) if (m.getBoundingClientRect().top < innerHeight * .55) cur = m;
  if (dock.dataset.on !== cur.dataset.l) { dock.dataset.on = cur.dataset.l; $('b', dock).textContent = cur.dataset.t; $('span', dock).textContent = cur.dataset.l; }
  document.body.classList.toggle('day', cur.dataset.sky === 'day'); dock.style.setProperty('--p', scrollY / Math.max(1, root.scrollHeight - innerHeight)); pull(); }
let tk = false; addEventListener('scroll', () => { if (!tk) { tk = true; requestAnimationFrame(() => { where(); tk = false; }); } }, { passive: true });
new ResizeObserver(layThread).observe($('.trip')); addEventListener('load', layThread); layThread(); where();

/* Chat demo */
{ const talk = {
  ar: [['in', 'مرحبا، كم تكلفة زراعة الأسنان؟'], ['out', 'أهلاً نور. هل لديكِ صورة أشعة حديثة؟'], ['in', 'نعم، سأرسلها الآن'], ['out', 'ممتاز. حجزت لكِ استشارة غداً الساعة 11.'], ['sys', 'Passed to the Arabic-speaking team']],
  tr: [['in', 'Merhaba, implant fiyatı nedir?'], ['out', 'Merhaba Noor! Güncel bir röntgeniniz var mı?'], ['in', 'Evet, şimdi gönderiyorum'], ['out', 'Harika. Yarın 11.00 için görüşmenizi ayırdım.'], ['sys', 'Passed to the Turkish-speaking team']],
  en: [['in', 'Hi, how much are implants?'], ['out', 'Hello Noor! Do you have a recent X-ray?'], ['in', 'Yes, sending it now'], ['out', 'Great. Your consultation is booked for 11:00 tomorrow.'], ['sys', 'Passed to the English-speaking team']],
  de: [['in', 'Hallo, was kosten Implantate?'], ['out', 'Guten Tag, Noor! Haben Sie ein aktuelles Röntgenbild?'], ['in', 'Ja, ich schicke es jetzt'], ['out', 'Sehr gut. Ihre Beratung ist morgen um 11 Uhr gebucht.'], ['sys', 'Passed to the German-speaking team']] };
  const chat = $('#chat'), bs = $$('#langs button'); let run = 0, begun = false;
  const add = (k, t, l) => { const d = document.createElement('div'); d.className = 'm ' + k; if (k === 'out ty') d.innerHTML = '<i></i><i></i><i></i>'; else { d.textContent = t; if (k !== 'sys') { d.lang = l; d.dir = 'auto'; } } chat.append(d); return d; };
  async function play(l) { const me = ++run; press(bs, bs.find(b => b.dataset.l === l)); chat.textContent = ''; for (const [k, t] of talk[l]) { if (k === 'out' && !still) { const y = add('out ty'); await wait(800); y.remove(); if (me !== run) return; } add(k, t, l); if (!still) await wait(k === 'in' ? 800 : 1100); if (me !== run) return; } }
  bs.forEach(b => b.onclick = () => { begun = true; play(b.dataset.l); }); whileSeen(chat, v => { if (v && !begun) { begun = true; play('ar'); } }, .3); }

/* Sync demo */
{ const box = $('#sync'), pk = $('#pk'), sides = $$('.sys', box); let busy = 0, touched = false, seen = false, i = 1;
  const set = (s, n) => press($$('button', s), $$('button', s)[n]); sides.forEach(s => set(s, 1));
  async function change(k, n) { const me = ++busy, o = sides[1 - k]; set(sides[k], n); if (!still) { const R = box.getBoundingClientRect(), A = $$('button', sides[k])[n].getBoundingClientRect(), B = $$('button', o)[n].getBoundingClientRect(), y = A.y - R.y + A.height / 2 - 8, a = k ? A.x - R.x - 16 : A.right - R.x, b = k ? B.right - R.x : B.x - R.x - 16; await pk.animate([{ transform: `translate(${a}px,${y}px)`, opacity: 1 }, { transform: `translate(${b}px,${y}px)`, opacity: 1 }], { duration: 450, easing: 'ease-in-out' }).finished; } if (me === busy) set(o, n); }
  sides.forEach((s, k) => $$('button', s).forEach((b, n) => b.onclick = () => { touched = true; change(k, n); })); whileSeen(box, v => seen = v);
  if (!still) setInterval(() => { if (seen && !touched && !document.hidden) { i = (i + 1) % 4; change(i % 2, i); } }, 2200); }

/* Migration demo */
{ const c = $('#mig'), x = c.getContext('2d'), N = 530; let W, H, P, t0 = 0, on = false, q = 0;
  const size = () => { const r = Math.min(2, devicePixelRatio); W = c.clientWidth; H = c.clientHeight; c.width = W * r; c.height = H * r; x.setTransform(r, 0, 0, r, 0, 0); const cols = Math.round(Math.sqrt(N * W / H)), rows = Math.ceil(N / cols), s = Math.min(W / cols, H / rows); P = Array.from({ length: N }, (_, i) => ({ sx: Math.random() * W, sy: Math.random() * H, gx: (i % cols + .5) * W / cols, gy: ((i / cols | 0) + .5) * H / rows, r: s * .29, q: .5 + Math.random() * 1.2, bad: Math.random() < .24, d: (i % cols) / cols * 900 + Math.random() * 500 })); };
  function draw(now, id) { if (id !== q) return; const t = still ? 1e5 : now - t0; x.clearRect(0, 0, W, H); for (const p of P) { const k = Math.min(1, Math.max(0, (t - 500 - p.d) / 1000)), e = k < .5 ? 4 * k ** 3 : 1 - (-2 * k + 2) ** 3 / 2, w = (1 - e) * 5; x.fillStyle = p.bad ? (e < .9 ? '#5B79AB' : '#FFB52E') : (e < .9 ? '#9CC3F5' : '#FFB52E'); x.beginPath(); x.arc(p.sx + (p.gx - p.sx) * e + Math.sin(now / 700 + p.d) * w, p.sy + (p.gy - p.sy) * e + Math.cos(now / 800 + p.d) * w, Math.max(1, p.r * (p.q + (1 - p.q) * e)), 0, 7); x.fill(); } if (on && t < 2800) requestAnimationFrame(n => draw(n, id)); }
  const go = () => { P.forEach(p => { p.sx = Math.random() * W; p.sy = Math.random() * H; }); t0 = performance.now(); const id = ++q; requestAnimationFrame(n => draw(n, id)); };
  size(); whileSeen(c, v => { const w = on; on = v; if (v && !w) go(); }, .35); $('#again').onclick = go; let w0 = innerWidth; addEventListener('resize', () => { if (innerWidth !== w0) { w0 = innerWidth; size(); t0 = -1e5; draw(performance.now(), ++q); } }); }

/* Planning demo */
{ const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'], items = [[0, '14:20', 'Airport pickup', 'Driver told'], [0, '16:00', 'Hotel check-in', 'Hotel calendar'], [1, '10:00', 'Consultation', 'Doctor told'], [2, '09:00', 'Treatment', 'Clinic calendar'], [5, '11:00', 'Control visit', 'Doctor told'], [6, '18:30', 'Flight home', 'Driver told']], ul = $('#plan'), bs = $$('#arr button');
  const show = b => { press(bs, b); ul.innerHTML = items.map(([o, t, w, m], i) => `<li class="ch" style="animation-delay:${i * 60}ms"><b>${days[(+b.dataset.d + o) % 7]} ${t}</b><span>${w}</span><em>${m}</em></li>`).join(''); };
  bs.forEach(b => b.onclick = () => show(b)); show(bs[0]); }

/* Aftercare demo */
{ const box = $('#care'), bs = $$('#feel button'), ask = '<p><b>Day 21, automatic check-in</b>Hello Noor, how does your new smile feel today?</p>', out = { bad: ['It still hurts on the left side.', '<b>Nurse alerted now</b>With her treatment, her photos and this chat attached.'], good: ['I feel great, thank you!', '<b>Saved to her record</b>The next check-in is scheduled for day 30.'] };
  const show = b => { press(bs, b); const [r, a] = out[b.dataset.f]; box.innerHTML = `${ask}<p class="rep">${r}</p><p class="act">${a}</p>`; }; bs.forEach(b => b.onclick = () => show(b)); show(bs[0]); }

/* Admin agent demo */
{ const box = $('#log'), bs = $$('#ask button'), a = [['Checked 312 open leads in the CRM', '9 have had no reply for more than a day', '6 reassigned to agents who are online now', 'ok:3 need a manager. I sent them to you with the chat history.'], ['Compared phone, email and patient ID', '14 duplicates found', 'Merged 12 and kept every note and owner', 'ok:2 have different names, so I left them for you to decide.'], ['48 new leads, 41 answered', 'Slowest reply was 3 hours, on the French desk', '5 records were missing a country, now filled from the phone code', 'ok:Report sent to the manager at 18:00.']];
  const show = b => { press(bs, b); box.innerHTML = a[b.dataset.q].map((l, i) => { const k = l.startsWith('ok:'); return `<p class="${k ? 'ok' : ''}" style="animation-delay:${i * 380}ms">${k ? l.slice(3) : l}</p>`; }).join(''); }; bs.forEach(b => b.onclick = () => show(b)); show(bs[0]); }

/* Code tabs */
{ const t = $$('.tabs button'), pick = b => t.forEach(o => { const s = o === b; o.setAttribute('aria-selected', s); o.tabIndex = s ? 0 : -1; $('#' + o.getAttribute('aria-controls')).hidden = !s; }); t.forEach((b, i) => { b.onclick = () => pick(b); b.onkeydown = e => { const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (d) { const n = t[(i + d + t.length) % t.length]; pick(n); n.focus(); } }; }); }
