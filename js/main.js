import { TOOLS, TOOL_GROUPS } from './tools.js';
import { Board, TYPE_META, placeNode, presentParents } from './board.js';
import { loadState, saveState, resetState, peekProgress, charterAccepted, acceptCharter } from './state.js';
import { esc, fold } from './markup.js';
import { REAL_TOOLS, CATEGORIES } from './data/toolbox.js';
import { renderAudit } from './audit.js';
import kaiju from './data/mission-kaiju.js';
import orbite from './data/mission-orbite.js';
import fantome from './data/mission-fantome.js';
import incendie from './data/mission-incendie.js';

const MISSIONS = [kaiju, orbite, fantome, incendie];
let wsClick = null; // workspace click delegation (only one at a time)
const app = document.getElementById('app');
const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];

// ---------------------------------------------------------------- UI helpers
export function toast(title, html, kind = '') {
  const el = document.createElement('div');
  el.className = `toast ${kind}`;
  el.innerHTML = `<div class="t">${title}</div><p>${html}</p>`;
  const box = $('#toasts');
  box.appendChild(el);
  while (box.children.length > 2) box.firstElementChild.remove();
  setTimeout(() => el.remove(), 5000);
}

function modal(html, { onMount } = {}) {
  const root = $('#modal-root');
  root.innerHTML = `<div class="modal-back"><div class="modal card">${html}</div></div>`;
  const close = () => { root.innerHTML = ''; };
  $('.modal-back', root).addEventListener('click', (e) => { if (e.target.classList.contains('modal-back')) close(); });
  onMount?.($('.modal', root), close);
  return close;
}

function charter(then) {
  if (charterAccepted()) return then();
  modal(`
    <span class="kicker">before you open the case file…</span>
    <h2>The investigator's code</h2>
    <p class="muted">OSINT means collecting and cross-checking <b>public</b> information. It is a profession: journalists, CTI analysts, investigators. Used to harm someone, the same skill becomes <b>doxing</b>, which is a crime in many countries (in France, Article 223-1-1 of the Penal Code: up to 3 years in prison and a €45,000 fine).</p>
    <ul>
      <li>In Unspool, every target, account and place is <b>fictional</b>. The tools are faithful simulations.</li>
      <li>With the real tools, I practise <b>on myself</b>, in CTFs, or in a legal, authorised setting (an engagement, a consented audit, journalism).</li>
      <li>I don't publish, contact or harass anyone. I never buy or download stolen data.</li>
      <li>I work from an isolated environment (VM, dedicated accounts), never from my personal accounts.</li>
    </ul>
    <div class="actions"><button class="btn btn-ghost" data-x>Cancel</button><button class="btn btn-primary" data-ok>I understand and agree</button></div>`,
  { onMount: (m, close) => {
    $('[data-x]', m).onclick = close;
    $('[data-ok]', m).onclick = () => { acceptCharter(); close(); then(); };
  } });
}

