// Self-audit page: guides you through the real tools, on yourself.
// Nothing is sent anywhere by Unspool: identifiers and findings stay in localStorage.
import { esc } from './markup.js';
import { AUDIT_STEPS } from './data/audit.js';

const KEY = 'unspool.audit';
const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];

function load() {
  try { return { ids: {}, findings: {}, done: {}, consent: false, ...JSON.parse(localStorage.getItem(KEY) || '{}') }; }
  catch { return { ids: {}, findings: {}, done: {}, consent: false }; }
}
function save(st) { try { localStorage.setItem(KEY, JSON.stringify(st)); } catch { /* storage unavailable */ } }

const lines = (s) => String(s || '').split(/[\n,;]+/).map((x) => x.trim().replace(/^@/, '')).filter(Boolean);

// French numbers get every common written form; other numbers are used as typed.
function phoneForms(raw) {
  let d = String(raw || '').replace(/[^\d+]/g, '');
  if (!d) return { e164: '', forms: [] };
  if (d.startsWith('+')) d = d.slice(1);
  if (d.startsWith('00')) d = d.slice(2);
  if (d.startsWith('0') && d.length === 10) d = '33' + d.slice(1);
  if (/^33[1-9]\d{8}$/.test(d)) {
    const n = d.slice(2), pairs = n.slice(1).match(/../g).join(' ');
    return { e164: '+' + d, forms: [`0${n}`, `0${n[0]} ${pairs}`, `+33${n}`, `+33 ${n[0]} ${pairs}`, `+33.${n}`] };
  }
  return { e164: '+' + d, forms: ['+' + d, d] };
}

function values(st) {
  const ph = phoneForms(st.ids.phone);
  return { u: lines(st.ids.usernames), e: lines(st.ids.emails), n: lines(st.ids.name).slice(0, 1), p: ph.e164 ? [ph.e164] : [], phoneForms: ph.forms };
}

const fill = (tpl, key, v) => tpl.replaceAll(`{${key}}`, encodeURIComponent(v));
const copyBtn = (text, label = 'Copy') => `<button class="btn btn-sm" type="button" data-copy="${esc(text)}">${label}</button>`;

function renderAction(a, v) {
  if (a.type === 'note') return `<p class="a-note">${esc(a.label)}</p>`;
  if (a.type === 'phone') {
    if (!v.phoneForms.length) return `<p class="a-missing">${esc(a.label)}: add your phone number above.</p>`;
    return `<div class="a-row"><span class="a-lab">${esc(a.label)}</span>${v.phoneForms.map((f) =>
      `<a class="btn btn-sm" target="_blank" rel="noopener noreferrer" href="https://www.google.com/search?q=${encodeURIComponent(`"${f}"`)}">${esc(f)} ↗</a>`).join('')}</div>`;
  }
  if (a.type === 'cmd') {
    const all = a.cmd.match(/\{(\w)\*\}/);
    if (all) {
      const vals = v[all[1]];
      if (!vals.length) return `<p class="a-missing">${esc(a.label)}: add a value above.</p>`;
      const cmd = a.cmd.replace(all[0], vals.map((x) => (/\s/.test(x) ? `"${x}"` : x)).join(' '));
      return `<div class="a-cmd"><span class="a-lab">${esc(a.label)}</span><pre>${esc(cmd)}</pre>${copyBtn(cmd)}</div>`;
    }
    const one = a.cmd.match(/\{(\w)\}/);
    const vals = one ? v[one[1]] : [null];
    if (!vals.length) return `<p class="a-missing">${esc(a.label)}: add a value above.</p>`;
    return vals.map((x) => { const cmd = x == null ? a.cmd : a.cmd.replaceAll(one[0], /\s/.test(x) && !a.cmd.includes(`"${one[0]}"`) ? `"${x}"` : x); return `<div class="a-cmd"><span class="a-lab">${esc(a.label)}</span><pre>${esc(cmd)}</pre>${copyBtn(cmd)}</div>`; }).join('');
  }
  if (a.type === 'open') {
    const vals = a.copy ? v[a.copy] : [];
    return `<div class="a-row"><span class="a-lab">${esc(a.label)}</span><a class="btn btn-sm" target="_blank" rel="noopener noreferrer" href="${a.url}">Open ↗</a>${vals.length ? copyBtn(vals.join('\n'), vals.length > 1 ? `Copy ${vals.length} values` : `Copy ${esc(vals[0])}`) : ''}</div>`;
  }
  // link
  const key = a.per || (a.url.match(/\{(\w)\}/) || [])[1];
  const vals = v[key] || [];
  if (!vals.length) return `<p class="a-missing">${esc(a.label)}: add ${({ u: 'a username', e: 'an email', n: 'your name', p: 'a phone number' })[key]} above.</p>`;
  return `<div class="a-row"><span class="a-lab">${esc(a.label)}</span>${vals.map((x) =>
    `<a class="btn btn-sm" target="_blank" rel="noopener noreferrer" href="${fill(a.url, key, x)}">${esc(x)} ↗</a>`).join('')}</div>`;
}

function scoreOf(st) {
  const found = AUDIT_STEPS.flatMap((s) => s.findings).filter((f) => st.findings[f.id]);
  const score = Math.max(0, 100 - found.reduce((t, f) => t + f.weight, 0));
  const grade = score >= 85 ? 'Hard to unspool' : score >= 65 ? 'A few loose threads' : score >= 40 ? 'Easy to unspool' : 'Wide open';
  return { score, grade, found: found.sort((a, b) => b.weight - a.weight) };
}

