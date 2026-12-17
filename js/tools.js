// Simulated tools. Each one mimics the interface and output format of the real tool,
// but only queries the "fake internet" described by the current mission.
import { C, L, esc, norm, fold } from './markup.js';
import { ART } from './markup.js';

const DEFAULT_SITES = ['GitHub', 'X', 'Instagram', 'Reddit', 'TikTok', 'Twitch', 'Steam', 'Vinted', 'Flickr',
  'Spotify', 'Pinterest', 'Medium', 'GitLab', 'Chess.com', 'Docker Hub', 'Pastebin', 'Linktree', 'YouTube'];

const HOLEHE_SITES = ['amazon.com', 'adobe.com', 'discord.com', 'deezer.com', 'ebay.com', 'eventbrite.com', 'flickr.com',
  'github.com', 'instagram.com', 'leboncoin.fr', 'linkedin.com', 'pinterest.com', 'snapchat.com', 'spotify.com',
  'strava.com', 'tumblr.com', 'twitter.com', 'vinted.fr', 'wordpress.com', 'xvideos.com'];

const isEmail = (s) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(s);
const pad = (s, n) => (s + ' '.repeat(n)).slice(0, n);
const webFrame = (url, skin, inner, extraBar = '') => `
  <div class="web-frame skin-${skin}">
    <div class="chrome"><span class="dot r"></span><span class="dot y"></span><span class="dot g"></span><div class="url">🔒 ${esc(url)}</div></div>
    ${extraBar}
    <div class="page-body">${inner}</div>
  </div>`;
const term = (title, lines) => ({ title, lines });

