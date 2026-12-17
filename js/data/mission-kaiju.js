// MISSION 01 — Operation Kaiju (beginner)
// 100% fictional target. Any resemblance to a real person is purely coincidental.
import { C, L, F, ART } from '../markup.js';

export default {
  id: 'kaiju',
  code: 'MSN-01',
  title: 'The Ghost Seller',
  level: 'Beginner',
  duration: '20–30 min',
  skills: ['SOCMINT', 'Email', 'Pattern of life', 'GEOINT', 'Public records'],
  pitch: "A retro console seller scammed several buyers, then vanished. All you have is his username. Build a solid case file for the report to the authorities.",
  context: `A consumer association has received 6 complaints about the seller <b>retro_kaiju77</b>: consoles paid for, never shipped. The victims are going to file a police report; your job is to prepare an <b>identification file</b> based solely on open sources, to be handed to investigators. Nothing is published, nobody is contacted.`,
  seed: { id: 'root', type: 'pseudo', label: 'retro_kaiju77', note: 'Starting username, provided by the victims.' },

  objectives: [
    { key: 'ville', label: 'City', clue: 'c_nantes' },
    { key: 'email', label: 'Email address', clue: 'c_email' },
    { key: 'prenom', label: 'First name', clue: 'c_prenom' },
    { key: 'quartier', label: 'Neighborhood', clue: 'c_quartier' },
    { key: 'immeuble', label: 'Likely building', clue: 'c_building' },
    { key: 'identite', label: 'Full identity', clue: 'c_nom' },
  ],

  report: [
    { key: 'nom', label: 'First and last name', accept: ['julien morand', 'morand julien'], answer: 'Julien Morand' },
    { key: 'email', label: 'Email', accept: ['kaiju.retro77@gmail.com'], answer: 'kaiju.retro77@gmail.com' },
    { key: 'ville', label: 'City', accept: ['nantes'], answer: 'Nantes' },
    { key: 'quartier', label: 'Neighborhood', accept: ['chantenay'], answer: 'Chantenay' },
    { key: 'adresse', label: 'Address (street)', accept: ['lamaneurs'], contains: true, answer: '12 boulevard des Lamaneurs' },
  ],

  steps: [
    { clue: 'c_vinted', tool: 'sherlock', hint: 'Start with reflex #1: run Sherlock on the starting username to see where it exists.' },
    { clue: 'c_forum', tool: 'whatsmyname', hint: "Sherlock doesn't know every site. Run the same username through WhatsMyName: it covers other platforms, such as old forums." },
    { clue: 'c_nantes', tool: 'browser', hint: 'Open the Vinted profile: people who sell physical goods often display a city.' },
    { clue: 'c_email', tool: 'browser', hint: "Old forum profiles have chatty bios. Open the RetroZone profile (the link is in the WhatsMyName results)." },
    { clue: 'c_prenom', tool: 'epieos', hint: "Got a Gmail address? Run it through Epieos: it queries Google without alerting the target and shows the account and its Maps reviews." },
    { clue: 'c_quartier', tool: 'epieos', hint: "Look at WHERE the Google Maps reviews are. Three businesses within 300 m of each other is a pattern of life." },
    { clue: 'c_photo', tool: 'browser', hint: "The X account hasn't been exploited yet. Check whether it posted any photos taken from home." },
    { clue: 'c_busway', tool: 'browser', hint: "Take a close look at the balcony photo (the “Inspect” button): signs, transit line, type of avenue." },
    { clue: 'c_building', tool: 'overpass', hint: 'Overpass Turbo lets you list specific OSM objects. Look for the bus stops of line C5, then compare each candidate with the photo.' },
    { clue: 'c_brand', tool: 'browser', hint: "The GitHub account found by Sherlock hasn't been opened yet. A README can reveal a project… or a trade name." },
    { clue: 'c_nom', tool: 'pappers', hint: "In France, company registers are public. Search for the trade name on Pappers." },
  ],

  clues: {
    c_vinted: { type: 'account', label: 'Vinted · retro_kaiju77', from: ['root'], status: 'confirme',
      pivot: "Sherlock tests the username on hundreds of sites. A Vinted account is a valuable pivot: anyone selling physical goods has to say where they ship from.",
      defense: "Use a different username on each platform. The same username everywhere is the easiest pivot there is." },
    c_x: { type: 'account', label: 'X · @retro_kaiju77', from: ['root'], status: 'confirme',
      pivot: "An active X account: keep it for later. Photos and posting dates make it a good source for GEOINT.",
      defense: 'Make your account private if you post personal photos.' },
    c_github: { type: 'account', label: 'GitHub · retro-kaiju77', from: ['root'], status: 'hypothese',
      pivot: "Sherlock surfaces a GitHub account with a very similar username. It stays a hypothesis until a link with the target is corroborated.",
      defense: "Don't keep personal and business projects on the same account as your hobby usernames." },
    c_forum: { type: 'account', label: 'RetroZone (forum, inactive since 2019)', from: ['root'], status: 'confirme',
      pivot: "WhatsMyName covers sites Sherlock doesn't know. Old forums are gold: people were less careful back then, and the Internet never forgets.",
      defense: 'Delete your old accounts. An abandoned account stays online and linked to your current username.' },
    c_nantes: { type: 'place', label: 'Nantes (44)', from: ['c_vinted'], status: 'hypothese',
      pivot: "We go from a virtual username to a real city. The search area shrinks from the whole world to a single city.",
      defense: "On selling platforms, give a broad shipping location (the département) or use a pickup point." },
    c_email: { type: 'email', label: 'kaiju.retro77@gmail.com', from: ['c_forum'], status: 'confirme',
      pivot: "A username gives you clues; an email gives you keys. The email links accounts together and unlocks dedicated tools (Holehe, Epieos).",
      defense: 'Use email aliases (SimpleLogin, addy.io, Proton): one alias per service, never displayed publicly.' },
    c_strava: { type: 'account', label: 'Strava (email registered)', from: ['c_email'], status: 'confirme',
      pivot: "Holehe uses the “forgot password” feature to find out where the email is registered, without alerting the target. Strava points to an athletic profile, and its GPS tracks are often public.",
      defense: 'On Strava, hide the start and end of your routes (privacy zones) and make your profile private.' },
    c_prenom: { type: 'person', label: 'First name: Julien (Google account “Julien M.”)', from: ['c_email'], status: 'hypothese',
      pivot: "Epieos queries the Google services linked to the email. A Google account's display name often leaks a first name and an initial.",
      defense: "Give your “hobby” Google account a neutral display name." },
    c_reviews: { type: 'info', label: '3 Google Maps reviews · 300 m radius', from: ['c_email'], status: 'confirme',
      pivot: "Google Maps reviews are public and tied to the account. They sketch a pattern of life: where the person eats, works out, goes out.",
      defense: 'In Google Maps, make your contributor profile private, or post reviews from a separate account.' },
    c_quartier: { type: 'place', label: 'Chantenay neighborhood (Nantes)', from: ['c_reviews', 'c_nantes'], status: 'hypothese',
      pivot: "A bar, a gym and a bakery within 300 m: the person most likely lives or works in the middle of that triangle.",
      defense: "Vary the places you review, or don't review the ones in your immediate daily routine." },
    c_photo: { type: 'file', label: 'Photo “view from the balcony” (X)', from: ['c_x'], status: 'confirme',
      pivot: "A photo taken from home is raw material for geolocation: architecture, street furniture, shadows.",
      defense: 'Before posting a view from your home, ask yourself: could a stranger find this street?' },
    c_busway: { type: 'info', label: '“C5” sign (busway) + tree-lined avenue', from: ['c_photo'], status: 'confirme',
      pivot: "A transit line sign narrows things down enormously: you can list that line's stops in the neighborhood.",
      defense: 'Crop or blur signs, numbers and shopfronts before posting.' },
    c_building: { type: 'place', label: 'Building facing the “Lamaneurs” stop', from: ['c_busway', 'c_quartier'], status: 'hypothese',
      pivot: "Overpass Turbo isolated 3 C5 stops in the area, and only one matches the photo: a tree-lined avenue with a building with continuous balconies across the street. It still needs to be confirmed by an independent source.",
      defense: "OpenStreetMap data is open and very precise. Assume that any visible piece of urban infrastructure can be searched for." },
    c_brand: { type: 'info', label: 'Trade name: KAIJU RETRO', from: ['c_github'], status: 'confirme',
      pivot: "The README mentions “the KAIJU RETRO shop” and refurbishing consoles, which confirms the link with the seller. A trade name is a pivot to official registers.",
      defense: 'Keep your professional projects separate from your personal usernames.' },
    c_company: { type: 'info', label: 'EI KAIJU RETRO (Pappers)', from: ['c_brand'], status: 'confirme',
      pivot: "Company data is public in France: owner, registered office, date of incorporation.",
      defense: 'A sole trader can register their business address somewhere other than their home (a business domiciliation service).' },
    c_nom: { type: 'person', label: 'Julien MORAND', from: ['c_company', 'c_prenom'], status: 'confirme',
      pivot: "The first name found via Epieos matches the company owner. Two independent sources: the identity is confirmed.",
      defense: "Think about the big picture: each piece of information is harmless on its own; it's the cross-referencing that identifies you." },
    c_adresse: { type: 'place', label: '12 bd des Lamaneurs, 44100 Nantes', from: ['c_company', 'c_building'], status: 'confirme',
      pivot: "The registered office address matches the building isolated through GEOINT. Two independent methods converge: that's solid corroboration.",
      defense: "A business domiciliation service keeps your home address out of public registers." },
  },

  // ---------------- Tool datasets ----------------
  sherlock: {
    'retro_kaiju77': {
      GitHub: { url: 'github.com/retro-kaiju77', clue: 'c_github', note: 'variant with a hyphen' },
      Vinted: { url: 'vinted.fr/member/retro_kaiju77', clue: 'c_vinted' },
      X: { url: 'x.com/retro_kaiju77', clue: 'c_x' },
      Reddit: { url: 'reddit.com/user/retro_kaiju77' },
    },
    'retro-kaiju77': { GitHub: { url: 'github.com/retro-kaiju77', clue: 'c_github' } },
    'kaiju.retro77': {},
  },
  whatsmyname: {
    'retro_kaiju77': [
      { site: 'Vinted', cat: 'shopping', url: 'vinted.fr/member/retro_kaiju77', clue: 'c_vinted' },
      { site: 'X (Twitter)', cat: 'social', url: 'x.com/retro_kaiju77', clue: 'c_x' },
      { site: 'RetroZone Forum', cat: 'gaming', url: 'retrozone-forum.fr/membre/retro_kaiju77', clue: 'c_forum' },
      { site: 'Speedrun.com', cat: 'gaming', url: 'speedrun.com/users/retro_kaiju77' },
    ],
  },
  holehe: {
    'kaiju.retro77@gmail.com': { used: ['strava', 'spotify', 'vinted', 'leboncoin', 'discord'], clues: { strava: 'c_strava' } },
  },
  epieos: {
    'kaiju.retro77@gmail.com': `
      <div class="site-card">
        <h3 style="margin:0 0 8px">Google account</h3>
        <div class="meta">Name: ${C('c_prenom', 'Julien M.')} · GAIA ID: 10848213377219034… · Profile last edited: 2024-02-11</div>
        <div class="meta" style="margin-top:6px">Public calendar: no · Public photos: no</div>
      </div>
      <div class="site-card">
        <h3 style="margin:0 0 8px">Google Maps reviews (3) — ${C('c_reviews', 'all within 300 m of each other')}</h3>
        <blockquote>★★★★★ <b>Le Hublot</b> (bar) · ${C('c_quartier', 'Chantenay, 44100 Nantes')}<br><span class="meta">“My Friday night hangout, great beers.” — 3 months ago</span></blockquote>
        <blockquote>★★★★☆ <b>Fit Arena Chantenay</b> (gym)<br><span class="meta">“Well equipped, open late, handy on the way home from work.” — 5 months ago</span></blockquote>
        <blockquote>★★★★★ <b>Au Pain Doré</b> (bakery)<br><span class="meta">“Best baguette in the neighborhood, 2 minutes from my place.” — a year ago</span></blockquote>
      </div>`,
  },
  pages: {
    'vinted.fr/member/retro_kaiju77': { skin: 'vinted', title: 'retro_kaiju77 | Vinted', html: `
      <div class="brandbar">Vinted</div>
      <div class="site-head"><div class="avatar">RK</div><div>
        <h2 style="margin:0">retro_kaiju77</h2>
        <div class="meta">★★☆☆☆ (31 reviews) · 📍 ${C('c_nantes', 'Nantes, France')} · Last seen: 2 months ago</div>
      </div></div>
      <div class="grid-2">
        <div class="thumb">${ART.consoles()}<div class="cap"><span>SNES bundle + 2 controllers</span><b>€140</b></div></div>
        <div class="thumb">${ART.consoles()}<div class="cap"><span>Refurbished Game Boy Color</span><b>€95</b></div></div>
      </div>
      <h3 style="margin-top:18px">Recent reviews</h3>
      <blockquote>★☆☆☆☆ “Paid 5 weeks ago, never received anything, no longer replying.”</blockquote>
      <blockquote>★☆☆☆☆ “Scam. Parcel never shipped.”</blockquote>` },
    'retrozone-forum.fr/membre/retro_kaiju77': { skin: 'forum', title: 'RetroZone — Profile', html: `
      <div class="brandbar">RetroZone · The retro gaming forum</div>
      <div class="site-card">
        <h2 style="margin:0 0 4px">retro_kaiju77</h2>
        <div class="meta">Member since 2014 · 812 posts · Last active: 06/17/2019</div>
        <h3>Bio</h3>
        <p>Nintendo/Sega collector, I repair and resell consoles. For trades or orders, email me: ${C('c_email', 'kaiju.retro77@gmail.com')} 👾</p>
      </div>
      <div class="site-card"><b>Latest post</b> — “Selling a bunch of Game Boys that need fixing up, local pickup possible in Nantes.”</div>` },
    'x.com/retro_kaiju77': { skin: 'x', title: '@retro_kaiju77 / X', html: `
      <div class="site-head"><div class="avatar">RK</div><div><h2 style="margin:0">Kaiju 👾</h2><div class="meta">@retro_kaiju77 · Joined March 2016</div></div></div>
      <div class="site-card">
        <p style="margin:0 0 8px">Weekend at last. Nice view from the balcony ☀️</p>
        <div class="thumb" style="max-width:420px">${ART.balcony()}<div class="cap"><span>${C('c_photo', 'photo · Apr 14 · 5:52 PM')}</span>${F('balcon_x', 'balcon.jpg')}</div></div>
        <details style="margin-top:10px"><summary class="link">Inspect the photo up close</summary>
          <ul>
            <li>Wide, tree-lined two-way avenue with a dedicated bus lane down the middle</li>
            <li>On the opposite sidewalk: ${C('c_busway', 'a pole with a blue “C5” sign')}, probably a busway stop</li>
            <li>Building across the street: light-colored facade, 5 floors. Shot from above, from a <b>continuous balcony</b> (3rd–4th floor)</li>
            <li>Long shadows pointing southeast: low sun, late afternoon</li>
          </ul>
        </details>
      </div>
      <div class="site-card"><p style="margin:0">Anyone still got N64 cartridges for sale? I refurbish everything 🛠️</p><div class="meta">Feb 8</div></div>` },
    'github.com/retro-kaiju77': { skin: 'github', title: 'retro-kaiju77 · GitHub', html: `
      <div class="brandbar">GitHub</div>
      <div class="site-head"><div class="avatar">K</div><div><h2 style="margin:0">retro-kaiju77</h2><div class="meta">2 repositories · 14 contributions this year</div></div></div>
      <div class="site-card">
        <h3 style="margin:0 0 4px">kaiju-stock-manager</h3>
        <div class="meta">Python · updated 3 months ago</div>
        <p><b>README.md</b>: Small inventory management script for ${C('c_brand', 'the KAIJU RETRO shop')} (refurbishing and selling retro consoles). Syncs listings on Vinted and leboncoin.</p>
      </div>
      <div class="site-card"><h3 style="margin:0 0 4px">dotfiles</h3><div class="meta">Shell · updated a year ago</div></div>` },
    'reddit.com/user/retro_kaiju77': { skin: 'x', title: 'Reddit', html: `
      <div class="site-card"><h2 style="margin:0 0 6px">Sorry, nobody on Reddit goes by that name.</h2>
      <p class="meta">Sherlock reported a “hit”, but the page says the account doesn't exist: <b>it's a false positive</b>. Always check manually.</p></div>` },
    'speedrun.com/users/retro_kaiju77': { skin: 'x', title: 'speedrun.com', html: `
      <div class="site-card"><h2 style="margin:0 0 6px">retro_kaiju77</h2><p class="meta">2 runs (Super Mario Land, any%). No personal information.</p></div>` },
  },
  files: {
    balcon_x: { name: 'balcon.jpg', kind: 'image', art: 'balcony', source: 'x.com/retro_kaiju77',
      exif: [
        ['File Name', 'balcon.jpg'], ['File Size', '212 kB'], ['File Type', 'JPEG'], ['Image Width', '1200'], ['Image Height', '825'],
        ['Encoding Process', 'Baseline DCT, Huffman coding'], ['Color Components', '3'],
        ['__note', "No EXIF data: X (like most social networks) strips metadata on upload. The date can be read from the post itself."],
      ],
      reverse: `<p class="meta">No exact match. Similar images: tree-lined avenues in France, with no obvious connection.</p>
        <p class="note-hand">Reverse image search works well when the photo (or the same place) has already been published elsewhere. Here, you're better off exploiting the <b>visual details</b>.</p>` },
  },
  overpass: [
    { match: [/bus_stop|platform|public_transport/i, /c5/i], title: 'Line C5 stops in the displayed area (Chantenay)',
      points: [
        { name: '“Lamaneurs” stop', x: 120, y: 120, note: 'Street View: tree-lined avenue with a dedicated bus lane; light-colored building with continuous balconies across the street. <b>Matches the photo.</b>', clue: 'c_building' },
        { name: '“Hangar Bleu” stop', x: 250, y: 190, note: "Street View: warehouse area with no trees or apartment buildings. Doesn't match." },
        { name: '“Cormorans” stop', x: 330, y: 80, note: "Street View: narrow street, low houses. Doesn't match the high-angle view." },
      ] },
    { match: [/bus_stop|platform|public_transport/i], title: 'All bus stops in the displayed area',
      points: Array.from({ length: 14 }, (_, i) => ({ name: `Stop #${i + 1}`, x: 40 + (i * 53) % 340, y: 40 + (i * 37) % 220, note: 'Too many candidates: refine the query with the line seen in the photo (route_ref).' })) },
  ],
  pappers: [
    { terms: ['kaiju'], html: `
      <div class="site-card">
        <h2 style="margin:0 0 4px">KAIJU RETRO <span class="meta">· ${C('c_company', 'Sole trader (EI)')}</span></h2>
        <div class="meta">SIREN 9•• ••• ••• · Registered 09/03/2021 · Active</div>
        <p><b>Business activity</b>: repair of computers and peripheral equipment (95.11Z). Sale of refurbished consoles.</p>
        <p><b>Owner</b>: Mr. ${C('c_nom', 'Julien MORAND')}, born 03/1994</p>
        <p><b>Registered office</b>: ${C('c_adresse', '12 boulevard des Lamaneurs, 44100 Nantes')}</p>
      </div>` },
    { terms: ['julien', 'nantes'], html: `<p class="meta">143 results for “julien” in Nantes. Too broad without another detail (last name, trade name, address).</p>` },
    { terms: ['morand'], html: `<p class="meta">Several company owners named “MORAND” in France. Only one in Nantes: <b>KAIJU RETRO</b> (EI). Search for “kaiju” to get the full record.</p>` },
  ],
  search: [
    { terms: ['retro_kaiju77'], results: [
      { title: 'retro_kaiju77 | Vinted', url: 'vinted.fr/member/retro_kaiju77', snippet: "Browse retro_kaiju77's items · Nantes · 31 reviews…" },
      { title: 'Kaiju 👾 (@retro_kaiju77) / X', url: 'x.com/retro_kaiju77', snippet: 'Weekend at last. Nice view from the balcony…' },
      { title: 'retro_kaiju77 — RetroZone', url: 'retrozone-forum.fr/membre/retro_kaiju77', snippet: 'Nintendo/Sega collector, I repair and resell consoles…' },
    ] },
    { terms: ['kaiju.retro77@gmail.com'], results: [
      { title: 'retro_kaiju77 — RetroZone', url: 'retrozone-forum.fr/membre/retro_kaiju77', snippet: '…email me: kaiju.retro77@gmail.com 👾' },
    ] },
    { terms: ['kaiju', 'retro'], results: [
      { title: 'KAIJU RETRO (Nantes) — Pappers', url: 'pappers.fr/entreprise/kaiju-retro', snippet: 'Sole trader · Console repair · Nantes 44100' },
      { title: 'retro-kaiju77 · GitHub', url: 'github.com/retro-kaiju77', snippet: 'kaiju-stock-manager — inventory management for the KAIJU RETRO shop' },
    ] },
  ],
  extraPages: {
    'pappers.fr/entreprise/kaiju-retro': 'pappers:kaiju',
  },
  discord: { users: {}, servers: [] },
  wayback: {},
  samples: {},
};
