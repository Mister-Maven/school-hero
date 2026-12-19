/* School Hero — functional concept demo.
   Everything runs in the browser. No alert, message or phone call is ever
   sent: the SOS, parent update and 1122 call are simulated. */
(function () {
  'use strict';
  const D = window.SH_DATA;
  const G = D.guides;
  const qs = new URLSearchParams(location.search);
  const STILL = qs.get('still');               // fixed screens for the preview carousel
  const FRAMED = qs.get('framed') === '1' || !!STILL;
  const KEY = 'schoolhero.demo.v1';
  const app = document.getElementById('app');
  const view = document.getElementById('view');
  const tabbar = document.getElementById('tabbar');
  if (FRAMED) app.classList.add('framed');

  /* ---------- clock (frozen at 9:41 for stills) ---------- */
  const FIXED = (() => { const d = new Date(); d.setHours(9, 41, 0, 0); return d.getTime(); })();
  const now = () => (STILL ? FIXED : Date.now());

  /* ---------- helpers ---------- */
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const ic = (name, cls = '') => `<i class="ic ic-${name} ${cls}"></i>`;
  const clock = (t) => { const d = new Date(t); let h = d.getHours(); const m = String(d.getMinutes()).padStart(2, '0'); const ap = h < 12 ? 'am' : 'pm'; h = h % 12 || 12; return `${h}:${m} ${ap}`; };
  const hm = (t) => { const d = new Date(t); return `${d.getHours() % 12 || 12}:${String(d.getMinutes()).padStart(2, '0')}`; };
  const mmss = (s) => { s = Math.max(0, Math.floor(s)); return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; };
  const student = (id) => D.students.find((s) => s.id === id);
  const firstName = (id) => { const s = student(id); return s ? s.full.split(' ')[0] : 'your child'; };
  const where = () => `${D.school.name}, ${D.school.block}, ${D.school.room}`;
  const ago = (t) => {
    const days = Math.floor((startOfDay(now()) - startOfDay(t)) / 864e5);
    if (days <= 0) return 'Today'; if (days === 1) return 'Yesterday'; if (days < 14) return `${days} days ago`;
    return `${Math.round(days / 7)} weeks ago`;
  };
  function startOfDay(t) { const d = new Date(t); d.setHours(0, 0, 0, 0); return d.getTime(); }
  const uid = () => Math.random().toString(36).slice(2, 9);

  /* ---------- state ---------- */
  function seed() {
    const incidents = D.seedIncidents.map((s, i) => {
      const d = new Date(now()); d.setDate(d.getDate() - s.daysAgo); d.setHours(s.hour, s.min, 0, 0);
      const t = d.getTime(); const g = G[s.type];
      const steps = g.steps.map((_, j) => t + (j + 1) * 60000);
      return { id: 'seed' + i, type: s.type, student: s.student, startedAt: t, alertAt: t, steps, endedAt: t + s.mins * 60000,
        calledAt: null, parentAt: t + (s.mins + 5) * 60000, notes: s.note || '', check: { safe: true, awake: true, breathing: true }, seen: true };
    });
    const kit = {}; D.kit.forEach((k) => { kit[k.id] = k.low; });
    return { incidents, kit, active: null };
  }
  function load() {
    if (STILL) return seed();
    try { const raw = localStorage.getItem(KEY); if (raw) { const s = JSON.parse(raw); if (s && s.incidents && s.kit) return s; } } catch (e) { /* private mode */ }
    return seed();
  }
  let S = load();
  function save() { if (STILL) return; try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { /* ignore */ } }

  function newIncident(type, alerted) {
    const t = now();
    return { id: uid(), type: type || null, student: '', startedAt: t, alertAt: alerted ? t : null, ackAt: null,
      guideAt: type ? t : null, steps: type ? G[type].steps.map(() => null) : [], check: {}, calledAt: null, callSecs: 0,
      puffs: 0, lastPuff: null, endedAt: null, parentAt: null, notes: '' };
  }
  function setType(a, type) {
    if (a.type === type) return;
    a.type = type; a.guideAt = now(); a.steps = G[type].steps.map(() => null); a.puffs = 0; a.lastPuff = null;
  }

  /* ---------- still-mode fixtures (match the deck screens) ---------- */
  if (STILL) {
    const t0 = FIXED - 106000; // 28:14 left of the 30:00 dentist window
    if (['alert', 'guide', 'call'].includes(STILL)) {
      S.active = newIncident(null, true); S.active.startedAt = S.active.alertAt = t0;
      S.active.check = { safe: true, awake: true, breathing: true };
      if (STILL === 'alert') { S.active.check = {}; S.active.pick = 'tooth'; }
      else { setType(S.active, 'tooth'); S.active.guideAt = t0; S.active.steps = [t0 + 40000, t0 + 80000, null, null]; }
    }
    if (STILL === 'report') {
      const t = FIXED - 9 * 60000;
      S.incidents.unshift({ id: 'still', type: 'tooth', student: 'zt', startedAt: t, alertAt: t, guideAt: t + 20000,
        steps: [t + 60000, t + 110000, t + 170000, t + 400000], check: { safe: true, awake: true, breathing: true },
        calledAt: t + 230000, callSecs: 95, endedAt: FIXED - 60000, parentAt: FIXED, notes: '', seen: false });
    }
  }

  /* ---------- toast + sheet ---------- */
  let toastT;
  function toast(msg) {
    const el = document.getElementById('toast'); el.textContent = msg; el.classList.add('show');
    clearTimeout(toastT); toastT = setTimeout(() => el.classList.remove('show'), 2600);
  }
  function sheet(html) {
    const el = document.getElementById('sheet');
    el.innerHTML = `<div class="panel" role="dialog" aria-modal="true"><div class="grab"></div>${html}</div>`;
    el.hidden = false;
  }
  function closeSheet() { const el = document.getElementById('sheet'); el.hidden = true; el.innerHTML = ''; }
  document.getElementById('sheet').addEventListener('click', (e) => { if (e.target.id === 'sheet') closeSheet(); });

  /* ---------- screens ---------- */
  const xBtn = (act, label) => `<button class="x-btn" data-act="${act}" aria-label="${label}"><svg viewBox="0 0 16 16"><path d="M3 3l10 10M13 3L3 13"/></svg></button>`;

  function home() {
    const h = new Date(now()).getHours();
    const greet = h < 12 ? 'Good morning,' : h < 17 ? 'Good afternoon,' : 'Good evening,';
    const tiles = D.homeTiles.map((k) => `<button class="tile" data-act="tile" data-type="${k}">${ic(G[k].icon)}<span>${G[k].short}</span></button>`).join('');
    return `<section class="screen">
      <p class="greet">${greet}</p>
      <h1 class="teacher">${D.teacher.name}</h1>
      <p class="klass">${D.teacher.klass}&nbsp; &bull; &nbsp;${D.school.room}</p>
      <div class="sos-wrap">
        <div class="sos" id="sos" role="button" tabindex="0" aria-label="SOS. Hold for 2 seconds to alert the office and nurse">
          <div class="core">SOS</div>
          <svg viewBox="0 0 100 100"><circle cx="50" cy="50" r="46" pathLength="100"/></svg>
        </div>
        <p class="sos-hint" id="sosHint">Hold 2 sec to alert office + nurse</p>
      </div>
      <div class="tiles">${tiles}</div>
    </section>`;
  }

  function alertScreen() {
    const a = S.active;
    const chips = [['safe', 'Area safe'], ['awake', 'Awake'], ['breathing', 'Breathing']]
      .map(([k, l]) => `<button class="chip ${a.check[k] ? 'on' : ''}" data-act="check" data-k="${k}" aria-pressed="${!!a.check[k]}"><span class="tick"></span>${l}</button>`).join('');
    const list = D.alertOrder.map((k) => {
      const g = G[k]; const sel = (a.pick || a.type) === k;
      return `<button class="${sel ? 'sel' : ''}" data-act="pick" data-type="${k}">${ic(g.icon, k === 'asthma' ? 'c-blue' : '')}<span>${g.listName}</span></button>`;
    }).join('');
    const ack = a.ackAt ? `<div class="ack">${ic('nurse')}School nurse is on the way</div>` : '';
    return `<section class="screen">
      <div class="alert-card" id="alertCard">
        <div class="kicker">ALERT SENT</div>
        <h2>Help is on the way</h2>
        <p class="meta">Office + Nurse notified&nbsp; &bull; &nbsp;${D.school.room}</p>
        ${STILL ? '' : `<span class="time">${hm(a.alertAt)}</span>`}
        ${ack}
      </div>
      <div class="check-row" aria-label="Quick check">${chips}</div>
      <h2 class="h-what">What happened?</h2>
      <div class="pick">${list}</div>
    </section>`;
  }

  function timerCard(g, a) {
    const t = g.timer; const el = (now() - (a.guideAt || a.startedAt)) / 1000;
    let big, lbl, tone = '', extra = '';
    if (t.kind === 'down') {
      const left = t.secs - el; big = mmss(left);
      if (left <= 0) { lbl = t.done; tone = t.doneTone; } else lbl = t.label;
    } else if (t.kind === 'up') {
      big = mmss(el); lbl = t.label;
      const warn = t.warnStep != null ? !!a.steps[t.warnStep] : (g === G.allergy ? !!a.steps[1] : el >= t.warnAt);
      if (warn) { tone = 'bad'; lbl = t.warn; }
    } else {
      big = `${a.puffs}/${t.max}`;
      const since = a.lastPuff ? (now() - a.lastPuff) / 1000 : Infinity;
      if (a.puffs >= t.max) { tone = 'bad'; lbl = 'No better? Call 1122'; }
      else if (!a.lastPuff) lbl = 'puffs. Tap after each one';
      else if (since < t.gap) lbl = `puffs. Next in ${mmss(t.gap - since)}`;
      else lbl = 'puffs. Give the next puff';
      extra = `<button class="puff-btn" data-act="puff" ${a.puffs >= t.max ? 'disabled' : ''}>+1<br>puff</button>`;
    }
    return { big, lbl, tone, extra };
  }

  function guideScreen(type) {
    const a = S.active; const g = G[type];
    const tc = timerCard(g, a);
    const firstOpen = a.steps.findIndex((s) => !s);
    const steps = g.steps.map((s, i) => `<button class="step ${a.steps[i] ? 'done' : ''} ${i === firstOpen ? 'now' : ''}" data-act="step" data-i="${i}" aria-pressed="${!!a.steps[i]}"><span class="ck"></span><span>${esc(s)}</span></button>`).join('');
    const banners = [];
    if (!a.alertAt) banners.push(`<div class="banner red"><span>Office and nurse <b>not alerted</b> yet.</span><button data-act="send-sos">Alert</button></div>`);
    if (g.group === 'critical') banners.push(`<div class="banner red"><span><b>Act now.</b> Send someone to call 1122. Stay with the student.</span><button data-act="go-call">1122</button></div>`);
    const allDone = firstOpen === -1;
    return `<section class="screen with-cta">
      <div class="title-row"><h1 class="h-screen">${g.title}</h1>${STILL ? '' : xBtn('end', 'End emergency')}</div>
      ${STILL ? '' : banners.join('')}
      <div class="timer ${tc.tone}" id="timer">${ic('stopwatch')}<div><div class="big" id="tBig">${tc.big}</div><div class="lbl" id="tLbl">${tc.lbl}</div></div>${tc.extra}</div>
      <div class="steps">${steps}</div>
      ${STILL ? '' : `<div class="rules"><div class="rule never"><b>NEVER</b>${esc(g.never)}</div><div class="rule call"><b>CALL 1122</b>${esc(g.callIf)}</div></div>`}
      <div class="cta-wrap">
        <button class="cta" data-act="${allDone ? 'go-call' : 'next'}">${allDone ? 'Next: call 1122' : 'Next step'}</button>
        ${allDone && !STILL ? '<button class="text-link" data-act="finish">Help not needed? Finish and log it</button>' : ''}
      </div>
    </section>`;
  }

  function howText(a, g) {
    const c = a.check;
    return { ready: !!(c.awake && c.breathing), text: `Awake &bull; Breathing &bull; ${esc(g ? g.how : 'Hurt')}` };
  }

  function callScreen() {
    const a = S.active; const g = a.type ? G[a.type] : null;
    const how = howText(a, g);
    const howBody = how.ready
      ? `<div class="v">${how.text}</div>`
      : `<div class="chips">${[['awake', 'Awake?'], ['breathing', 'Breathing?']].map(([k, l]) => `<button class="chip ${a.check[k] ? 'on' : ''}" data-act="check" data-k="${k}"><span class="tick"></span>${l}</button>`).join('')}</div>`;
    return `<section class="screen with-cta">
      <div class="title-row"><h1 class="h-screen">Call Rescue 1122</h1>${STILL ? '' : xBtn('back-guide', 'Back to guide')}</div>
      <p class="sub">Read this to the operator</p>
      <div class="script">
        <div class="sc"><div class="row"><span class="k c-red">WHERE</span><span class="src">auto-filled</span></div><div class="v">${esc(where())}</div></div>
        <div class="sc"><div class="row"><span class="k c-blue">WHAT</span><span class="src">from guide</span></div>
          ${g ? `<div class="v">${esc(g.what)}</div>` : `<button class="v muted" data-act="nav" data-to="#/alert">Not chosen yet. Tap to pick</button>`}</div>
        <div class="sc"><div class="row"><span class="k c-purple">WHO</span></div><div class="v">1 student, about ${D.teacher.age} years old</div></div>
        <div class="sc"><div class="row"><span class="k c-teal">HOW</span>${how.ready ? '' : '<span class="src">tap to check</span>'}</div>${howBody}</div>
      </div>
      <div class="cta-wrap has-note">
        <button class="cta teal lead" data-act="call">${ic('phone')}Call 1122 now</button>
        <p class="cta-note">Stay on the line until told</p>
        ${STILL ? '' : '<button class="text-link" data-act="finish">Help not needed? Finish and log it</button>'}
      </div>
    </section>`;
  }

  function timeline(inc) {
    const g = G[inc.type]; const ev = [];
    if (inc.alertAt) ev.push([inc.alertAt, 'SOS sent. Office + nurse notified']);
    if (inc.guideAt) ev.push([inc.guideAt, `Guide opened: ${g.title}`]);
    inc.steps.forEach((t, i) => { if (t) ev.push([t, g.steps[i]]); });
    if (inc.calledAt) ev.push([inc.calledAt, `Rescue 1122 called (${mmss(inc.callSecs || 0)})`]);
    if (inc.endedAt) ev.push([inc.endedAt, 'Incident closed']);
    ev.sort((x, y) => x[0] - y[0]);
    return ev.map(([t, s]) => `<li><time>${hm(t)}</time><span>${esc(s)}</span></li>`).join('');
  }
  function parentMsg(inc) {
    const g = G[inc.type]; const name = firstName(inc.student);
    const what = { tooth: 'a knocked-out tooth', burn: 'a small burn', bleeding: 'a cut that bled', choking: 'a choking episode', asthma: 'an asthma attack', nosebleed: 'a nosebleed', allergy: 'an allergic reaction', seizure: 'a seizure' }[inc.type] || g.title.toLowerCase();
    return `Assalam o Alaikum. Today at ${clock(inc.startedAt)}, ${name} had ${what} at school. ${D.teacher.name} gave first aid${inc.calledAt ? ' and Rescue 1122 was called' : ''}. Please contact the school office if you have any questions.`;
  }

  function reportScreen(id) {
    const inc = S.incidents.find((i) => i.id === id);
    if (!inc) return notFound();
    if (!inc.seen && !STILL) { inc.seen = true; save(); updateDot(); }
    const g = G[inc.type];
    const opts = ['<option value="">Pick the student…</option>'].concat(D.students.map((s) => `<option value="${s.id}" ${inc.student === s.id ? 'selected' : ''}>${esc(s.full)}${s.cond ? ` (${esc(s.cond)})` : ''}</option>`)).join('');
    const dur = inc.endedAt ? mmss((inc.endedAt - inc.startedAt) / 1000) : '—';
    const parent = inc.parentAt
      ? `<div class="sent-line"><span class="tick"></span>Sent to parent at ${clock(inc.parentAt)}</div>`
      : `<button class="btn2" data-act="send-parent" data-id="${inc.id}" ${inc.student ? '' : 'disabled style="opacity:.45"'}>Send update to parent</button>${inc.student ? '' : '<p class="disclaimer" style="margin-top:8px">Pick the student first</p>'}`;
    return `<section class="screen">
      <div class="title-row"><div></div>${STILL ? '' : xBtn('nav-incidents', 'Close report')}</div>
      <div class="done-hero"><span class="badge"></span><div><h1 class="h-screen" style="margin:0">Incident logged</h1><p class="sub" style="margin:0">Every SOS becomes a report</p></div></div>
      <div class="card"><h3>DETAILS</h3>
        <div class="kv"><span>What</span><span>${esc(g.title)}</span></div>
        <div class="kv"><span>Where</span><span>${esc(D.school.room)}, ${esc(D.school.block)}</span></div>
        <div class="kv"><span>When</span><span>${ago(inc.startedAt)}, ${clock(inc.startedAt)}</span></div>
        <div class="kv"><span>Rescue 1122</span><span>${inc.calledAt ? 'Called at ' + clock(inc.calledAt) : 'Not needed'}</span></div>
        <div class="kv"><span>Duration</span><span>${dur}</span></div>
      </div>
      <div class="card"><h3>STUDENT</h3><select class="select" data-act-change="student" data-id="${inc.id}" aria-label="Student">${opts}</select></div>
      <div class="card"><h3>TIMELINE</h3><ul class="timeline">${timeline(inc)}</ul></div>
      <div class="card"><h3>PARENT UPDATE</h3><div class="msg">${esc(parentMsg(inc))}</div>${parent}</div>
      <div class="card"><h3>NOTES</h3><textarea class="note" data-act-input="notes" data-id="${inc.id}" placeholder="Anything else to record?">${esc(inc.notes)}</textarea></div>
      <button class="btn2" style="margin-top:16px" data-act="nav-incidents">Done</button>
      <p class="disclaimer">Demo: messages are not really sent.</p>
    </section>`;
  }

  function guidesScreen() {
    const row = (k) => { const g = G[k]; return `<a class="row-card" href="#/learn/${k}"><span class="bub bg-${g.color}">${ic(g.icon)}</span><span><span class="t">${g.title}</span><span class="s" style="display:block">${esc(g.steps[0])}</span></span><span class="chev"></span></a>`; };
    return `<section class="screen">
      <h1 class="h-screen">Guides</h1>
      <p class="sub">From our 'Be the Hero' lesson. Check, call, care.</p>
      <div class="sec red">Act in seconds</div>
      ${D.guideOrder.critical.map(row).join('')}
      <div class="sec">Everyday injuries</div>
      ${D.guideOrder.everyday.map(row).join('')}
      <div class="sec">Myth buster</div>
      <a class="myth-card" href="#/myths">${ic('bulb')}<span><span class="t">Burns: water, not butter</span><span class="s" style="display:block">Why butter, toothpaste and ice make it worse</span></span><span class="chev" style="margin-left:auto"></span></a>
      <p class="disclaimer" style="margin-top:20px">Guides to be signed off by a certified first-aid trainer and a dentist before the pilot.</p>
    </section>`;
  }

  function learnScreen(k) {
    const g = G[k]; if (!g) return notFound();
    const yt = `https://www.youtube.com/watch?v=${g.video.id}`;
    return `<section class="screen with-cta">
      <div class="title-row"><div></div>${xBtn('nav-guides', 'Back to guides')}</div>
      <div class="learn-head soft-${g.color}"><span class="bub bg-${g.color}">${ic(g.icon)}</span><h2>${g.title}</h2>
        <a class="play" href="${yt}" target="_blank" rel="noopener" aria-label="Watch video">${ic('play')}</a></div>
      <ol class="nsteps">${g.steps.map((s, i) => `<li><i class="bg-${g.color}">${i + 1}</i><span>${esc(s)}</span></li>`).join('')}</ol>
      <div class="rules"><div class="rule never"><b>NEVER</b>${esc(g.never)}</div><div class="rule call"><b>CALL 1122</b>${esc(g.callIf)}</div></div>
      <a class="video-link" href="${yt}" target="_blank" rel="noopener">${ic('play')}Watch the short guide · ${esc(g.video.by)}</a>
      ${g.myth ? `<a class="myth-card" href="#/myths" style="margin-top:12px">${ic('bulb')}<span><span class="t">Why water, not butter?</span><span class="s" style="display:block">The burns myth buster</span></span></a>` : ''}
      <div class="cta-wrap"><button class="cta red" data-act="start-guide" data-type="${k}">Start emergency guide</button></div>
    </section>`;
  }

  function mythsScreen() {
    const m = D.myths;
    const card = (c, tone, tag) => `<div class="mcard soft-${tone}"><span class="bub bg-${tone}">${ic(c.icon)}</span><div><div class="tag c-${tone}">${tag}</div><h3>${esc(c.title)}</h3><ul>${c.points.map((p) => `<li>${esc(p)}</li>`).join('')}</ul></div></div>`;
    return `<section class="screen">
      <div class="title-row"><h1 class="h-screen">Burns: why water</h1>${xBtn('nav-guides', 'Back to guides')}</div>
      <p class="sub">${esc(m.lead)}</p>
      ${card(m.do, 'teal', 'DO')}
      ${m.dont.map((c) => card(c, 'red', "DON'T")).join('')}
      <div class="remember"><b>Easy to remember:</b> ${esc(m.remember)}</div>
      <a class="video-link" href="https://www.youtube.com/watch?v=${m.video}" target="_blank" rel="noopener" style="margin-top:14px">${ic('play')}Watch the myths video</a>
    </section>`;
  }

  function incidentsScreen() {
    const lowN = D.kit.filter((k) => S.kit[k.id]).length;
    const rows = S.incidents.map((inc) => {
      const g = G[inc.type]; const s = student(inc.student);
      const tags = (inc.seen ? '' : '<span class="pill-tag new">NEW</span>') + (inc.calledAt ? '<span class="pill-tag called">1122</span>' : '');
      return `<a class="row-card" href="#/report/${inc.id}"><span class="bub bg-${g.color}">${ic(g.icon)}</span><span style="min-width:0"><span class="t">${g.title}${s ? ' · ' + esc(s.name) : ''}${tags}</span><span class="s" style="display:block">${ago(inc.startedAt)}, ${clock(inc.startedAt)} · ${inc.parentAt ? 'Parent told' : 'Parent not told yet'}</span></span><span class="chev"></span></a>`;
    }).join('');
    return `<section class="screen">
      <h1 class="h-screen">Incidents</h1>
      <p class="sub">${D.teacher.klass} · this term</p>
      <div class="sec">Reminders</div>
      ${lowN ? `<a class="row-card" href="#/kit"><span class="bub bg-yellow">${ic('medkit')}</span><span><span class="t">First-aid kit: ${lowN} item${lowN > 1 ? 's' : ''} low</span><span class="s" style="display:block">${D.kit.filter((k) => S.kit[k.id]).map((k) => k.name).join(', ')}</span></span><span class="chev"></span></a>` : ''}
      <button class="row-card" data-act="drill"><span class="bub bg-teal">${ic('school')}</span><span><span class="t">Next drill in 12 days</span><span class="s" style="display:block">Fire + first aid, Term 2</span></span><span class="chev"></span></button>
      <div class="sec">This term · ${S.incidents.length} incidents</div>
      ${rows}
      <p class="disclaimer">All parents told the same day.</p>
    </section>`;
  }

  function classScreen() {
    const lowN = D.kit.filter((k) => S.kit[k.id]).length;
    const med = D.students.filter((s) => s.cond);
    const others = D.students.length - med.length;
    const studs = med.map((s) => `<button class="stud-row" data-act="student" data-id="${s.id}"><span class="av ${s.tone}">${s.name.replace(/[^A-Z]/g, '')}</span><span style="min-width:0"><span class="nm" style="display:block">${esc(s.name)}</span><span class="md" style="display:block">${esc(s.med)}</span></span><span class="cpill ${s.tone}">${esc(s.cond)}</span></button>`).join('');
    const contacts = D.contacts.map((c) => `<div class="contact"><span class="bub bg-${c.tone}">${ic(c.icon)}</span><span><span class="nm" style="display:block">${esc(c.name)}</span><span class="md" style="display:block">${esc(c.sub)}</span></span><span class="num">${esc(c.num)}</span></div>`).join('');
    return `<section class="screen">
      <h1 class="h-screen">${D.teacher.klass} &bull; Medical alerts</h1>
      <p class="sub">${D.teacher.name} · ${D.school.room}</p>
      <div class="stud">${studs}</div>
      <p class="disclaimer" style="text-align:left;margin:8px 4px 0">${others} other students: no medical alerts. Medical info is shown by role only.</p>
      <div class="stats">
        <a class="stat" href="#/incidents"><span class="h">Incidents</span><span class="n c-red">${S.incidents.length}</span><span class="u">this term</span><span class="f">All parents told same day</span></a>
        <a class="stat" href="#/kit"><span class="h">First-aid kit</span><span class="n c-yellow">${lowN}</span><span class="u">items low</span><span class="f">${lowN ? D.kit.filter((k) => S.kit[k.id]).map((k, i) => (i ? k.name.toLowerCase() : k.name)).join(', ') : 'All stocked'}</span></a>
        <button class="stat" data-act="drill"><span class="h">Next drill</span><span class="n c-teal">12</span><span class="u">days</span><span class="f">Fire + first aid, Term 2</span></button>
      </div>
      <div class="sec">Emergency numbers</div>
      <div class="stud" style="margin-top:0">${contacts}</div>
      <button class="reset" data-act="reset">Reset demo data</button>
      <p class="disclaimer">Concept demo. Never replaces calling 1122.</p>
    </section>`;
  }

  function kitScreen() {
    const rows = D.kit.map((k) => `<div class="kit-row">${ic('medkit', S.kit[k.id] ? 'c-yellow' : 'c-teal')}<span>${esc(k.name)}</span>${S.kit[k.id] ? `<button class="st low" data-act="restock" data-id="${k.id}">Low · Restock</button>` : '<span class="st ok">Stocked</span>'}</div>`).join('');
    return `<section class="screen">
      <div class="title-row"><h1 class="h-screen">First-aid kit</h1>${xBtn('nav-class', 'Back')}</div>
      <p class="sub">${D.school.room} kit · check every term</p>
      <div class="stud">${rows}</div>
      <p class="disclaimer">Restock alerts go to the school office.</p>
    </section>`;
  }

  function notFound() { return `<section class="screen"><h1 class="h-screen">Not found</h1><a class="text-link" href="#/">Go home</a></section>`; }

  /* ---------- router ---------- */
  function route() {
    const h = STILL ? { home: '#/', alert: '#/alert', guide: '#/guide/tooth', call: '#/call', report: '#/report/still', class: '#/class', guides: '#/guides', incidents: '#/incidents', learn: '#/learn/burn' }[STILL] || '#/' : (location.hash || '#/');
    const parts = h.replace(/^#\/?/, '').split('/');
    return { name: parts[0] || 'home', arg: parts[1] };
  }
  const TAB = { home: 'home', alert: 'home', guides: 'guides', learn: 'guides', myths: 'guides', incidents: 'incidents', report: 'incidents', class: 'class', kit: 'class' };
  let tick = null;

  function render() {
    closeSheet();
    const r = route();
    let html;
    // screens that need an active emergency
    if ((r.name === 'alert' || r.name === 'call') && !S.active) { location.replace('#/'); return; }
    if (r.name === 'guide') {
      if (!G[r.arg]) { location.replace('#/'); return; }
      if (!S.active) { S.active = newIncident(r.arg, false); save(); }
      setType(S.active, r.arg);
    }
    switch (r.name) {
      case 'home': html = home(); break;
      case 'alert': html = alertScreen(); break;
      case 'guide': html = guideScreen(r.arg); break;
      case 'call': html = callScreen(); break;
      case 'report': html = reportScreen(r.arg); break;
      case 'guides': html = guidesScreen(); break;
      case 'learn': html = learnScreen(r.arg); break;
      case 'myths': html = mythsScreen(); break;
      case 'incidents': html = incidentsScreen(); break;
      case 'class': html = classScreen(); break;
      case 'kit': html = kitScreen(); break;
      default: html = notFound();
    }
    view.innerHTML = html;
    view.scrollTop = 0;
    const tab = TAB[r.name];
    app.classList.toggle('no-tabs', !tab);
    tabbar.querySelectorAll('a').forEach((a) => a.classList.toggle('on', a.dataset.tab === tab));
    clearInterval(tick); tick = null;
    if (r.name === 'home') bindSOS();
    if (r.name === 'guide' && !STILL) tick = setInterval(() => updateTimer(r.arg), 250);
    if (r.name === 'alert' && !STILL && S.active && !S.active.ackAt) {
      const a = S.active; setTimeout(() => { if (S.active === a && !a.ackAt) { a.ackAt = now(); save(); if (route().name === 'alert') { const c = document.getElementById('alertCard'); if (c) c.insertAdjacentHTML('beforeend', `<div class="ack">${ic('nurse')}School nurse is on the way</div>`); } } }, 2600);
    }
    save();
  }

  function updateTimer(type) {
    const a = S.active; if (!a) return;
    const tc = timerCard(G[type], a);
    const el = document.getElementById('timer'); if (!el) return;
    const b = document.getElementById('tBig'), l = document.getElementById('tLbl');
    if (b.textContent !== tc.big) b.textContent = tc.big;
    if (l.textContent !== tc.lbl) l.textContent = tc.lbl;
    el.classList.toggle('bad', tc.tone === 'bad'); el.classList.toggle('good', tc.tone === 'good');
    const pb = el.querySelector('.puff-btn'); if (pb) pb.disabled = a.puffs >= G[type].timer.max;
  }

  /* ---------- SOS: press and hold for 2 seconds ---------- */
  function bindSOS() {
    const sos = document.getElementById('sos'); const hint = document.getElementById('sosHint');
    if (!sos || STILL) return;
    let t0 = 0, raf = 0, fired = false;
    const HOLD = 2000;
    const reset = () => { cancelAnimationFrame(raf); sos.classList.remove('holding'); sos.style.setProperty('--p', 0); if (!fired) { hint.textContent = 'Hold 2 sec to alert office + nurse'; hint.classList.remove('go'); } };
    const frame = () => {
      const p = Math.min(1, (performance.now() - t0) / HOLD);
      sos.style.setProperty('--p', (p * 100).toFixed(1));
      if (p >= 1) { fired = true; fire(); return; }
      raf = requestAnimationFrame(frame);
    };
    const start = (e) => {
      if (e.type === 'pointerdown') { if (e.button !== 0) return; try { sos.setPointerCapture(e.pointerId); } catch (err) { /* ignore */ } }
      if (sos.classList.contains('holding')) return;
      fired = false; t0 = performance.now(); sos.classList.add('holding');
      hint.textContent = 'Keep holding…'; hint.classList.add('go');
      raf = requestAnimationFrame(frame);
    };
    const end = () => { if (!fired) reset(); };
    sos.addEventListener('pointerdown', start);
    sos.addEventListener('pointerup', end); sos.addEventListener('pointercancel', end); sos.addEventListener('lostpointercapture', end);
    sos.addEventListener('keydown', (e) => { if ((e.key === ' ' || e.key === 'Enter') && !e.repeat) { e.preventDefault(); start(e); } });
    sos.addEventListener('keyup', (e) => { if (e.key === ' ' || e.key === 'Enter') end(); });
    sos.addEventListener('contextmenu', (e) => e.preventDefault());
    function fire() {
      sos.classList.remove('holding'); sos.classList.add('pulse');
      hint.textContent = 'Alert sent';
      try { navigator.vibrate && navigator.vibrate([80, 60, 160]); } catch (e) { /* ignore */ }
      S.active = newIncident(null, true); save();
      setTimeout(() => { location.hash = '#/alert'; }, 350);
    }
  }

  /* ---------- actions ---------- */
  function finish() {
    const a = S.active; if (!a) return;
    if (!a.type) { toast('Pick what happened first'); location.hash = '#/alert'; return; }
    a.endedAt = now();
    const inc = { id: a.id, type: a.type, student: a.student, startedAt: a.startedAt, alertAt: a.alertAt, guideAt: a.guideAt, steps: a.steps,
      check: a.check, calledAt: a.calledAt, callSecs: a.callSecs, endedAt: a.endedAt, parentAt: null, notes: '', seen: false };
    S.incidents.unshift(inc); S.active = null; save(); updateDot();
    location.hash = '#/report/' + inc.id;
  }

  function openCall() {
    const a = S.active; const g = a.type ? G[a.type] : null;
    const how = howText(a, g);
    const t0 = Date.now();
    const el = document.createElement('div');
    el.className = 'callsim';
    el.innerHTML = `<div class="avatar">${ic('phone')}</div>
      <div class="who">Rescue 1122</div><div class="state" id="cState">Calling…</div>
      <div class="demo">Demo only: no real call is placed.<br>In a real emergency, dial 1122 from your phone.</div>
      <div class="read">
        <div><b>WHERE</b>${esc(where())}</div>
        <div><b>WHAT</b>${esc(g ? g.what : 'Student hurt')}</div>
        <div><b>WHO</b>1 student, about ${D.teacher.age} years old</div>
        <div><b>HOW</b>${how.ready ? how.text : 'Check: awake? breathing?'}</div>
      </div>
      <button class="end" data-call-end aria-label="End call">${ic('phone')}</button><div class="end-l">End call</div>`;
    app.appendChild(el); app.classList.add('dark-top');
    const st = el.querySelector('#cState');
    const iv = setInterval(() => { const s = (Date.now() - t0) / 1000; st.textContent = s < 2.5 ? 'Calling…' : `Connected · ${mmss(s - 2.5)}`; }, 250);
    el.querySelector('[data-call-end]').addEventListener('click', () => {
      clearInterval(iv); a.calledAt = now(); a.callSecs = Math.max(0, Math.round((Date.now() - t0) / 1000 - 2.5));
      el.remove(); app.classList.remove('dark-top'); save(); finish();
    });
  }

  view.addEventListener('click', (e) => {
    const b = e.target.closest('[data-act]'); if (!b) return;
    const act = b.dataset.act; const a = S.active;
    switch (act) {
      case 'tile': S.active = S.active && !S.active.endedAt ? S.active : newIncident(b.dataset.type, false); setType(S.active, b.dataset.type); save(); location.hash = '#/guide/' + b.dataset.type; break;
      case 'check': a.check[b.dataset.k] = !a.check[b.dataset.k]; save(); render(); break;
      case 'pick': {
        const type = b.dataset.type; view.querySelectorAll('.pick button').forEach((x) => x.classList.toggle('sel', x === b));
        setType(a, type); a.pick = null; save(); setTimeout(() => { location.hash = '#/guide/' + type; }, 220); break;
      }
      case 'step': { const i = +b.dataset.i; a.steps[i] = a.steps[i] ? null : now(); save(); render(); break; }
      case 'next': { const i = a.steps.findIndex((s) => !s); if (i > -1) { a.steps[i] = now(); save(); render(); } break; }
      case 'puff': { const t = G[a.type].timer; if (a.puffs < t.max) { a.puffs++; a.lastPuff = now(); if (!a.steps[1]) a.steps[1] = now(); save(); updateTimer(a.type); if (a.puffs >= t.max) render(); } break; }
      case 'send-sos': a.alertAt = now(); save(); toast('Office + nurse notified · ' + D.school.room); render(); break;
      case 'go-call': location.hash = '#/call'; break;
      case 'back-guide': location.hash = a.type ? '#/guide/' + a.type : '#/alert'; break;
      case 'call': openCall(); break;
      case 'finish': finish(); break;
      case 'end':
        sheet(`<h3>End this emergency?</h3><p>Log it as an incident so the office and parents get the report, or discard it if it was a mistake.</p>
          <button class="btn2" data-sheet="log">Finish and log it</button><button class="btn2 ghost" data-sheet="discard">Discard (tapped by mistake)</button><button class="btn2 ghost" data-sheet="close">Keep going</button>`);
        break;
      case 'nav': location.hash = b.dataset.to; break;
      case 'nav-incidents': location.hash = '#/incidents'; break;
      case 'nav-guides': location.hash = '#/guides'; break;
      case 'nav-class': location.hash = '#/class'; break;
      case 'start-guide': S.active = newIncident(b.dataset.type, false); save(); location.hash = '#/guide/' + b.dataset.type; break;
      case 'send-parent': { const inc = S.incidents.find((i) => i.id === b.dataset.id); if (inc && inc.student) { inc.parentAt = now(); save(); toast(`Update sent to ${firstName(inc.student)}'s parent`); render(); } break; }
      case 'restock': S.kit[b.dataset.id] = false; save(); toast('Marked as restocked'); render(); break;
      case 'drill': {
        const d = new Date(now()); d.setDate(d.getDate() + 12);
        sheet(`<h3>Next drill in 12 days</h3><p>Fire + first aid, Term 2<br>${d.toLocaleDateString(undefined, { weekday: 'long', day: 'numeric', month: 'long' })}</p><button class="btn2" data-sheet="remind">Remind me the day before</button><button class="btn2 ghost" data-sheet="close">Close</button>`);
        break;
      }
      case 'student': {
        const s = student(b.dataset.id); const map = { Asthma: 'asthma', 'Nut allergy': 'allergy', Seizures: 'seizure' };
        sheet(`<h3>${esc(s.full)}</h3><p><b>${esc(s.cond)}</b> · ${esc(s.med)}</p><p style="margin-top:8px">${esc(s.plan)}</p><a class="btn2" style="display:grid;place-items:center" href="#/learn/${map[s.cond]}">Open the ${esc(s.cond.toLowerCase())} guide</a><button class="btn2 ghost" data-sheet="close">Close</button>`);
        break;
      }
      case 'reset': try { localStorage.removeItem(KEY); } catch (err) { /* ignore */ } S = seed(); save(); toast('Demo data reset'); location.hash = '#/'; render(); break;
    }
  });
  document.getElementById('sheet').addEventListener('click', (e) => {
    const b = e.target.closest('[data-sheet]'); if (!b) return;
    const k = b.dataset.sheet;
    if (k === 'close') closeSheet();
    if (k === 'remind') { closeSheet(); toast('Reminder set'); }
    if (k === 'log') { closeSheet(); finish(); }
    if (k === 'discard') { closeSheet(); S.active = null; save(); toast('Discarded'); location.hash = '#/'; }
  });
  view.addEventListener('change', (e) => {
    const el = e.target.closest('[data-act-change="student"]'); if (!el) return;
    const inc = S.incidents.find((i) => i.id === el.dataset.id); if (inc) { inc.student = el.value; save(); render(); }
  });
  view.addEventListener('input', (e) => {
    const el = e.target.closest('[data-act-input="notes"]'); if (!el) return;
    const inc = S.incidents.find((i) => i.id === el.dataset.id); if (inc) { inc.notes = el.value; save(); }
  });

  function updateDot() { document.getElementById('bellDot').hidden = !S.incidents.some((i) => !i.seen); }

  /* status bar clock */
  const sb = document.getElementById('sbTime');
  const setClock = () => { sb.textContent = STILL ? '9:41' : hm(Date.now()); };
  setClock(); setInterval(setClock, 10000);

  window.addEventListener('hashchange', render);
  updateDot();
  render();
})();
