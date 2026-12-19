/* School Hero showcase: Preview (carousel of stills in a phone) and Demo app (live app). */
(function () {
  'use strict';
  const STILLS = [
    { src: 'stills/01-home.webp', title: '1 · Tap SOS', text: 'Hold SOS for 2 seconds. The office and nurse are alerted at once.' },
    { src: 'stills/02-alert.webp', title: '2 · Help is on the way', text: 'A quick check, then one tap to say what happened.' },
    { src: 'stills/03-guide.webp', title: '3 · Follow the guide', text: 'Clear steps with a live timer, like 30 minutes to reach a dentist.' },
    { src: 'stills/04-call.webp', title: '4 · Call 1122', text: 'A script to read to the operator, with the location filled in.' },
    { src: 'stills/05-report.webp', title: '5 · Incident logged', text: 'Every SOS becomes a report. Parents get an update the same day.' },
    { src: 'stills/06-class.webp', title: '6 · Know your class', text: 'Who has asthma, allergies or seizures, and where their medicine is.' },
    { src: 'stills/07-guides.webp', title: '7 · Guides', text: "Eight first-aid guides from the 'Be the Hero' lesson, with short videos." }
  ];
  const $ = (id) => document.getElementById(id);
  const track = $('track'), dots = $('dots'), stage = $('stage'), phone = $('phone');
  const demoFrame = $('demoFrame'), fs = $('fs'), fsFrame = $('fsFrame');
  const prevB = $('prev'), nextB = $('next');
  const isPhone = () => window.matchMedia('(max-width: 640px), (max-height: 560px) and (pointer: coarse)').matches;
  let i = 0, mode = 'preview', k = 1;

  /* ---------- build carousel ---------- */
  STILLS.forEach((s, n) => {
    const img = new Image(); img.src = s.src; img.alt = s.title.replace(/^\d+ · /, '') + ': ' + s.text; img.draggable = false;
    if (n) img.loading = 'lazy'; img.decoding = 'async';
    track.appendChild(img);
    const d = document.createElement('button');
    d.setAttribute('role', 'tab'); d.setAttribute('aria-label', `Screen ${n + 1}: ${s.title.replace(/^\d+ · /, '')}`);
    d.addEventListener('click', () => go(n));
    dots.appendChild(d);
  });
  function go(n) {
    i = Math.max(0, Math.min(STILLS.length - 1, n));
    track.style.transform = `translateX(${-i * 390}px)`;
    [...dots.children].forEach((d, j) => d.setAttribute('aria-selected', String(j === i)));
    $('capTitle').textContent = STILLS[i].title; $('capText').textContent = STILLS[i].text;
    prevB.disabled = i === 0; nextB.disabled = i === STILLS.length - 1;
  }
  prevB.addEventListener('click', () => go(i - 1));
  nextB.addEventListener('click', () => go(i + 1));
  document.addEventListener('keydown', (e) => {
    if (mode !== 'preview' || e.target.closest('input,textarea,select')) return;
    if (e.key === 'ArrowLeft') go(i - 1); if (e.key === 'ArrowRight') go(i + 1);
  });

  /* swipe / drag (distances are divided by the phone's scale) */
  let sx = 0, sy = 0, dx = 0, dragging = false, locked = null, t0 = 0;
  track.addEventListener('pointerdown', (e) => {
    if (mode !== 'preview' || (e.pointerType === 'mouse' && e.button !== 0)) return;
    dragging = true; locked = null; sx = e.clientX; sy = e.clientY; dx = 0; t0 = performance.now();
    try { track.setPointerCapture(e.pointerId); } catch (err) { /* synthetic pointer */ }
  });
  track.addEventListener('pointermove', (e) => {
    if (!dragging) return;
    const mx = e.clientX - sx, my = e.clientY - sy;
    if (locked === null && Math.abs(mx) + Math.abs(my) > 6) locked = Math.abs(mx) > Math.abs(my) ? 'x' : 'y';
    if (locked !== 'x') return;
    dx = mx / k;
    let off = -i * 390 + dx;
    if ((i === 0 && dx > 0) || (i === STILLS.length - 1 && dx < 0)) off = -i * 390 + dx * 0.35;
    track.classList.add('dragging'); track.style.transform = `translateX(${off}px)`;
  });
  const endDrag = () => {
    if (!dragging) return; dragging = false; track.classList.remove('dragging');
    const v = dx / Math.max(1, performance.now() - t0);
    if (locked === 'x' && (dx < -60 || v < -0.45)) go(i + 1);
    else if (locked === 'x' && (dx > 60 || v > 0.45)) go(i - 1);
    else go(i);
  };
  track.addEventListener('pointerup', endDrag); track.addEventListener('pointercancel', endDrag);

  /* ---------- modes ---------- */
  function setMode(m, fromHash) {
    if (m === 'demo' && isPhone()) { openFull(); m = 'preview'; }
    mode = m;
    $('tabPreview').setAttribute('aria-selected', String(m === 'preview'));
    $('tabDemo').setAttribute('aria-selected', String(m === 'demo'));
    stage.classList.toggle('demo', m === 'demo');
    track.hidden = m === 'demo';
    demoFrame.hidden = m !== 'demo';
    $('demoNote').hidden = m !== 'demo';
    $('hint').textContent = m === 'demo' ? 'This is the live app. Tap and hold just like on a phone.' : 'Swipe or use the arrows to see each screen.';
    if (m === 'demo' && !demoFrame.src) demoFrame.src = 'app/?framed=1';
    if (!fromHash) history.replaceState(null, '', m === 'demo' ? '#demo' : '#preview');
  }
  document.querySelectorAll('.mode').forEach((b) => b.addEventListener('click', () => setMode(b.dataset.mode)));

  function openFull() {
    if (!fsFrame.src) fsFrame.src = 'app/';
    fs.hidden = false; document.body.classList.add('fs-open');
  }
  $('fsClose').addEventListener('click', () => { fs.hidden = true; document.body.classList.remove('fs-open'); });

  /* ---------- fit the phone to the window ---------- */
  function fit() {
    const W = document.documentElement.clientWidth || window.innerWidth;
    const H = document.documentElement.clientHeight || window.innerHeight;
    if (W > 980) k = Math.min(1, (H - 206) / 872, (W * 0.52 - 150) / 418);
    else k = Math.min(1, (W - 32) / 418, (H * 0.8) / 872);
    k = Math.max(0.42, k);
    document.documentElement.style.setProperty('--k', k.toFixed(4));
  }
  window.addEventListener('resize', fit);
  fit();

  /* ---------- QR code (only once hosted) ---------- */
  window.addEventListener('load', () => {
    if (location.protocol !== 'https:' || !window.QRCode || window.innerWidth <= 980) return;
    try {
      new window.QRCode($('qr'), { text: location.href.split('#')[0], width: 184, height: 184, colorDark: '#1B1F3B', colorLight: '#ffffff', correctLevel: window.QRCode.CorrectLevel.M });
      $('qrBox').hidden = false;
    } catch (e) { /* leave it hidden */ }
  });

  go(0);
  setMode(location.hash === '#demo' ? 'demo' : 'preview', true);
})();