// ---------------------------------------------------------------- Router
function route() {
  $('#modal-root').innerHTML = '';
  $('#toasts').innerHTML = '';
  const h = location.hash.replace(/^#\/?/, '');
  const m = h.match(/^mission[-/](.+)$/);
  const view = m ? 'mission' : h, arg = m?.[1];
  $$('.nav a').forEach((a) => a.classList.toggle('active', a.dataset.nav === ({ methodo: 'method', outils: 'toolbox' }[view] || (view && view !== 'missions' ? view : 'home')) || (view === 'mission' && a.dataset.nav === 'home')));
  window.scrollTo(0, 0);
  if (view === 'mission') {
    const sc = MISSIONS.find((m) => m.id === arg);
    if (sc) return charter(() => renderWorkspace(sc));
  }
  if (view === 'method' || view === 'methodo') return renderMethodo();
  if (view === 'toolbox' || view === 'outils') return renderToolbox();
  if (view === 'audit') return renderAudit(app);
  renderHome();
}
window.addEventListener('hashchange', route);

// ---------------------------------------------------------------- Home
function heroBoard() {
  // a small real investigation pinned to cork: each card leads to the next
  const cards = [
    { x: 40, y: 34, r: -3, k: 'Username', c: '#1d7a3d', t: 'retro_kaiju77', s: 'starting point' },
    { x: 300, y: 24, r: 2.5, k: 'Account', c: '#6a3fb5', t: 'Vinted · 31 reviews', s: 'via Sherlock' },
    { x: 470, y: 104, r: -2, k: 'Place', c: '#d86f00', t: 'Nantes (44)', s: 'ships from here', hyp: true },
    { x: 70, y: 196, r: 2, k: 'Email', c: '#1d4fc4', t: 'kaiju.retro77@…', s: 'old forum bio' },
    { x: 330, y: 230, r: -1.5, k: 'Place', c: '#d86f00', t: 'Chantenay district', s: '3 Maps reviews < 300 m' },
    { x: 600, y: 290, r: 3, k: 'Person', c: '#c81f78', t: 'Julien M…', s: 'to be confirmed', hyp: true },
  ];
  const W = 190, H = 76;
  const links = [[0, 1], [1, 2], [0, 3], [3, 4], [2, 4], [4, 5]];
  const pin = (c) => [c.x + W / 2, c.y + 10];
  const thread = ([i, j]) => { const [x1, y1] = pin(cards[i]), [x2, y2] = pin(cards[j]); return `<path class="thread" d="M${x1} ${y1} Q${(x1 + x2) / 2} ${Math.max(y1, y2) + 30} ${x2} ${y2}"/>`; };
  return `<svg viewBox="0 0 830 390" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Cork investigation board: index cards linked with red thread">
    <defs><pattern id="cork" width="9" height="9" patternUnits="userSpaceOnUse"><rect width="9" height="9" fill="#b8864f"/><circle cx="2" cy="3" r="1" fill="#8f6236" opacity=".7"/><circle cx="6.5" cy="7" r=".9" fill="#e0b582" opacity=".6"/><circle cx="7" cy="2" r=".7" fill="#7a5129" opacity=".5"/></pattern></defs>
    <rect width="830" height="390" fill="url(#cork)"/>
    <g transform="translate(676 150) rotate(6)"><rect width="140" height="110" fill="#fff" /><rect x="8" y="8" width="124" height="74" fill="#7e93a3"/><rect x="8" y="50" width="124" height="32" fill="#59646b"/><circle cx="40" cy="44" r="12" fill="#4f8a4a"/><rect x="88" y="30" width="5" height="40" fill="#222"/><rect x="80" y="22" width="22" height="12" fill="#1d5fa8"/>
      <text x="70" y="100" text-anchor="middle" style="font:18px Caveat,cursive;fill:#1d4fc4">balcony view?</text></g>
    ${cards.map((c) => `<g transform="translate(${c.x} ${c.y}) rotate(${c.r} ${W / 2} ${H / 2})">
      <rect x="3" y="5" width="${W}" height="${H}" fill="rgba(40,20,0,.35)"/>
      <rect width="${W}" height="${H}" fill="${c.hyp ? '#fff3a8' : '#fffef9'}"/>
      ${c.hyp ? '' : `<line x1="0" y1="24" x2="${W}" y2="24" stroke="#f1a3a8"/>`}
      <rect width="6" height="${H}" fill="${c.c}"/>
      <text x="16" y="19" style="font:17px Caveat,cursive;fill:${c.c}">${c.k}</text>
      <text x="16" y="44" style="font:600 13px 'IBM Plex Mono',monospace;fill:#1c1d1f">${c.t}</text>
      <text x="16" y="64" style="font:17px Caveat,cursive;fill:#4a4b4e">${c.s}</text></g>`).join('')}
    ${links.map(thread).join('')}
    ${cards.map((c) => { const [x, y] = pin(c); return `<circle cx="${x}" cy="${y}" r="7" fill="#d0242f"/><circle cx="${x - 2}" cy="${y - 2}" r="2.2" fill="#ff9aa0"/>`; }).join('')}
    <g transform="translate(70 330) rotate(-7)"><rect x="-4" y="-22" width="150" height="32" fill="none" stroke="#d0242f" stroke-width="3" rx="3"/>
      <text x="71" y="2" text-anchor="middle" style="font:900 20px Archivo,sans-serif;font-stretch:80%;letter-spacing:.08em;fill:#d0242f">CROSS-CHECK</text></g>
  </svg>`;
}

function renderHome() {
  app.innerHTML = `
  <div class="page">
    <section class="hero">
      <div>
        <span class="kicker">an open-source investigation school</span>
        <h1>One username.<br>One thread.<br><em>Unspool it.</em></h1>
        <p class="lead">You get a case file with almost nothing in it. With the tools real investigators use (Sherlock, Holehe, Epieos, ExifTool, the Wayback Machine, Overpass Turbo…), you follow the trail clue by clue and pin each one to the board. Every target is fictional; the method is real.</p>
        <div class="hero-actions">
          <a class="btn btn-primary" href="#mission-${MISSIONS[0].id}">Open the first case</a>
          <a class="btn" href="#method">See the method</a>
        </div>
        <span class="hero-note">every clue = a habit that protects you</span>
      </div>
      <div class="corkboard">${heroBoard()}</div>
    </section>

    <div class="section-title"><h2>Case files</h2><span class="note">your progress stays in your browser</span></div>
    <div class="missions">
      ${MISSIONS.map((m) => {
        const p = peekProgress(m);
        return `<a class="mission-card" data-code="${m.code} · ${m.duration}" href="#mission-${m.id}">
          <span class="level stamp ${m.level === 'Beginner' ? 'blue' : m.level === 'Advanced' ? 'grey' : 'red'}">${m.level}</span>
          <h3>${m.title}</h3>
          <p>${m.pitch}</p>
          <div class="tags">${m.skills.map((s) => `<span class="tag">${s}</span>`).join('')}</div>
          <div class="foot"><span class="progress">${p ? (p.finished ? `closed · ${p.finished.score} pts` : `${p.done}/${p.total} objectives`) : 'never opened'}</span><span class="btn btn-sm">${p ? 'Resume' : 'Open'}</span></div>
        </a>`;
      }).join('')}
      <a class="mission-card audit-card" data-code="YOU · real tools" href="#audit">
        <span class="level stamp red">Real</span>
        <h3>Audit yourself</h3>
        <p>The fifth case file is you. Run the real tools on your own usernames, emails and photos, and leave with a personal list of fixes.</p>
        <div class="tags"><span class="tag">Self-OSINT</span><span class="tag">Real tools</span><span class="tag">Exposure report</span></div>
        <div class="foot"><span class="progress">nothing leaves your browser</span><span class="btn btn-sm">Start</span></div>
      </a>
    </div>

    <div class="ethics-banner">
      <span class="stamp red" style="font-size:18px">OSINT ≠ doxing</span>
      <div><h4>Collect, yes. Expose, never.</h4><p>Collecting public information is legal. Revealing it to put someone at risk is a crime (in France, Article 223-1-1 of the Penal Code; similar laws exist elsewhere). With the real tools, start with yourself: it's the best audit of your own digital hygiene.</p></div>
    </div>
  </div>`;
}

// ---------------------------------------------------------------- Workspace
function renderWorkspace(sc) {
  let st = loadState(sc);
  const outputs = {};
  const inputs = {};
  let current = 'sherlock';
  let rightTab = 'board';
  let selected = null;
  let board;
  let expanded = false;

  const save = () => saveState(st);
  const ctx = {
    sc, get st() { return st; }, save, toast,
    addSamples(ids) {
      let added = false;
      for (const id of ids) if (!st.samples.includes(id)) { st.samples.push(id); added = true; }
      if (added) { save(); toast('Text collected', 'New excerpt available in <b>Cross-analysis</b>.'); }
    },
  };

  app.innerHTML = `
  <div class="ws">
    <section class="ws-left"><div class="ws-scroll ws-pad" id="ws-left"></div></section>
    <section class="ws-center">
      <div class="toolbar" id="toolbar"></div>
      <div class="tool-pane" id="tool-pane"></div>
    </section>
    <section class="ws-right">
      <div class="tabs" id="rtabs"></div>
      <div id="rpane" style="flex:1;min-height:0;display:flex;flex-direction:column"></div>
    </section>
  </div>`;

  // ---- left
  function renderLeft() {
    const done = sc.objectives.filter((o) => st.pinned.includes(o.clue)).length;
    const total = Object.keys(sc.clues).length;
    const phase = Math.min(6, Math.ceil((st.pinned.length / total) * 6));
    const mins = Math.floor((Date.now() - st.started) / 60000);
    $('#ws-left').innerHTML = `
      <div class="brief">
        <span class="kicker">${sc.code} · ${sc.level}</span>
        <h2>${sc.title}</h2>
        <p>${sc.context}</p>
        <div class="start">Starting point: <b>${esc(sc.seed.label)}</b></div>
      </div>
      <div class="side-block">
        <span class="kicker">Progress</span>
        <div class="phase-track">${[0, 1, 2, 3, 4, 5].map((i) => `<span class="${i < phase ? 'on' : ''}"></span>`).join('')}</div>
        <div class="stat-row" style="margin-top:10px">
          <div class="stat"><div class="k">Clues</div><div class="v">${st.pinned.length}<span class="dim" style="font-size:12px">/${total}</span></div></div>
          <div class="stat"><div class="k">Hints</div><div class="v">${st.hints}</div></div>
          <div class="stat"><div class="k">Time</div><div class="v">${mins}'</div></div>
        </div>
      </div>
      <div class="side-block">
        <span class="kicker">Objectives · ${done}/${sc.objectives.length}</span>
        <ul class="objectives">${sc.objectives.map((o) => {
          const ok = st.pinned.includes(o.clue);
          return `<li class="${ok ? 'done' : ''}"><span class="box">${ok ? '✓' : ''}</span><span class="lbl">${o.label}</span>${ok ? `<span class="val" title="${esc(sc.clues[o.clue].label)}">${esc(sc.clues[o.clue].label)}</span>` : ''}</li>`;
        }).join('')}</ul>
      </div>
      <div class="side-block" style="display:grid;gap:8px">
        <button class="btn" id="hint-btn">Ask for a hint <span class="dim">· −5 pts</span></button>
        <button class="btn btn-primary" id="report-btn">Write the report</button>
        <div style="display:flex;gap:8px"><a class="btn btn-ghost btn-sm" href="#missions">← Missions</a><button class="btn btn-ghost btn-sm" id="reset-btn" style="margin-left:auto">Start over</button></div>
      </div>`;
    $('#hint-btn').onclick = giveHint;
    $('#report-btn').onclick = openReport;
    $('#reset-btn').onclick = () => modal(`<h2>Erase your progress?</h2>
      <p class="muted">Clues, files, notes and score for this mission will be deleted.</p>
      <div class="actions"><button class="btn btn-ghost" data-x>Cancel</button><button class="btn btn-primary" data-ok>Erase everything</button></div>`,
    { onMount: (m, close) => {
      $('[data-x]', m).onclick = close;
      $('[data-ok]', m).onclick = () => {
        close(); st = resetState(sc); Object.keys(outputs).forEach((k) => delete outputs[k]);
        board = null; selected = null; renderAll();
      };
    } });
  }

  function giveHint() {
    const step = sc.steps.find((s) => !st.pinned.includes(s.clue));
    if (!step) return toast('Hint', 'You have found all the main pivots. Write your report!');
    st.hints++; save(); renderLeft();
    const tool = TOOLS.find((t) => t.id === step.tool);
    modal(`<span class="kicker">a colleague whispers…</span><h2>Next lead</h2><p>${step.hint}</p>
      <p class="muted">Suggested tool: <b>${tool?.name}</b></p>
      <div class="actions"><button class="btn btn-ghost" data-x>Close</button><button class="btn btn-primary" data-go>Open ${tool?.name}</button></div>`,
    { onMount: (m, close) => { $('[data-x]', m).onclick = close; $('[data-go]', m).onclick = () => { close(); selectTool(step.tool); }; } });
  }

  // ---- toolbar & tool pane
  function renderToolbar() {
    $('#toolbar').innerHTML = TOOL_GROUPS.map((g, gi) => {
      const ts = TOOLS.filter((t) => t.group === g);
      return (gi ? '<span class="tool-group-sep"></span>' : '') + ts.map((t) =>
        `<button class="tool-btn ${t.id === current ? 'active' : ''}" data-tool="${t.id}" title="${g}"><span class="ti">${t.icon}</span>${t.name}</button>`).join('');
    }).join('');
    $$('#toolbar [data-tool]').forEach((b) => b.onclick = () => selectTool(b.dataset.tool));
  }

  function selectTool(id, opts = {}) {
    current = id;
    renderToolbar();
    renderTool(opts);
  }

  function renderTool({ autorun } = {}) {
    const t = TOOLS.find((x) => x.id === current);
    $('#tool-pane').innerHTML = `
      <div class="tool-intro">
        <div><h3><span class="tag green">${t.group}</span> ${t.name}</h3><p>${t.intro}</p></div>
        <div class="tool-real"><span class="lab">the real tool:</span><a href="${t.real.url}" target="_blank" rel="noopener">${esc(t.real.name)} ↗</a><code>${esc(t.real.cmd)}</code></div>
      </div>
      <form class="tool-form" id="tool-form">${t.form(ctx, inputs[t.id] || {})}</form>
      ${t.tips ? `<div class="tool-tips">${t.tips}</div>` : ''}
      <div id="out">${outputs[t.id] || ''}</div>`;
    const form = $('#tool-form');
    const v = inputs[t.id];
    if (v) for (const [k, val] of Object.entries(v)) {
      const el = form.elements[k];
      if (el && el.type !== 'checkbox' && el.tagName !== 'TEXTAREA') el.value = val;
    }
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const values = Object.fromEntries(new FormData(form).entries());
      inputs[t.id] = values;
      runTool(t, values);
    });
    decorate($('#out'));
    if (autorun) runTool(t, inputs[t.id]);
  }

  function runTool(t, values) {
    const res = t.run(ctx, values);
    show(t, res);
  }

  function show(t, res) {
    const out = $('#out');
    if (res.lines) {
      const head = `<div class="terminal"><div class="term-head"><span class="dot r"></span><span class="dot y"></span><span class="dot g"></span>&nbsp; analyst@vm:~$ ${esc(res.title)}</div><div class="term-body"></div></div>`;
      out.innerHTML = head;
      const body = $('.term-body', out);
      let i = 0;
      const final = head.replace('<div class="term-body"></div>', `<div class="term-body">${res.lines.join('\n')}</div>`);
      outputs[t.id] = final;
      const step = () => {
        if (!body.isConnected) return;
        if (i >= res.lines.length) return decorate(out);
        body.insertAdjacentHTML('beforeend', res.lines[i++] + '\n');
        decorate(body);
        setTimeout(step, res.lines.length > 15 ? 35 : 70);
      };
      step();
    } else {
      out.innerHTML = res.html;
      outputs[t.id] = res.html;
      decorate(out);
    }
  }

  function decorate(root) {
    $$('.clue', root).forEach((b) => b.classList.toggle('pinned', st.pinned.includes(b.dataset.clue)));
    $$('.file-chip', root).forEach((b) => b.classList.toggle('got', st.files.includes(b.dataset.file)));
  }

  // click delegation for the tool area and the journal
  if (wsClick) app.removeEventListener('click', wsClick);
  wsClick = (e) => {
    if (!$('.ws')) return;
    const clue = e.target.closest('.clue');
    if (clue) { e.preventDefault(); return pin(clue.dataset.clue); }
    const srch = e.target.closest('[data-search]');
    if (srch) { e.preventDefault(); inputs.google = { q: srch.dataset.search }; return selectTool('google', { autorun: true }); }
    const open = e.target.closest('[data-open]');
    if (open) { e.preventDefault(); inputs.browser = { q: open.dataset.open }; return selectTool('browser', { autorun: true }); }
    const file = e.target.closest('[data-file]');
    if (file) {
      e.preventDefault();
      const id = file.dataset.file;
      if (!st.files.includes(id)) { st.files.push(id); save(); toast('File downloaded', `<b>${esc(sc.files[id].name)}</b> is now available in ExifTool and reverse image search.`); }
      return decorate(app);
    }
    const act = e.target.closest('[data-action]');
    if (act) {
      const t = TOOLS.find((x) => x.id === current);
      if (t.action) show(t, t.action(ctx, act.dataset.action, act.dataset.arg));
    }
  };
  app.addEventListener('click', wsClick);

  function pin(id) {
    const c = sc.clues[id];
    if (!c) return;
    if (st.pinned.includes(id)) { selected = id; rightTab = 'board'; renderRight(); return; }
    st.pinned.push(id);
    placeNode(sc, st, id);
    save();
    decorate(app);
    selected = id;
    renderLeft();
    rightTab = 'board';
    renderRight();
    board.fit(id); board.render();
    const obj = sc.objectives.find((o) => o.clue === id);
    toast(obj ? `✓ Objective: ${obj.label}` : 'Pinned to the board', `<b>${esc(c.label)}</b> <span class="muted">· details on the board</span>`, 'pivot');
  }

  // ---- right
  function renderRight() {
    const tabs = [['board', 'Board', st.pinned.length + 1], ['journal', 'Journal', st.pinned.length], ['notes', 'Notes', '']];
    $('#rtabs').innerHTML = tabs.map(([k, l, n]) => `<button data-tab="${k}" class="${rightTab === k ? 'active' : ''}">${l}<span class="count">${n}</span></button>`).join('');
    $$('#rtabs button').forEach((b) => b.onclick = () => { rightTab = b.dataset.tab; renderRight(); });
    const pane = $('#rpane');
    if (rightTab === 'board') {
      pane.innerHTML = `<div class="board-wrap"><div id="board" style="position:absolute;inset:0"></div>
          <div class="board-legend">${Object.entries(TYPE_META).filter(([k]) => k !== 'date').map(([, m]) => `<span><i style="background:${m.color}"></i>${m.label}</span>`).join('')}<span>yellow card = hypothesis</span></div>
          <div class="board-tools"><button class="btn btn-sm" id="fit">Recenter</button><button class="btn btn-sm" id="expand">${expanded ? 'Shrink' : 'Expand ⤢'}</button></div></div>
        <div class="node-detail" id="node-detail"></div>`;
      board = new Board($('#board'), { sc, st, onSelect: (nid) => { selected = nid; renderDetail(); }, onChange: save });
      board.minScale = expanded ? 0.45 : 0.8;
      board.sel = selected; board.fit(selected); board.render();
      $('#fit').onclick = () => { board.fit(selected); board.render(); };
      $('#expand').onclick = () => { expanded = !expanded; $('.ws').classList.toggle('board-expanded', expanded); renderRight(); };
      renderDetail();
    } else if (rightTab === 'journal') {
      pane.innerHTML = `<div class="ws-scroll"><div class="journal">${st.pinned.length ? [...st.pinned].reverse().map((id) => {
        const c = sc.clues[id]; const m = TYPE_META[c.type];
        return `<div class="jentry"><div class="top"><span class="tag" style="color:${m.color};border-color:${m.color}55">${m.label}</span><b>${esc(c.label)}</b></div>
          <span class="lbl p">pivot →</span><p>${c.pivot}</p><span class="lbl d">defence habit</span><p>${c.defense}</p></div>`;
      }).join('') : '<div class="empty">Every pinned clue shows up here with its methodology note and the matching defence habit.</div>'}</div></div>`;
    } else {
      pane.innerHTML = `<div class="notes"><span class="kicker">Case notebook</span><p class="muted" style="margin:0;font-size:12.5px">Write down your working hypotheses, sources to check and dead ends. Saved automatically.</p>
        <textarea class="input" id="notes" placeholder="Hypothesis: 34 is a recurring fragment…">${esc(st.notes)}</textarea></div>`;
      $('#notes').addEventListener('input', (e) => { st.notes = e.target.value; save(); });
    }
  }

  function renderDetail() {
    const el = $('#node-detail');
    if (!el) return;
    if (!selected) { el.innerHTML = `<div class="muted" style="font-size:14px">Click a <span style="background:var(--hl);padding:0 3px">highlighted</span> passage in a tool to pin it here. Click a card to see where it came from. Drag to rearrange, scroll to zoom.</div>`; return; }
    if (selected === 'root') {
      el.innerHTML = `<span class="kicker">Starting point</span><h4>${esc(sc.seed.label)}</h4><p>${sc.seed.note}</p>`; return;
    }
    const c = sc.clues[selected];
    const status = st.status[selected] || c.status;
    const parents = presentParents(sc, st, selected).map((p) => p === 'root' ? sc.seed.label : sc.clues[p].label);
    el.innerHTML = `<span class="kicker" style="color:${TYPE_META[c.type].color}">${TYPE_META[c.type].label}</span>
      <h4>${esc(c.label)}</h4>
      <p><b>Source:</b> ${parents.map(esc).join(' + ')}</p>
      <p><b style="color:var(--pen)">Pivot.</b> ${c.pivot}</p>
      <p><b style="color:var(--red)">Defence.</b> ${c.defense}</p>
      <div class="row"><span class="dim" style="font-size:12px;align-self:center">Status:</span>
        <button class="btn btn-sm ${status === 'hypothese' ? 'btn-primary' : ''}" data-st="hypothese">Hypothesis</button>
        <button class="btn btn-sm ${status === 'confirme' ? 'btn-primary' : ''}" data-st="confirme">Confirmed</button></div>`;
    $$('[data-st]', el).forEach((b) => b.onclick = () => { st.status[selected] = b.dataset.st; save(); board.render(); renderDetail(); });
  }

  // ---- report
  function openReport() {
    modal(`<span class="kicker">to be handed over</span><h2>Investigation report</h2>
      <p class="muted">Only fill in what you have <b>cross-checked</b>. A wrong answer in a real report can point at an innocent person.</p>
      <form class="form-grid" id="rep">${sc.report.map((f) => `<label>${f.label}<input class="input" name="${f.key}" autocomplete="off" value="${esc(st.finished?.answers?.[f.key] || '')}"></label>`).join('')}</form>
      <div class="actions"><button class="btn btn-ghost" data-x>Keep investigating</button><button class="btn btn-primary" data-ok>Close the case</button></div>`,
    { onMount: (m, close) => {
      $('[data-x]', m).onclick = close;
      $('[data-ok]', m).onclick = () => {
        const answers = Object.fromEntries(new FormData($('#rep', m)).entries());
        const results = sc.report.map((f) => {
          const a = fold(answers[f.key]);
          const digits = String(answers[f.key] || '').replace(/\D/g, '');
          const ok = f.digits ? f.accept.some((x) => digits.includes(x))
            : !!a && f.accept.some((x) => (f.contains ? a.includes(fold(x)) : a === fold(x)));
          return { f, ok, a: answers[f.key] };
        });
        const correct = results.filter((r) => r.ok).length;
        const coverage = st.pinned.length / Object.keys(sc.clues).length;
        const score = Math.max(0, Math.round((correct / sc.report.length) * 80 + coverage * 20 - st.hints * 5));
        st.finished = { score, answers, at: Date.now() };
        save(); close(); debrief(results, score);
      };
    } });
  }

  function debrief(results, score) {
    const grade = score >= 90 ? 'Seasoned analyst' : score >= 70 ? 'Good pivoting' : score >= 40 ? 'Getting there' : 'Try again';
    modal(`<span class="kicker">case closed</span>
      <div style="display:flex;align-items:center;gap:24px;margin:14px 0 18px"><div class="score-big">${score}</div><div><b style="font:900 26px var(--head);font-stretch:80%">${grade}</b><div class="muted" style="font-size:14px">${st.pinned.length}/${Object.keys(sc.clues).length} clues · ${st.hints} hint(s)</div></div></div>
      ${results.map((r) => `<div class="result-row"><span class="mk ${r.ok ? 'ok' : 'ko'}">${r.ok ? '✓' : '✗'}</span><span>${r.f.label}<br><span class="exp">${r.ok ? esc(r.a) : `expected: ${esc(r.f.answer)}`}</span></span></div>`).join('')}
      <h3 style="margin:22px 0 4px">The investigation path</h3>
      ${sc.steps.map((s, i) => { const c = sc.clues[s.clue]; const f = st.pinned.includes(s.clue);
        return `<div class="debrief-step ${f ? 'found' : ''}"><span class="n">${i + 1}</span><div><h5>${esc(c.label)} <span class="dim" style="font:18px var(--hand)">· ${TOOLS.find((t) => t.id === s.tool)?.name}</span></h5><p>${c.pivot}</p><p class="def"><b>Defence:</b> ${c.defense}</p></div></div>`; }).join('')}
      <div class="actions"><a class="btn btn-ghost" href="#missions">Back to missions</a><button class="btn btn-primary" data-x>Back to the board</button></div>`,
    { onMount: (m, close) => { $('[data-x]', m).onclick = close; $('a', m).onclick = close; } });
    renderLeft();
  }

  function renderAll() { renderLeft(); renderToolbar(); renderTool(); renderRight(); }
  renderAll();
  const timer = setInterval(() => { if (!$('#ws-left')) return clearInterval(timer); renderLeftStatsOnly(); }, 30000);
  function renderLeftStatsOnly() { const v = $$('.stat .v', $('#ws-left'))[2]; if (v) v.textContent = Math.floor((Date.now() - st.started) / 60000) + "'"; }
}