function reportText(st) {
  const { score, grade, found } = scoreOf(st);
  const done = AUDIT_STEPS.filter((s) => st.done[s.id]).length;
  return [`Unspool self-audit · ${new Date().toISOString().slice(0, 10)}`, `Score: ${score}/100 (${grade}) · ${done}/${AUDIT_STEPS.length} steps done`, '',
    found.length ? 'To fix, most important first:' : 'Nothing to fix so far.', ...found.map((f, i) => `${i + 1}. ${f.label}\n   → ${f.fix}`)].join('\n');
}

export function renderAudit(app) {
  const st = load();

  const draw = () => {
    const v = values(st);
    const { score, grade, found } = scoreOf(st);
    const done = AUDIT_STEPS.filter((s) => st.done[s.id]).length;
    const scrollY = window.scrollY;
    app.innerHTML = `<div class="page doc audit">
      <h1>Audit yourself</h1>
      <p class="lead">The fifth case file is you. Run the real tools on your own usernames, emails and photos, tick what you find, and leave with a list of fixes. It's the best way to practise, and it's 100% legal.</p>
      <div class="callout"><b>Privacy.</b> Unspool sends nothing anywhere: what you type stays in this browser. The tools you open are third-party services, and they do see what you search for. Use only the identifiers you are comfortable sharing with them.</div>
      <label class="consent card"><input type="checkbox" id="a-consent" ${st.consent ? 'checked' : ''}> <span>I am only auditing <b>myself</b> (or someone who explicitly asked me to). Investigating other people without their consent is not what this page is for.</span></label>

      <div class="audit-grid ${st.consent ? '' : 'locked'}">
        <div class="audit-main">
          <section class="card step-card">
            <h3>Your identifiers</h3>
            <p class="muted">One per line. Leave blank what you don't want to check. Nothing leaves your browser.</p>
            <div class="id-grid">
              <label>Usernames<textarea class="input" id="a-usernames" rows="3" placeholder="my_handle&#10;old_handle_2014">${esc(st.ids.usernames || '')}</textarea></label>
              <label>Email addresses<textarea class="input" id="a-emails" rows="3" placeholder="me@example.com">${esc(st.ids.emails || '')}</textarea></label>
              <label>Full name (optional)<input class="input" id="a-name" value="${esc(st.ids.name || '')}" placeholder="First Last"></label>
              <label>Phone (optional)<input class="input" id="a-phone" value="${esc(st.ids.phone || '')}" placeholder="+33 6 12 34 56 78"></label>
            </div>
            <button class="btn btn-primary" id="a-apply" type="button">Update the links</button>
          </section>
          ${AUDIT_STEPS.map((s, i) => `
          <section class="card step-card ${st.done[s.id] ? 'is-done' : ''}" id="step-${s.id}">
            <div class="step-head"><h3><span class="n">${i + 1}.</span> ${s.title}</h3>
              <label class="done-toggle"><input type="checkbox" data-done="${s.id}" ${st.done[s.id] ? 'checked' : ''}> Step done</label></div>
            <p class="why">${s.why}</p>
            <div class="actions-list">${s.actions.map((a) => renderAction(a, v)).join('')}</div>
            <p class="look"><b>What to look for:</b> ${s.look}</p>
            <div class="findings"><span class="kicker">What did you find?</span>
              ${s.findings.map((f) => `<label class="finding"><input type="checkbox" data-finding="${f.id}" ${st.findings[f.id] ? 'checked' : ''}><span>${f.label}</span><em>−${f.weight}</em></label>`).join('')}</div>
          </section>`).join('')}
        </div>
        <aside class="audit-report">
          <div class="report-card">
            <span class="kicker">exposure report</span>
            <div class="report-score"><div class="score-big">${score}</div><div><b>${grade}</b><div class="muted">${done}/${AUDIT_STEPS.length} steps done</div></div></div>
            ${found.length ? `<ol class="fix-list">${found.map((f) => `<li><b>${f.label}</b><span>${f.fix}</span></li>`).join('')}</ol>`
              : '<p class="muted">Tick what you find in each step: the fixes will show up here, most important first.</p>'}
            <div class="report-actions">${copyBtn(reportText(st), 'Copy the report')}<button class="btn btn-ghost btn-sm" id="a-reset" type="button">Erase everything</button></div>
          </div>
        </aside>
      </div>
    </div>`;
    window.scrollTo(0, scrollY);
    bind();
  };

  const bind = () => {
    $('#a-consent').onchange = (e) => { st.consent = e.target.checked; save(st); draw(); };
    const readIds = () => {
      st.ids = { usernames: $('#a-usernames').value, emails: $('#a-emails').value, name: $('#a-name').value, phone: $('#a-phone').value };
      save(st);
    };
    $$('#a-usernames, #a-emails, #a-name, #a-phone').forEach((el) => el.addEventListener('input', readIds));
    $('#a-apply').onclick = () => { readIds(); draw(); };
    $$('[data-finding]').forEach((c) => c.onchange = () => { st.findings[c.dataset.finding] = c.checked; save(st); draw(); });
    $$('[data-done]').forEach((c) => c.onchange = () => { st.done[c.dataset.done] = c.checked; save(st); draw(); });
    $$('[data-copy]').forEach((b) => b.onclick = async () => {
      const old = b.textContent;
      try { await navigator.clipboard.writeText(b.dataset.copy); b.textContent = 'Copied ✓'; }
      catch { b.textContent = 'Copy failed: select the text'; }
      setTimeout(() => { b.textContent = old; }, 1600);
    });
    $('#a-reset').onclick = () => {
      if (!$('#a-reset').dataset.armed) { $('#a-reset').dataset.armed = '1'; $('#a-reset').textContent = 'Click again to erase'; return; }
      Object.assign(st, { ids: {}, findings: {}, done: {}, consent: st.consent }); save(st); draw();
    };
  };

  draw();
}