function splitWords(q) { return norm(q).replace(/["']/g, ' ').split(/\s+/).filter(Boolean); }

// --------------------------------------------------------------------------
export const TOOLS = [
  // ---------------- SOCMINT ----------------
  {
    id: 'sherlock', name: 'Sherlock', icon: 'SH', group: 'Usernames',
    real: { name: 'sherlock-project/sherlock', cmd: 'sherlock <username> --print-all', url: 'https://github.com/sherlock-project/sherlock' },
    intro: "Tests a username on hundreds of sites in a few seconds. Your first reflex when starting from a username. Watch out for false positives (check them by hand) and for sites it does not cover (Discord, small forums…).",
    form: () => `<div class="prefix"><span>$ sherlock</span><input class="input" name="q" placeholder="username" autocomplete="off" required></div>
      <button class="btn btn-primary">Run</button>`,
    run(ctx, { q }) {
      const u = norm(q);
      const hits = ctx.sc.sherlock[u] || {};
      const sites = [...new Set([...Object.keys(hits), ...DEFAULT_SITES])];
      const lines = [`<span class="b">[*]</span> Checking username <b>${esc(u)}</b> on:`, ''];
      let n = 0;
      for (const s of sites) {
        const h = hits[s];
        if (h) {
          n++;
          lines.push(`<span class="ok">[+]</span> ${h.clue ? C(h.clue, s) : s}: ${L(h.url, 'https://' + h.url)}${h.note ? ` <span class="dim">(${h.note})</span>` : ''}`);
        } else lines.push(`<span class="ko">[-]</span> <span class="dim">${s}: Not Found!</span>`);
      }
      lines.push(`<span class="w">[!]</span> <span class="dim">Discord: not supported (no public URL per username)</span>`);
      lines.push('', `<span class="b">[*]</span> Search completed with ${n} results`);
      if (!n) lines.push(`<span class="w">Note: no hits. The username may be unique to a platform Sherlock does not cover, or the target compartmentalises well.</span>`);
      return term(`sherlock ${u} --print-all`, lines);
    },
  },
  {
    id: 'whatsmyname', name: 'WhatsMyName', icon: 'WM', group: 'Usernames',
    real: { name: 'whatsmyname.app', cmd: 'Web interface — whatsmyname.app', url: 'https://whatsmyname.app' },
    intro: "Community database of more than 600 sites, complementary to Sherlock: it covers forums and niches that Sherlock does not know. Always run both.",
    form: () => `<input class="input" name="q" placeholder="Username" autocomplete="off" required><button class="btn btn-primary">Search</button>`,
    run(ctx, { q }) {
      const u = norm(q);
      let hits = ctx.sc.whatsmyname[u];
      if (!hits) hits = Object.entries(ctx.sc.sherlock[u] || {}).map(([site, h]) => ({ site, cat: 'misc', url: h.url, clue: h.clue }));
      const cards = hits.map((h) => `<div class="site-card"><div style="display:flex;justify-content:space-between;gap:8px"><b>${h.clue ? C(h.clue, h.site) : h.site}</b><span class="meta">${h.cat}</span></div>
        <div style="margin-top:6px">${L(h.url, 'https://' + h.url)}</div></div>`).join('');
      return { html: webFrame('whatsmyname.app/?q=' + u, 'wmn', `
        <h2 style="margin:0 0 4px;color:#e6edf3">Results for "${esc(u)}"</h2>
        <p class="meta">640 sites checked · ${hits.length} found</p>
        ${hits.length ? `<div class="grid-2">${cards}</div>` : '<p class="meta">No accounts found.</p>'}`) };
    },
  },
  {
    id: 'discord', name: 'Discord', icon: 'DC', group: 'Usernames',
    real: { name: 'Discord client + Snowflake decoder', cmd: '(id >> 22) + 1420070400000 = timestamp ms', url: 'https://discord.com/developers/docs/reference#snowflakes' },
    intro: "Discord is closed: there are no public profiles by URL, so Sherlock is useless here. Instead you use the client's own features: friend requests (does the account exist?), mutual servers (to see the profile), message search, and ID decoding (Snowflake).",
    form: (ctx, v = {}) => `
      <select class="input" name="mode" style="flex:0 0 280px">
        ${[['check', 'Check a username (friend request)'], ['servers', 'Join a server'], ['member', 'View a member\'s profile'], ['search', 'Search messages'], ['snowflake', 'Decode a Snowflake (ID)']]
          .map(([k, l]) => `<option value="${k}" ${v.mode === k ? 'selected' : ''}>${l}</option>`).join('')}
      </select>
      <input class="input" name="q" placeholder="username, search (e.g. 29, from:username) or ID" autocomplete="off">
      <button class="btn btn-primary">OK</button>`,
    tips: 'Search tip: <code>from:username</code> filters by author · a keyword alone searches every server you have joined.',
    run(ctx, { mode, q }) {
      const d = ctx.sc.discord;
      const u = norm(q);
      const frame = (inner) => ({ html: webFrame('discord.com/channels/@me', 'discord', inner) });
      if (mode === 'servers') {
        const list = d.servers.map((s) => {
          const joined = ctx.st.joined.includes(s.id);
          return `<div class="site-card" style="display:flex;justify-content:space-between;gap:12px;align-items:center">
            <div><h3 style="margin:0">${s.name}</h3><div class="meta">${s.desc}</div></div>
            ${joined ? '<span class="tag green">✓ joined</span>' : `<button class="btn btn-sm" data-action="join" data-arg="${s.id}">Join</button>`}</div>`;
        }).join('') || '<p class="meta">No relevant servers in this mission.</p>';
        return frame(`<h2 style="margin:0 0 10px">Explore public servers</h2>${list}`);
      }
      if (!u) return frame('<p class="meta">Enter a value.</p>');
      if (mode === 'check') {
        if (u in d.users) {
          const clue = d.users[u];
          return frame(`<div class="site-card"><b style="color:#23a55a">✓ Success! Your friend request to ${clue ? C(clue, esc(u)) : esc(u)} was sent.</b>
            <p class="meta">Discord accepts the request: <b>the account exists</b>. To see its profile, you need to share a server with it.</p></div>`);
        }
        return frame(`<div class="site-card"><b style="color:#f23f43">✗ Hm, didn't work.</b><p class="meta">Double-check that the username is correct. (No account exists under this name.)</p></div>`);
      }
      if (mode === 'snowflake') {
        if (!/^\d{15,20}$/.test(u)) return frame('<p class="meta">A Snowflake is a number of 17 to 19 digits.</p>');
        const id = BigInt(u);
        const ms = Number((id >> 22n) + 1420070400000n);
        const date = new Date(ms);
        const fmt = date.toLocaleString('en-GB', { timeZone: 'Europe/Paris', dateStyle: 'full', timeStyle: 'medium' });
        const clue = ctx.sc.snowflakes?.[u];
        return frame(`<div class="site-card"><h3 style="margin:0 0 8px">Snowflake ${u}</h3>
          <p>Created on: <b>${clue ? C(clue, fmt) : fmt}</b> <span class="meta">(Paris time)</span></p>
          <p class="meta">Timestamp: ${ms} ms · ISO ${date.toISOString()}</p>
          <p class="meta">Worker ${Number((id >> 17n) & 31n)} · Process ${Number((id >> 12n) & 31n)} · Increment ${Number(id & 4095n)}</p>
          <p class="meta">Formula: <code>(id &gt;&gt; 22) + 1420070400000</code> (Discord epoch = 1 January 2015). Real calculation, works with any ID.</p></div>`);
      }
      const joined = d.servers.filter((s) => ctx.st.joined.includes(s.id));
      if (!joined.length) return frame('<p class="meta">You have not joined any server. Start with "Join a server".</p>');
      if (mode === 'member') {
        for (const s of joined) {
          const m = s.members[u];
          if (m) {
            if (m.samples) ctx.addSamples(m.samples);
            return frame(`<p class="meta">Member found in <b>${s.name}</b> (mutual server)${m.clue ? ' · ' + C(m.clue, 'pin this profile') : ''}</p><div class="site-card">${m.html}</div>`);
          }
        }
        const exists = d.servers.some((s) => s.members[u]);
        return frame(`<p class="meta">${exists ? 'No mutual server with this member: their profile stays out of reach. Join other servers.' : 'No member with this name in your servers.'}</p>`);
      }
      if (mode === 'search') {
        const from = (q.match(/from:(\S+)/i) || [])[1]?.toLowerCase();
        const words = q.replace(/from:\S+/i, '').toLowerCase().split(/\s+/).filter(Boolean);
        const res = [];
        for (const s of joined) for (const m of s.messages) {
          const text = m.html.replace(/<[^>]+>/g, '').toLowerCase();
          if (from && m.author.toLowerCase() !== from) continue;
          if (words.every((w) => text.includes(w) || m.author.toLowerCase().includes(w))) res.push({ s, m });
        }
        res.forEach(({ m }) => m.sample && ctx.addSamples([m.sample]));
        const body = res.map(({ s, m }) => `<div class="msg"><div class="av">${m.author[0].toUpperCase()}</div><div>
          <span class="who">${m.clueAuthor ? C(m.clueAuthor, m.author) : m.author}</span> <span class="meta">${m.date} · #${s.name}</span>
          <div>${m.html}</div></div></div>`).join('');
        return frame(`<h3 style="margin:0 0 6px">${res.length} result(s) for "${esc(q)}"</h3>${body || '<p class="meta">No messages.</p>'}
          <p class="note-hand" style="margin-top:10px">An abandoned account (one that was never deleted) keeps all its old messages visible.</p>`);
      }
      return frame('');
    },
    action(ctx, name, arg) {
      if (name === 'join' && !ctx.st.joined.includes(arg)) {
        ctx.st.joined.push(arg); ctx.save();
        const s = ctx.sc.discord.servers.find((x) => x.id === arg);
        ctx.toast('Server joined', `You now share <b>${s.name}</b> with its members: their profiles are visible to you.`);
      }
      return this.run(ctx, { mode: 'servers', q: '' });
    },
  },

  // ---------------- EMAIL ----------------
  {
    id: 'holehe', name: 'Holehe', icon: 'HO', group: 'Email',
    real: { name: 'megadose/holehe', cmd: 'holehe <email>', url: 'https://github.com/megadose/holehe' },
    intro: 'Checks whether an email is registered on more than 120 sites, through the "forgot password" feature, without alerting the target. It helps build a profile: athlete, gamer, seller…',
    form: () => `<div class="prefix"><span>$ holehe</span><input class="input" name="q" placeholder="email" autocomplete="off" required></div><button class="btn btn-primary">Run</button>`,
    run(ctx, { q }) {
      const e = norm(q);
      if (!isEmail(e)) return term('holehe', ['<span class="ko">[x] Invalid email address.</span>']);
      const data = ctx.sc.holehe[e] || { used: [] };
      const lines = ['*'.repeat(e.length + 6), `   ${esc(e)}`, '*'.repeat(e.length + 6)];
      let n = 0;
      for (const site of HOLEHE_SITES) {
        const key = site.split('.')[0];
        if (data.used.includes(key)) {
          n++;
          const clue = data.clues?.[key];
          lines.push(`<span class="ok">[+]</span> ${clue ? C(clue, site) : site}`);
        } else lines.push(`<span class="ko">[-]</span> <span class="dim">${site}</span>`);
      }
      lines.push('', '<span class="ok">[+]</span> Email used, <span class="ko">[-]</span> Email not used, <span class="w">[x]</span> Rate limit',
        `121 websites checked in 7.82 seconds · <b>${n}</b> used`);
      return term(`holehe ${e}`, lines);
    },
  },
  {
    id: 'epieos', name: 'Epieos', icon: 'EP', group: 'Email',
    real: { name: 'epieos.com', cmd: 'Web interface (limited free version)', url: 'https://epieos.com' },
    intro: "Reverse email lookup: queries the Google services linked to the address (account name, Maps reviews, public calendar…) without the target knowing. Maps reviews often reveal someone's daily routine.",
    form: () => `<input class="input" name="q" placeholder="email@example.com" autocomplete="off" required><button class="btn btn-primary">Search</button>`,
    run(ctx, { q }) {
      const e = norm(q);
      const html = ctx.sc.epieos[e] || (isEmail(e)
        ? `<div class="site-card"><h3 style="margin:0 0 6px">No results</h3><p class="meta">No Google account or linked service found for this address.</p></div>`
        : '<p class="meta">Invalid address.</p>');
      return { html: webFrame('epieos.com/?q=' + e, 'epieos', `<h2 style="margin:0 0 10px">Results for ${esc(e)}</h2>${html}`) };
    },
  },

  // ---------------- WEB ----------------
  {
    id: 'browser', name: 'Browser', icon: 'WW', group: 'Web',
    real: { name: 'Browser in a VM / sock puppet', cmd: 'Never from your own computer or personal accounts', url: 'https://www.bellingcat.com/resources/how-tos/' },
    intro: "Opens the pages found by the other tools. Read everything: bios, dates, captions, contributors, attached files. Highlighted clues can be pinned to the board; files can be downloaded for ExifTool and reverse image search.",
    form: (ctx, v = {}) => `<div class="prefix"><span>https://</span><input class="input" name="q" value="${esc(v.q || '')}" placeholder="vinted.fr/member/…" autocomplete="off" required></div><button class="btn btn-primary">Open</button>`,
    run(ctx, { q }) {
      const url = norm(q);
      let page = ctx.sc.pages[url];
      const alias = ctx.sc.extraPages?.[url];
      if (!page && url.startsWith('whoxy.com/')) return TOOLS.find((t) => t.id === 'whois').run(ctx, { q: url.slice(10) });
      if (!page && alias?.startsWith('pappers:')) {
        const term_ = alias.split(':')[1];
        const hit = ctx.sc.pappers.find((p) => p.terms.includes(term_));
        page = { skin: 'pappers', html: `<div class="brandbar">pappers</div>${hit.html}` };
      }
      if (!page) return { html: webFrame(url, 'x', `<h2 style="margin:0 0 6px">This site can't be reached</h2><p class="meta">ERR_NAME_NOT_RESOLVED / 404. In this simulation, only pages related to the investigation exist: open the links found by the tools.</p>`) };
      if (!ctx.st.visited.includes(url)) { ctx.st.visited.push(url); ctx.save(); }
      if (page.samples) ctx.addSamples(page.samples);
      return { html: webFrame(url, page.skin, page.html) };
    },
  },
  {
    id: 'google', name: 'Google Dorks', icon: 'G', group: 'Web',
    real: { name: 'Search operators', cmd: '"username" site:vinted.fr  ·  filetype:pdf  ·  inurl:', url: 'https://www.exploit-db.com/google-hacking-database' },
    intro: "Dorks are operators that make a search precise: quotes for an exact phrase, site: for a domain, filetype: for a document type. A vague search returns millions of useless results.",
    form: () => `<input class="input" name="q" placeholder='"username" OR "email" site:…' autocomplete="off" required><button class="btn btn-primary">Search</button>`,
    run(ctx, { q }) {
      const ql = q.toLowerCase();
      const seen = new Set();
      const results = [];
      for (const entry of ctx.sc.search) if (entry.terms.every((t) => ql.includes(t))) {
        for (const r of entry.results) if (!seen.has(r.url)) { seen.add(r.url); results.push(r); }
      }
      const site = (ql.match(/site:(\S+)/) || [])[1];
      const filtered = site ? results.filter((r) => r.url.includes(site)) : results;
      const body = filtered.map((r) => `<div style="margin-bottom:16px"><div class="meta">${esc(r.url)}</div>
        <div style="font-size:17px">${L(r.url, esc(r.title))}</div><div class="meta" style="color:#4d5156">${esc(r.snippet)}</div></div>`).join('');
      return { html: webFrame('google.com/search?q=' + encodeURIComponent(q), 'google', `
        <div class="meta" style="margin-bottom:14px">About ${filtered.length ? filtered.length : 0} result(s)</div>
        ${body || `<p>No relevant results for <b>${esc(q)}</b>.</p><p class="meta">Try the exact phrase in quotes (username, email, trading name).</p>`}`) };
    },
  },
  {
    id: 'wayback', name: 'Wayback Machine', icon: 'WB', group: 'Web',
    real: { name: 'web.archive.org', cmd: 'web.archive.org/web/*/<url>', url: 'https://web.archive.org' },
    intro: "An archive of the web since 1996. Deleting an account removes the page from the server, not the archived copies. Essential for old profiles and pages that now return a 404.",
    form: () => `<input class="input" name="q" placeholder="URL to look up in the archives" autocomplete="off" required><button class="btn btn-primary">Browse history</button>`,
    run(ctx, { q }) {
      const url = norm(q);
      const snaps = ctx.sc.wayback[url];
      if (!snaps) return { html: webFrame('web.archive.org/web/*/' + url, 'x', `<h2 style="margin:0 0 6px">Wayback Machine has not archived that URL.</h2><p class="meta">Check the exact URL (copy it from Sherlock/WhatsMyName).</p>`) };
      const list = snaps.map((s, i) => `<details ${i === 0 ? 'open' : ''} style="margin-bottom:10px"><summary class="link">Capture from ${s.date}</summary>
        <div class="web-frame" style="margin-top:8px"><div class="wayback-bar"><b>WayBack</b> Machine · ${s.date} · ${esc(url)}</div><div class="page-body skin-forum" style="background:#eef0f7">${s.html}</div></div></details>`).join('');
      return { html: webFrame('web.archive.org/web/*/' + url, 'x', `<h2 style="margin:0 0 4px">Saved ${snaps.length} times</h2><p class="meta">${esc(url)}</p>${list}`) };
    },
  },

  // ---------------- PHONE ----------------
  {
    id: 'phoneinfoga', name: 'PhoneInfoga', icon: 'PH', group: 'Phone',
    real: { name: 'sundowndev/phoneinfoga', cmd: 'phoneinfoga scan -n "+33 6 39 98 42 17"', url: 'https://github.com/sundowndev/phoneinfoga' },
    intro: "Normalises a number into every format (E.164, international, national, WHOIS format…), then gives the country, the line type and ready-made searches. The same number can be written ten different ways: without normalisation, two identical traces go unnoticed.",
    form: () => `<div class="prefix"><span>$ phoneinfoga scan -n</span><input class="input" name="q" placeholder="06 12 34 56 78 or +33…" autocomplete="off" required></div><button class="btn btn-primary">Scan</button>`,
    run(ctx, { q }) {
      let d = String(q).replace(/[^\d+]/g, '');
      if (d.startsWith('+')) d = d.slice(1);
      if (d.startsWith('0033')) d = d.slice(2);
      if (d.startsWith('0') && d.length === 10) d = '33' + d.slice(1);
      if (!/^33[1-9]\d{8}$/.test(d)) return term('phoneinfoga scan', ['<span class="ko">[!] Number not recognised. Examples: 06 39 98 42 17, +33639984217.</span>']);
      const n = d.slice(2);
      const pairs = n.slice(1).match(/../g).join(' ');
      const e164 = '+' + d;
      const data = ctx.sc.phones?.[e164] || {};
      const mobile = /^[67]/.test(n);
      const fiction = /^63998/.test(n) || /^19900/.test(n);
      const lines = [
        `<span class="b">Running scan for phone number</span> ${e164}`, '',
        `<span class="ok">Results for local</span>`,
        `Raw local: 0${n}`, `Local: 0${n[0]} ${pairs}`, `E164: ${e164}`, `International: +33 ${n[0]} ${pairs}`,
        `RFC3966: tel:+33-${n[0]}-${pairs.replace(/ /g, '-')}`, `WHOIS: +33.${n}`, `Country: FR`,
        `Line type: ${mobile ? 'mobile' : 'geographic / landline'}`,
        `Carrier: ${data.carrier || 'unknown (number may have been ported)'}`,
      ];
      if (fiction) lines.push('', '<span class="w"># Range reserved by ARCEP (the French telecoms regulator) for works of fiction: this number belongs to no one.</span>');
      lines.push('', '<span class="ok">Results for googlesearch</span> (suggested searches, click to run)');
      const dorks = [`"0${n}"`, `"0${n[0]} ${pairs}"`, `"+33${n}"`, `"+33.${n}"`];
      for (const dk of dorks) lines.push(`  <button class="link" data-search='${dk}' style="color:#7fb4ff;background:none;border:0;padding:0;font:inherit;text-decoration:underline">${esc(dk)}</button>`);
      const need = data.matchRequires || [];
      if (data.matchClue && need.length && need.every((c) => ctx.st.pinned.includes(c))) {
        lines.push('', `<span class="w">→ This number appears twice in your case file, in two different formats:</span>`, `  ${C(data.matchClue, data.matchLabel)}`);
      } else if (data.matchClue) {
        lines.push('', '<span class="dim"># Tip: compare this E.164 format with the numbers already pinned to the board.</span>');
      }
      return term(`phoneinfoga scan -n "${esc(q)}"`, lines);
    },
  },
  {
    id: 'hibp', name: 'Have I Been Pwned', icon: 'HB', group: 'Email',
    real: { name: 'haveibeenpwned.com', cmd: 'Web interface: breach names only', url: 'https://haveibeenpwned.com' },
    intro: "Shows which public data breaches an email appears in, without showing the data itself. It helps date an address and guess which services were used. Golden rule: never download a stolen database, it is illegal.",
    form: () => `<input class="input" name="q" placeholder="email@example.com" autocomplete="off" required><button class="btn btn-primary">pwned?</button>`,
    run(ctx, { q }) {
      const e = norm(q);
      const bs = ctx.sc.hibp?.[e];
      const body = bs ? `<h2 style="margin:0 0 6px;color:#c0392b">Oh no — pwned!</h2><p class="meta">Found in ${bs.length} data breach(es):</p>
        ${bs.map((b) => `<div class="site-card"><b>${b.name}</b> <span class="meta">· ${b.date}</span><p class="meta" style="margin:6px 0 0">Compromised data: ${b.data}</p>${b.clue ? `<p style="margin:6px 0 0">${C(b.clue, b.clueText)}</p>` : ''}</div>`).join('')}
        <p class="note-hand">Note the breach names and dates, nothing more. Never download a database.</p>`
        : `<h2 style="margin:0 0 6px;color:#2e7d32">Good news — no pwnage found!</h2><p class="meta">No known breaches for this address.</p>`;
      return { html: webFrame('haveibeenpwned.com', 'x', body) };
    },
  },

  // ---------------- DOMAINS ----------------
  {
    id: 'whois', name: 'WHOIS history', icon: 'WH', group: 'Domains',
    real: { name: 'whoxy.com · viewdns.info', cmd: 'whois domain.com  (+ history via Whoxy / ViewDNS)', url: 'https://www.whoxy.com' },
    intro: 'WHOIS tells you who registered a domain name. Today most records are masked ("REDACTED FOR PRIVACY"), but history services keep the old versions: all it takes is for the owner to have turned on privacy protection a few days too late.',
    form: () => `<input class="input" name="q" placeholder="domain.com" autocomplete="off" required><button class="btn btn-primary">Search</button>`,
    run(ctx, { q }) {
      const dom = norm(q).split('/')[0];
      const w = ctx.sc.whois?.[dom];
      if (!w) return { html: webFrame('whoxy.com/' + dom, 'x', `<h2 style="margin:0 0 6px">${esc(dom)}</h2><p class="meta">No history available for this domain.</p>`) };
      const rec = (r) => `<table style="font:13px var(--mono);border-collapse:collapse">${r.map(([k, v]) => `<tr><td style="padding:2px 14px 2px 0;color:#66706d;vertical-align:top">${k}</td><td>${v}</td></tr>`).join('')}</table>`;
      return { html: webFrame('whoxy.com/' + dom, 'x', `
        <h2 style="margin:0 0 10px">${esc(dom)}</h2>
        <div class="site-card"><h3 style="margin:0 0 8px">Current WHOIS</h3>${rec(w.current)}</div>
        <h3>History (${w.history.length} record(s))</h3>
        ${w.history.map((h) => `<div class="site-card"><b>${h.date}</b><div style="margin-top:8px">${rec(h.rec)}</div></div>`).join('')}`) };
    },
  },
  {
    id: 'analytics', name: 'Tracking ID', icon: 'UA', group: 'Domains',
    real: { name: 'DNSlytics · BuiltWith', cmd: 'Reverse lookup of Google Analytics / AdSense IDs', url: 'https://dnslytics.com/reverse-analytics' },
    intro: "A low-profile site can give itself away through a technical detail: its Google Analytics ID (UA-… or G-…) or AdSense ID (pub-…). The same ID on several sites = the same account, so often the same owner. A technique popularised by Bellingcat.",
    form: () => `<input class="input" name="q" placeholder="UA-12345678-1, G-XXXX or pub-…" autocomplete="off" required><button class="btn btn-primary">Reverse lookup</button>`,
    run(ctx, { q }) {
      const raw = norm(q).toUpperCase();
      const key = raw.replace(/^(UA-\d+)-\d+$/, '$1');
      const hits = ctx.sc.analytics?.[key.toLowerCase()];
      const note = /^UA-\d+-\d+$/.test(raw) ? `<p class="note-hand">UA-<b>account</b>-<b>property</b>: search on the account number, the suffix changes from one site to another.</p>` : '';
      return { html: webFrame('dnslytics.com/reverse-analytics/' + key, 'x', `<h2 style="margin:0 0 6px">Reverse Analytics: ${esc(key)}</h2>
        ${hits ? `<p class="meta">${hits.length} domain(s) use this ID:</p>
          ${hits.map((h) => `<div class="site-card" style="display:flex;justify-content:space-between;gap:10px;flex-wrap:wrap"><span>${h.clue ? C(h.clue, h.domain) : L(h.domain, h.domain)}</span><span class="meta">${h.id} · seen since ${h.since}</span></div>`).join('')}`
          : '<p class="meta">No known domains for this ID.</p>'}${note}`) };
    },
  },

  // ---------------- FILES / IMAGES ----------------
  {
    id: 'exiftool', name: 'ExifTool', icon: 'EX', group: 'Files',
    real: { name: 'exiftool.org', cmd: 'exiftool photo.jpg   ·   clean: exiftool -all= file', url: 'https://exiftool.org' },
    intro: "Reads a file's metadata: camera, date, software, GPS coordinates… and for a PDF or Office file, the author. Social networks often strip photos, but personal websites, forums and GitHub repositories do not.",
    form: (ctx) => fileSelect(ctx, () => true),
    run(ctx, { file }) {
      const f = ctx.sc.files[file];
      if (!f) return term('exiftool', ['<span class="w">First download a file from a page (⇩ button).</span>']);
      const lines = [`${pad('ExifTool Version Number', 32)}: 12.76`];
      for (const [k, v] of f.exif) {
        if (k === '__note') lines.push('', `<span class="w"># ${v}</span>`);
        else if (k === '__link') lines.push(`<span class="b">→</span> ${L(v, 'Open these coordinates on a map')}`);
        else lines.push(`${pad(k, 32)}: ${v}`);
      }
      return term(`exiftool ${f.name}`, lines);
    },
  },
  {
    id: 'reverse', name: 'Reverse image search', icon: 'RI', group: 'Files',
    real: { name: 'Yandex Images · Google Lens · TinEye', cmd: 'yandex.com/images → camera icon', url: 'https://yandex.com/images/' },
    intro: "Finds an image, or the same place photographed by someone else. Yandex is known to be very good at recognising places and buildings; always cross-check several engines.",
    form: (ctx) => fileSelect(ctx, (f) => f.kind === 'image'),
    run(ctx, { file }) {
      const f = ctx.sc.files[file];
      if (!f) return { html: '<p class="muted">First download an image from a page (⇩ button).</p>' };
      return { html: webFrame('yandex.com/images/search?rpt=imageview', 'yandex', `
        <div style="display:grid;grid-template-columns:200px 1fr;gap:16px;align-items:start">
          <div class="thumb">${ART[f.art](...(f.artArgs || []))}<div class="cap"><span>${f.name}</span></div></div>
          <div><h3 style="margin:0 0 8px">Results</h3>${f.reverse || '<p class="meta">No matches.</p>'}</div>
        </div>`) };
    },
  },

  // ---------------- GEOINT ----------------
  {
    id: 'overpass', name: 'Overpass Turbo', icon: 'OT', group: 'GEOINT',
    real: { name: 'overpass-turbo.eu', cmd: 'node["highway"="bus_stop"]({{bbox}}); out;', url: 'https://overpass-turbo.eu' },
    intro: 'Queries OpenStreetMap: "every stop on line X in the visible area", "every pharmacy facing a park"… It turns hours of flying over Street View into a few seconds.',
    form: (ctx, v = {}) => `<textarea class="input" name="q" rows="5" style="flex-basis:100%">${esc(v.q || `[out:json];\n// area shown on the map\nnode["highway"="bus_stop"]({{bbox}});\nout body;`)}</textarea>
      <button class="btn btn-primary">Run</button>`,
    tips: 'Filter by line: <code>["route_ref"~"C5"]</code> · Tram: <code>["railway"="tram_stop"]</code>',
    run(ctx, { q }) {
      const entry = ctx.sc.overpass.find((e) => e.match.every((re) => re.test(q)));
      const pts = entry?.points || [];
      const svg = `<svg viewBox="0 0 400 260" xmlns="http://www.w3.org/2000/svg"><rect width="400" height="260" fill="#f2efe9"/>
        <path d="M0 130 C120 110 260 150 400 120" stroke="#fff" stroke-width="14" fill="none"/><path d="M0 130 C120 110 260 150 400 120" stroke="#f6c87a" stroke-width="8" fill="none"/>
        <path d="M110 0 L130 260" stroke="#fff" stroke-width="10"/><path d="M300 0 L280 260" stroke="#fff" stroke-width="8"/>
        <path d="M0 220 C150 200 250 240 400 210" stroke="#aad3df" stroke-width="22" fill="none"/>
        <rect x="160" y="30" width="60" height="40" fill="#c8facc"/>
        ${pts.map((p) => `<circle cx="${p.x}" cy="${p.y}" r="8" fill="${p.clue ? '#e8590c' : '#1c7ed6'}" stroke="#fff" stroke-width="2"/>`).join('')}</svg>`;
      const list = pts.length > 5
        ? `<p class="meta">${pts.length} elements found. ${pts[0].note}</p>`
        : pts.map((p) => `<div class="site-card"><b>${p.clue ? C(p.clue, p.name) : p.name}</b><div class="meta">${p.note}</div></div>`).join('');
      return { html: webFrame('overpass-turbo.eu', 'overpass', `
        <div class="ov-wrap"><div class="ov-code">${esc(q)}</div><div class="ov-map">${svg}</div></div>
        <div style="padding:14px"><h3 style="margin:0 0 8px">${entry ? entry.title : '0 elements'}</h3>${list || '<p class="meta">No results in this area. Check the OSM tags and the visible area.</p>'}</div>`) };
    },
  },

  {
    id: 'suncalc', name: 'SunCalc', icon: 'SC', group: 'GEOINT',
    real: { name: 'suncalc.org', cmd: 'Place + date + time → sun azimuth and elevation', url: 'https://www.suncalc.org' },
    intro: "Chronolocation: the sun's position depends on the place, the day and the time. You compare the direction and length of the shadows in a photo with the calculation. If they don't match, the claimed date or time is false.",
    form: (ctx, v = {}) => `
      <label class="sc-f">Latitude<input class="input" name="lat" value="${esc(v.lat || '')}" placeholder="47.29" inputmode="decimal" required></label>
      <label class="sc-f">Longitude<input class="input" name="lon" value="${esc(v.lon || '')}" placeholder="-2.17" inputmode="decimal" required></label>
      <label class="sc-f">Date<input class="input" type="date" name="date" value="${esc(v.date || '')}" required></label>
      <label class="sc-f">Time (Paris)<input class="input" type="time" name="time" value="${esc(v.time || '')}" required></label>
      <button class="btn btn-primary" style="align-self:end">Calculate</button>`,
    run(ctx, { lat, lon, date, time }) {
      const la = parseFloat(String(lat).replace(',', '.')), lo = parseFloat(String(lon).replace(',', '.'));
      if (!isFinite(la) || !isFinite(lo) || !date || !time) return { html: '<p class="note-hand" style="color:var(--hl)">Enter the latitude, longitude, date and time.</p>' };
      const [Y, M, D] = date.split('-').map(Number), [h, mi] = time.split(':').map(Number);
      const utc = parisToUTC(Y, M, D, h, mi);
      const { az, el } = solar(utc, la, lo);
      const card = (a) => ['north', 'north-east', 'east', 'south-east', 'south', 'south-west', 'west', 'north-west'][Math.round(((a % 360) + 360) % 360 / 45) % 8];
      const sh = (az + 180) % 360;
      const ratio = el > 0 ? 1 / Math.tan(el * Math.PI / 180) : Infinity;
      const P = (a, r) => [100 + r * Math.sin(a * Math.PI / 180), 100 - r * Math.cos(a * Math.PI / 180)];
      const [sx, sy] = P(az, 78), [ex, ey] = P(sh, Math.min(78, 20 + (isFinite(ratio) ? ratio * 18 : 78)));
      const svg = `<svg viewBox="0 0 200 200" width="200" height="200" xmlns="http://www.w3.org/2000/svg">
        <circle cx="100" cy="100" r="86" fill="#fffef9" stroke="#1c1d1f" stroke-width="1.5"/>
        ${['N', 'E', 'S', 'W'].map((t, i) => { const [x, y] = P(i * 90, 72); return `<text x="${x}" y="${y + 4}" text-anchor="middle" style="font:700 12px var(--mono)">${t}</text>`; }).join('')}
        <line x1="100" y1="100" x2="${ex}" y2="${ey}" stroke="#1c1d1f" stroke-width="5" stroke-linecap="round" opacity=".65"/>
        <line x1="100" y1="100" x2="${sx}" y2="${sy}" stroke="#e0a100" stroke-width="1.5" stroke-dasharray="4 3"/>
        ${el > 0 ? `<circle cx="${sx}" cy="${sy}" r="9" fill="#ffc400" stroke="#b37a00"/>` : ''}
        <rect x="96" y="96" width="8" height="8" fill="#d0242f"/></svg>`;
      const rule = (ctx.sc.sun || []).find((r) => date === r.date && la >= r.lat[0] && la <= r.lat[1] && h + mi / 60 >= r.hours[0] && h + mi / 60 <= r.hours[1]);
      const fmt = (x) => x.toFixed(1);
      return { html: `<div class="card" style="padding:16px 18px;display:grid;grid-template-columns:200px 1fr;gap:20px;align-items:center">${svg}
        <div style="font-size:15px">
          <p style="margin:0 0 6px"><b>Sun:</b> azimuth ${fmt(az)}° (${card(az)}), elevation ${fmt(el)}°${el <= 0 ? ': <b>below the horizon</b>' : ''}</p>
          <p style="margin:0 0 6px"><b>Shadows:</b> towards the ${card(sh)} (${fmt(sh)}°)${el > 0 ? `, length ≈ ${isFinite(ratio) && ratio < 50 ? fmt(ratio) : '∞'} × the object's height` : ''}</p>
          <p class="muted" style="margin:0;font-size:13px">${date} ${time} Paris time = ${new Date(utc).toISOString().slice(0, 16).replace('T', ' ')} UTC · ${fmt(la)}, ${fmt(lo)}</p>
          ${rule ? `<div class="callout" style="margin-top:12px">${C(rule.clue, rule.label)}</div>` : ''}
        </div></div>
        <p class="note-hand" style="color:var(--hl)">Real calculation (simplified NOAA solar algorithm): it works for any place and any date.</p>` };
    },
  },
  {
    id: 'weather', name: 'Historical weather', icon: 'MT', group: 'GEOINT',
    real: { name: 'Météo-France (public data) · Open-Meteo', cmd: 'Hourly archives: rain, clouds, wind', url: 'https://open-meteo.com/en/docs/historical-weather-api' },
    intro: 'The sky in a photo is a witness. Blue sky in a photo "taken this morning" when it rained all morning? The photo is not from there, or not from that day.',
    form: (ctx, v = {}) => `<input class="input" name="q" value="${esc(v.q || '')}" placeholder="City" autocomplete="off" required>
      <input class="input" type="date" name="date" value="${esc(v.date || '')}" style="flex:0 0 190px" required>
      <button class="btn btn-primary">Archives</button>`,
    run(ctx, { q, date }) {
      const key = `${fold(q).replace(/ /g, '-')}|${date}`;
      const w = ctx.sc.weather?.[key];
      if (!w) return { html: webFrame('open-meteo.com/archive', 'x', `<p class="meta">No archive for "${esc(q)}" on ${esc(date || '?')} in this simulation. Check the spelling of the city and the date.</p>`) };
      return { html: webFrame('open-meteo.com/archive', 'x', `<h2 style="margin:0 0 4px">${esc(w.place)} · ${esc(date)}</h2><p class="meta">Station: ${w.station}</p>
        <table style="width:100%;border-collapse:collapse;font:13.5px var(--mono);margin-top:8px">
          <tr style="text-align:left;color:#66706d"><th>Time</th><th>Weather</th><th>Clouds</th><th>Rain</th><th>Wind</th></tr>
          ${w.hours.map(([hh, t, cl, rn, wd]) => `<tr style="border-top:1px solid #e4e0d4"><td style="padding:5px 0">${hh}</td><td>${t}</td><td>${cl}</td><td>${rn}</td><td>${wd}</td></tr>`).join('')}</table>
        ${w.clue ? `<p style="margin:12px 0 0">${C(w.clue, w.label)}</p>` : ''}`) };
    },
  },
  {
    id: 'satellite', name: 'Historical imagery', icon: 'SA', group: 'GEOINT',
    real: { name: 'Google Earth Pro (historical imagery) · Sentinel Hub', cmd: 'Compare a place across several dates', url: 'https://www.google.com/earth/about/versions/' },
    intro: "Dated satellite images show the state of a place before and after an event. A major fire leaves visible traces: collapsed roof, blackened ground. If nothing has changed, the event probably never happened.",
    form: (ctx, v = {}) => `<input class="input" name="q" value="${esc(v.q || '')}" placeholder="Site or address" autocomplete="off" required><button class="btn btn-primary">Show</button>`,
    run(ctx, { q }) {
      const k = fold(q);
      const site = (ctx.sc.satellite || []).find((s) => s.terms.every((t) => k.includes(t)));
      if (!site) return { html: webFrame('earth.google.com', 'x', '<p class="meta">No imagery available for this place in this simulation. Try the name of the site or the city.</p>') };
      return { html: webFrame('earth.google.com', 'x', `<h2 style="margin:0 0 4px">${site.name}</h2><p class="meta">${site.coords} · ${site.images.length} dated images</p>
        <div class="grid-2" style="margin-top:10px">${site.images.map((im) => `<div class="thumb">${ART.sat(im.burnt)}<div class="cap"><b>${im.date}</b><span>${im.clue ? C(im.clue, im.note) : im.note}</span></div></div>`).join('')}</div>`) };
    },
  },

  // ---------------- REGISTRIES ----------------
  {
    id: 'pappers', name: 'Pappers', icon: 'PA', group: 'Registries',
    real: { name: 'pappers.fr · annuaire-entreprises.data.gouv.fr', cmd: 'Search by name, director, address', url: 'https://annuaire-entreprises.data.gouv.fr' },
    intro: "In France, company data is public: directors, registered office, date of incorporation, articles of association. A trading name or a sole-trader registration can provide the final link between a username and an identity.",
    form: () => `<input class="input" name="q" placeholder="Company name, director, city…" autocomplete="off" required><button class="btn btn-primary">Search</button>`,
    run(ctx, { q }) {
      const words = splitWords(q);
      const hits = ctx.sc.pappers.filter((p) => p.terms.every((t) => words.some((w) => w.includes(t))));
      return { html: webFrame('pappers.fr/recherche?q=' + encodeURIComponent(q), 'pappers', `<div class="brandbar">pappers</div>
        ${hits.length ? hits.map((h) => h.html).join('') : '<p class="meta">No matching companies.</p>'}`) };
    },
  },

  // ---------------- ANALYSIS ----------------
  {
    id: 'stylo', name: 'Cross-analysis', icon: 'AN', group: 'Analysis',
    real: { name: 'Stylometry + temporal analysis', cmd: 'Compare punctuation, verbal tics, sentence length, activity hours', url: 'https://en.wikipedia.org/wiki/Stylometry' },
    intro: "Linking several accounts to the same person without direct proof: you compare the way they write (punctuation, tics, sentence length) and their activity hours. A single tic proves nothing; it is the combination that makes the signature.",
    form: (ctx) => {
      const ss = ctx.st.samples;
      if (!ss.length) return `<p class="muted" style="margin:0">No texts collected yet. Excerpts are added automatically when you open profiles, repositories or messages.</p>`;
      return `<div style="flex-basis:100%;display:grid;gap:6px">${ss.map((id) => {
        const s = ctx.sc.samples[id];
        if (!s) return '';
        return `<label class="card" style="padding:10px 12px;display:flex;gap:10px;align-items:start"><input type="checkbox" name="s_${id}" checked>
          <span><b class="mono" style="font-size:12.5px">${s.persona}</b> <span class="dim mono" style="font-size:11px">· ${s.when}</span><br><span class="muted" style="font-size:13px">"${esc(s.text)}"</span></span></label>`;
      }).join('')}</div><button class="btn btn-primary">Analyse</button>`;
    },
    run(ctx, values) {
      const sel = Object.keys(values).filter((k) => k.startsWith('s_')).map((k) => k.slice(2));
      if (sel.length < 2) return { html: '<p class="muted">Select at least two excerpts.</p>' };
      const sty = ctx.sc.stylo || {};
      // Verbal tics to count come from the mission: [label, regex source] pairs.
      const tics = sty.tics || [['"..."', '\\.\\.\\.'], ['"!!"', '!!']];
      const rows = sel.map((id) => {
        const s = ctx.sc.samples[id];
        const sentences = s.text.split(/[.!?…]+/).filter((x) => x.trim().length > 2);
        const words = s.text.split(/\s+/).length;
        return { id, persona: s.persona, when: s.when,
          counts: tics.map(([, src]) => (s.text.match(new RegExp(src, 'gi')) || []).length),
          avg: Math.round(words / Math.max(1, sentences.length)) };
      });
      const table = `<table style="width:100%;border-collapse:collapse;font:12.5px var(--mono)">
        <tr style="color:var(--ink-3);text-align:left"><th>Account</th>${tics.map(([label]) => `<th>${esc(label)}</th>`).join('')}<th>words/sentence</th><th>Activity</th></tr>
        ${rows.map((r) => `<tr style="border-top:1px solid #e4e0d4"><td style="padding:7px 4px">${r.persona}</td>${r.counts.map((c) => `<td>${c}</td>`).join('')}<td>${r.avg}</td><td class="dim">${r.when}</td></tr>`).join('')}</table>`;
      const req = sty.require || [];
      const ok = req.length && req.every((id) => sel.includes(id));
      const extra = sel.some((id) => !req.includes(id));
      let verdict = '';
      if (ok) verdict = `<div class="callout" style="margin-top:14px;border-color:var(--pen)"><b>Verdict:</b> ${sty.verdict} ${C(sty.clue, sty.clueText)}.${extra ? ' The control excerpt, on the other hand, has a clearly different style.' : ''}</div>`;
      else if (extra) verdict = `<div class="callout" style="margin-top:14px">One of the excerpts has a different style from the others. You may be missing an excerpt from one of the suspect accounts.</div>`;
      else verdict = `<div class="callout" style="margin-top:14px">There are common points, but not enough excerpts to conclude. Collect one text per suspected account.</div>`;
      return { html: `<div class="card" style="padding:14px">${table}</div>${verdict}` };
    },
  },
  {
    id: 'timeline', name: 'Timeline', icon: 'TL', group: 'Analysis',
    real: { name: 'Snowflake decoding (X, Discord)', cmd: 'X: (id >> 22) + 1288834974657  ·  Discord: (id >> 22) + 1420070400000', url: 'https://github.com/twitter-archive/snowflake' },
    intro: 'Paste a list of IDs (one per line, with the username in front if you like): the tool decodes their creation date and places them on a timeline. "Independent" accounts created a few minutes apart are the signature of a coordinated network.',
    form: (ctx, v = {}) => `<select class="input" name="platform" style="flex:0 0 200px"><option value="x">X IDs</option><option value="discord" ${v.platform === 'discord' ? 'selected' : ''}>Discord IDs</option></select>
      <textarea class="input" name="q" rows="6" style="flex-basis:100%" placeholder="username 1764033738175415272&#10;username2 1764034883220407309">${esc(v.q || '')}</textarea>
      <button class="btn btn-primary">Build the timeline</button>`,
    run(ctx, { platform, q }) {
      const epoch = platform === 'discord' ? 1420070400000n : 1288834974657n;
      const rows = String(q).split('\n').map((l) => l.trim()).filter(Boolean).map((l) => {
        const id = (l.match(/\d{6,20}/) || [])[0];
        const name = l.replace(id || '', '').replace(/[@:,;|]/g, ' ').trim() || '—';
        if (!id) return null;
        if (BigInt(id) < 1n << 32n) return { name, id, legacy: true };
        const ms = Number((BigInt(id) >> 22n) + epoch);
        return { name, id, ms };
      }).filter(Boolean);
      if (!rows.length) return { html: '<p class="note-hand" style="color:var(--hl)">Paste at least one ID.</p>' };
      const dated = rows.filter((r) => !r.legacy).sort((a, b) => a.ms - b.ms);
      const fmt = (ms) => new Date(ms).toLocaleString('en-GB', { timeZone: 'Europe/Paris', dateStyle: 'short', timeStyle: 'medium' });
      // the biggest burst: the most accounts within a one-hour window
      let best = { n: 0, from: 0, to: 0 };
      dated.forEach((r, i) => { let j = i; while (j + 1 < dated.length && dated[j + 1].ms - r.ms <= 3600e3) j++; if (j - i + 1 > best.n) best = { n: j - i + 1, from: r.ms, to: dated[j].ms }; });
      const strip = (list, min, max) => { const span = Math.max(1, max - min); return `<div style="display:flex;justify-content:space-between;font:12px var(--mono);color:var(--ink-3);margin:0 0 6px 160px"><span>${fmt(min)}</span><span>${fmt(max)}</span></div>` + list.map((r) => `<div style="display:grid;grid-template-columns:150px 1fr 170px;gap:10px;align-items:center;padding:4px 0;border-top:1px solid #e4e0d4">
          <span class="mono" style="font-size:12.5px;overflow:hidden;text-overflow:ellipsis">${esc(r.name)}</span>
          <span style="position:relative;height:14px;background:#f1ede2"><i style="position:absolute;left:calc(${((r.ms - min) / span) * 100}% - 5px);top:2px;width:10px;height:10px;border-radius:50%;background:${best.n >= 3 && r.ms >= best.from && r.ms <= best.to ? 'var(--red)' : 'var(--ink-3)'}"></i></span>
          <span class="mono" style="font-size:12.5px">${fmt(r.ms)}</span></div>`).join(''); };
      const min = dated[0]?.ms || 0, max = dated[dated.length - 1]?.ms || 1;
      let bars = strip(dated, min, max);
      if (best.n >= 3 && (max - min) > 20 * Math.max(60e3, best.to - best.from)) {
        const pad = Math.max(60e3, (best.to - best.from) * 0.08);
        bars += `<p class="note-hand" style="margin:14px 0 6px">Zoom on the burst:</p>` + strip(dated.filter((r) => r.ms >= best.from && r.ms <= best.to), best.from - pad, best.to + pad);
      }
      const legacy = rows.filter((r) => r.legacy).map((r) => `<li><span class="mono">${esc(r.name)}</span>: sequential ID (account created before ~2014), date cannot be decoded.</li>`).join('');
      const known = ctx.sc.timeline?.ids || [];
      const matched = dated.filter((r) => known.includes(r.id)).length;
      let verdict = '';
      if (best.n >= 3) {
        const mins = Math.round((best.to - best.from) / 60000);
        const label = `${best.n} accounts created in ${mins} min (${fmt(best.from)} → ${fmt(best.to).slice(-8)})`;
        verdict = `<div class="callout" style="margin-top:14px"><b>Burst detected:</b> ${ctx.sc.timeline && matched >= ctx.sc.timeline.min ? C(ctx.sc.timeline.clue, label) : label}. Independent accounts are not born within the same hour.</div>`;
      } else verdict = `<div class="callout" style="margin-top:14px">No clear cluster. Add more IDs from the network.</div>`;
      return { html: `<div class="card" style="padding:14px 16px">${bars}${legacy ? `<ul class="muted" style="font-size:13.5px;margin:10px 0 0">${legacy}</ul>` : ''}</div>${verdict}` };
    },
  },
];

function fileSelect(ctx, filter) {
  const files = ctx.st.files.map((id) => [id, ctx.sc.files[id]]).filter(([, f]) => f && filter(f));
  if (!files.length) return `<p class="muted" style="margin:0">No files downloaded. Open a page and click a <span class="tag">⇩ file</span> to retrieve it.</p>`;
  return `<select class="input" name="file">${files.map(([id, f]) => `<option value="${id}">${f.name} — ${f.source}</option>`).join('')}</select>
    <button class="btn btn-primary">Analyse</button>`;
}

export const TOOL_GROUPS = ['Usernames', 'Email', 'Phone', 'Web', 'Domains', 'Files', 'GEOINT', 'Registries', 'Analysis'];

// Sun position (simplified NOAA algorithm): azimuth from north, elevation in degrees.
function solar(t, lat, lon) {
  const rad = Math.PI / 180, d = t / 86400000 + 2440587.5 - 2451545.0;
  const g = (357.529 + 0.98560028 * d) % 360, q = (280.459 + 0.98564736 * d) % 360;
  const L = q + 1.915 * Math.sin(g * rad) + 0.020 * Math.sin(2 * g * rad);
  const e = 23.439 - 0.00000036 * d;
  const ra = Math.atan2(Math.cos(e * rad) * Math.sin(L * rad), Math.cos(L * rad)) / rad;
  const dec = Math.asin(Math.sin(e * rad) * Math.sin(L * rad)) / rad;
  const gmst = (18.697374558 + 24.06570982441908 * d) % 24;
  const ha = ((gmst * 15 + lon - ra) % 360 + 540) % 360 - 180;
  const el = Math.asin(Math.sin(lat * rad) * Math.sin(dec * rad) + Math.cos(lat * rad) * Math.cos(dec * rad) * Math.cos(ha * rad)) / rad;
  const az = (Math.atan2(Math.sin(ha * rad), Math.cos(ha * rad) * Math.sin(lat * rad) - Math.tan(dec * rad) * Math.cos(lat * rad)) / rad + 180) % 360;
  return { az, el };
}

// Paris local time (daylight saving included) → UTC timestamp.
function parisToUTC(Y, M, D, h, mi) {
  const guess = Date.UTC(Y, M - 1, D, h, mi);
  const p = Object.fromEntries(new Intl.DateTimeFormat('en-GB', { timeZone: 'Europe/Paris', hourCycle: 'h23', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit' }).formatToParts(guess).map((x) => [x.type, x.value]));
  const asParis = Date.UTC(+p.year, +p.month - 1, +p.day, +p.hour, +p.minute);
  return guess - (asParis - guess);
}