// ---------------------------------------------------------------- Method
function renderMethodo() {
  const steps = [
    ['Scope', "What is the goal? Who asked you? Is it legal and proportionate? Prepare your environment: a disposable VM or VPS, dedicated accounts (sock puppets), no link to your personal accounts."],
    ['Collect', "Start from what you have (username, email, photo) and run the basics: Sherlock + WhatsMyName, Holehe + Epieos, reverse image search. Archive everything you find (screenshot, date, URL)."],
    ['Pivot', "Each piece of information opens another: a username leads to an account, the account to an email, the email to Maps reviews, the reviews to a neighbourhood. Record where every fact came from."],
    ['Cross-check', "As long as a fact has a single source, it's a hypothesis. It becomes a fact when a second, independent source confirms it. Beware of namesakes and false positives."],
    ['Analyse', "Pattern of life (where the person lives, eats, trains), timing (when they are active), stylometry (how they write), GEOINT (where a photo was taken)."],
    ['Report', "Sourced facts, each with a confidence level, and nothing the goal doesn't need. In an audit or awareness setting, every exposure comes with a defence recommendation."],
  ];
  const concepts = [
    ['Pivot', "Moving from fact A to fact B that opens a new search space. It's the core move of OSINT."],
    ['OPSEC residue', "Traces the brain leaves despite itself: the same lucky number, the same initials, an email prefix tied to a hobby. You can compartmentalise, but you're still human."],
    ['Pattern of life', "Three Maps reviews within 300 m (bar, gym, bakery): the person very likely lives or works in the middle."],
    ['Hypothesis vs confirmed', "A similar username is not proof. Keep the status of every item on your board up to date, and only conclude on cross-checked facts."],
    ['False positives', "Sherlock reports accounts that don't exist or belong to someone else. Check every hit by hand."],
    ['Stylometry', "People change usernames, not the way they write: punctuation, tics, sentence length. One tic proves nothing; the combination is the signature."],
    ['Snowflake', "Discord (and X) IDs encode their creation date: (id >> 22) + 1420070400000 ms for Discord. A valuable reference date."],
    ['Metadata', "EXIF (GPS, camera, date) in photos, Author/Creator in PDFs and Office files. Social networks usually strip photos; other sites rarely do."],
    ['Circle of friends', "The target may be flawless; their friends rarely are: tags, reviews, group photos, emails in plain sight."],
  ];
  app.innerHTML = `<div class="page doc">
    <h1>Think like an investigator</h1>
    <p class="lead">Tools change every year; the method stays. This is the cycle ethical OSINT analysts follow, and every Unspool mission makes you practise it.</p>
    <h2>The investigation cycle</h2>
    <div class="grid-2c">${steps.map(([t, d], i) => `<div class="card step-big"><div class="n">${i + 1}.</div><div><h3>${t}</h3><p>${d}</p></div></div>`).join('')}</div>
    <h2>Key concepts</h2>
    <div class="grid-3">${concepts.map(([t, d]) => `<div class="card"><h3>${t}</h3><p>${d}</p></div>`).join('')}</div>
    <h2>Investigator OPSEC</h2>
    <div class="grid-3">
      <div class="card"><h3>Isolate</h3><p>Never do OSINT from your own computer and home connection: use a VM, a disposable VPS or Tails. If you click a booby-trapped link, the disposable machine is the one exposed.</p></div>
      <div class="card"><h3>Sock puppets</h3><p>Accounts dedicated to investigations, with no link to your identity, for tools that require a login (GHunt, Discord…).</p></div>
      <div class="card"><h3>Don't interact</h3><p>No likes, no friend requests "just to see", no messages. Observe without alerting: some platforms show who viewed a profile.</p></div>
      <div class="card"><h3>Keep a trail</h3><p>Capture every item with its date and URL, archive pages (archive.today) and keep a log. A report without sources is worthless.</p></div>
    </div>
    <h2>Legal framework</h2>
    <div class="callout"><b>OSINT ≠ doxing.</b> Collecting and cross-checking public information is legal: it is what journalists and CTI analysts do. Revealing information that identifies or locates a person in order to put them at risk is a crime. In France it is <b>Article 223-1-1 of the Penal Code</b>: 3 years in prison and a €45,000 fine, 5 years and €75,000 if the victim is a minor, an elected official, a journalist or a public servant. Data protection law (GDPR in the EU) also applies to the data you keep.<br><br>
    If you are a victim or a witness of doxing: keep the evidence (screenshots with date and URL), report it to the platform and to the authorities (in France: <a href="https://www.internet-signalement.gouv.fr" target="_blank" rel="noopener">PHAROS</a>), and file a complaint. In France, support is available from e-Enfance (3018) and France Victimes (116 006).</div>
    <h2>Exercise #1: audit yourself</h2>
    <div class="card" style="padding:18px"><p class="muted" style="margin:0 0 12px">Run your own usernames through Sherlock and WhatsMyName, and your emails through Holehe, Epieos and Have I Been Pwned. Check the EXIF of the photos you have published and what your Google Maps reviews reveal. You'll practise the real tools and discover your own exposure. Then apply the defence habits from each mission.</p><a class="btn btn-primary" href="#audit">Start the guided self-audit</a></div>
    <h2>Going further</h2>
    <div class="grid-3">
      <a class="card" href="https://youtu.be/8XDRUk4soS8" target="_blank" rel="noopener" style="padding:18px;color:inherit"><h3>Reference video ↗</h3><p>The (French-language) YouTube channel used as a source for these scenarios.</p></a>
      <a class="card" href="https://bellingcat.gitbook.io/toolkit" target="_blank" rel="noopener" style="padding:18px;color:inherit"><h3>Bellingcat Toolkit ↗</h3><p>The reference for open-source investigative journalism.</p></a>
      <a class="card" href="#toolbox" style="padding:18px;color:inherit"><h3>Toolbox →</h3><p>Every real tool, with its commands and links.</p></a>
    </div>
  </div>`;
}

// ---------------------------------------------------------------- Toolbox
function renderToolbox(filter = 'All') {
  const list = REAL_TOOLS.filter((t) => filter === 'All' || t.cat === filter);
  app.innerHTML = `<div class="page doc">
    
    <h1>The real tools</h1>
    <p class="lead">The tools ethical OSINT analysts actually use. The <span style="font:22px var(--hand);color:var(--hl)">in Unspool</span> note marks the ones you can practise in the missions before installing them. Start by trying them <b>on yourself</b>.</p>
    <div class="tool-filter">${['All', ...CATEGORIES].map((c) => `<button data-cat="${c}" class="${c === filter ? 'active' : ''}">${c}</button>`).join('')}</div>
    <div class="grid-3">${list.map((t) => `<div class="card real-tool">
      <div class="head"><h3>${t.name}</h3><span style="display:flex;gap:4px;flex-wrap:wrap;justify-content:end">${t.sim ? '<span class="sim">in Unspool</span>' : ''}${t.paid ? '<span class="tag amber">paid</span>' : ''}<span class="tag">${t.cat}</span></span></div>
      <p>${t.desc}</p>
      ${t.use ? `<div class="use"><b>Tip:</b> ${esc(t.use)}</div>` : ''}
      ${t.cmd ? `<pre>${esc(t.cmd)}</pre>` : ''}
      <div class="links"><a href="${t.url}" target="_blank" rel="noopener">${t.url.replace(/^https?:\/\/(www\.)?/, '')} ↗</a></div>
    </div>`).join('')}</div>
  </div>`;
  $$('[data-cat]').forEach((b) => b.onclick = () => renderToolbox(b.dataset.cat));
}

route();
