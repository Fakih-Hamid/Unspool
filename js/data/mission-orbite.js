// MISSION 02 — Operation Orbit (intermediate)
// Consented exposure audit of a 100% fictional person.
import { C, L, F, ART } from '../markup.js';

export default {
  id: 'orbite',
  code: 'MSN-02',
  title: 'Almost-Perfect Hygiene',
  level: 'Intermediate',
  duration: '40–60 min',
  skills: ['Discord', 'Snowflake', 'OPSEC residue', 'Stylometry', 'Wayback', 'EXIF', 'Inner circle'],
  pitch: "Your target did everything right: different usernames, empty profiles, no photos. You have to look where her brain left traces in spite of herself.",
  context: `The fictional company <b>Helion</b> is running an exposure audit to raise awareness among its staff. A volunteer employee gave written consent and provided a single piece of information: the username <b>silent_orbit_29</b>, which she used to comment on a YouTube video. The goal: show what an attacker could piece together, and write up <b>defensive recommendations</b>.`,
  seed: { id: 'root', type: 'pseudo', label: 'silent_orbit_29', note: 'Starting username (YouTube comment). Empty YouTube channel.' },

  objectives: [
    { key: 'discord', label: 'Discord creation date', clue: 'd_created' },
    { key: 'oldpseudo', label: 'Old username', clue: 'd_oldpseudo' },
    { key: 'email', label: 'Email', clue: 'd_email' },
    { key: 'correl', label: 'Account correlation', clue: 'st_match' },
    { key: 'prenom', label: 'First name + city', clue: 'wb_prenom' },
    { key: 'quartier', label: 'Neighborhood', clue: 'y_wazemmes' },
    { key: 'nom', label: 'Last name', clue: 'pdf_author' },
    { key: 'lieu', label: 'Regular hangout', clue: 'fr_bar' },
  ],

  report: [
    { key: 'nom', label: 'First and last name', accept: ['nina lambert', 'lambert nina'], answer: 'Nina Lambert' },
    { key: 'ville', label: 'City', accept: ['lille'], answer: 'Lille' },
    { key: 'quartier', label: 'Neighborhood', accept: ['wazemmes'], answer: 'Wazemmes' },
    { key: 'rue', label: 'Street (from the GPS)', accept: ['brasseurs'], contains: true, answer: 'Rue des Brasseurs' },
    { key: 'lieu', label: 'Regular hangout (bar)', accept: ['escale'], contains: true, answer: "L'Escale" },
    { key: 'email', label: 'Email found', accept: ['polaroid29@proton.me'], answer: 'polaroid29@proton.me' },
  ],

  steps: [
    { clue: 'd_exists', tool: 'discord', hint: "Sherlock and WhatsMyName find nothing? That's expected: Discord has no public profile URL. Use “Check a username” (the add-friend feature) in the Discord tool." },
    { clue: 'd_profile', tool: 'discord', hint: "To see a Discord profile, you have to share a server with it. Cyber profile → join a big cyber community, then look for the member." },
    { clue: 'd_created', tool: 'discord', hint: "A Discord account ID is a Snowflake: it contains its creation date. Copy the ID and decode it." },
    { clue: 'd_oldmsg', tool: 'discord', hint: "OPSEC residue: the “29” probably shows up elsewhere. Search for “29” in the server's messages, and look around 2021." },
    { clue: 's_flickr', tool: 'sherlock', hint: "The email prefix (polaroid…) points to a hobby. Run “polaroid29” through Sherlock." },
    { clue: 's_forum', tool: 'sherlock', hint: "The old username was abandoned, but it may have been used everywhere before. Run Sherlock on the old username." },
    { clue: 'g_github', tool: 'sherlock', hint: "Tech profile? The old username contains the fragment “ldb”. Try variants with the 29: ldb29, 29ldb…" },
    { clue: 'st_match', tool: 'stylo', hint: "Nothing proves yet that these accounts belong to the same person. Open the Discord profile, the GitHub and the Flickr to collect text samples, then compare them in Cross-analysis." },
    { clue: 'wb_prenom', tool: 'wayback', hint: "The ForumGeek profile returns a 404? The Wayback Machine may have a copy. Look up the profile URL." },
    { clue: 'f_gps', tool: 'exiftool', hint: "Download the Flickr photos and run every one of them through ExifTool. One slip is all it takes." },
    { clue: 'y_wazemmes', tool: 'reverse', hint: "The street sign photo may be known elsewhere. Run a reverse image search (Yandex-style engine)." },
    { clue: 'pdf_author', tool: 'exiftool', hint: "People clean their photos, rarely their PDFs. Download the PDF doc from the GitHub repo and run it through ExifTool." },
    { clue: 'fr_friend', tool: 'browser', hint: "The weak link is often the people around the target. Who contributes to the GitHub repo?" },
    { clue: 'fr_bar', tool: 'epieos', hint: "The friend shows his email in plain sight. Epieos → Google Maps reviews." },
  ],

  clues: {
    d_exists: { type: 'account', label: 'Discord · silent_orbit_29 (exists)', from: ['root'], status: 'confirme',
      pivot: "Sherlock can't test Discord (no public URL per username). The add-friend feature, however, confirms that the account exists.",
      defense: 'Turn off friend requests from “Everyone” (Privacy → Who can add you as a friend).' },
    d_profile: { type: 'account', label: 'Discord profile (CyberFR Hub) · ID 909541752838477447', from: ['d_exists'], status: 'confirme',
      pivot: "Sharing a server gives access to the profile, even an empty one. An empty profile is still useful: it has a unique, immutable identifier.",
      defense: 'Don\'t join large public servers with your main account.' },
    d_created: { type: 'date', label: 'Discord account created on 14/11/2021 at 21:34', from: ['d_profile'], status: 'confirme',
      pivot: "A Snowflake encodes the creation timestamp down to the millisecond. We now have a reference date: before 14/11/2021, the target must have been using another account.",
      defense: "Your ID is immutable and reveals when the account was created. Use a dedicated account for activities where you want to stay anonymous." },
    d_oldmsg: { type: 'info', label: 'Message from 22/03/2021 (old account)', from: ['d_created'], status: 'confirme',
      pivot: "An account that was abandoned but never deleted leaves all its messages visible. Searching for the “29” fragment before the creation date surfaces an old message.",
      defense: "Assume everything you post on a Discord server is archived (bots do it automatically). Share contact details in DMs." },
    d_oldpseudo: { type: 'pseudo', label: 'nina29_ldb (old username)', from: ['d_oldmsg'], status: 'hypothese',
      pivot: "An older, more revealing username: a likely first name, the 29 fragment and three letters. The OPSEC residue is confirmed.",
      defense: "Your brain reuses the same fragments (year, initials, lucky number). Generate your usernames at random." },
    d_email: { type: 'email', label: 'polaroid29@proton.me', from: ['d_oldmsg'], status: 'confirme',
      pivot: "An email given out publicly in a message. Its prefix already hints at a hobby: film photography.",
      defense: 'A hobby-related email prefix tells people where to look. Use random aliases.' },
    s_flickr: { type: 'account', label: 'Flickr · polaroid29', from: ['d_email'], status: 'hypothese',
      pivot: "The email prefix reused as a username leads to a Flickr account of film photos. It's a hypothesis: it still has to be tied to the target.",
      defense: 'Don\'t reuse an email prefix as a username.' },
    s_forum: { type: 'account', label: 'ForumGeek · nina29_ldb (profile deleted)', from: ['d_oldpseudo'], status: 'confirme',
      pivot: "Sherlock on the old username brings up old accounts. This one was deleted… but it may have been archived.",
      defense: 'Deleting an account doesn\'t delete its archives (Wayback Machine, caches, scrapers).' },
    g_github: { type: 'account', label: 'GitHub · ldb29', from: ['d_oldpseudo'], status: 'hypothese',
      pivot: "Iterating on the “ldb” fragment + 29 lands on a GitHub account. A dev profile: consistent with the target.",
      defense: 'Your GitHub is often public and very talkative: timestamped commits, emails in commits, attached files.' },
    st_match: { type: 'info', label: 'Writing style + hours: same author (high probability)', from: ['d_oldpseudo', 'g_github', 's_flickr'], status: 'confirme',
      pivot: "You can change your username, never the way you write. The same “So yeah,” tic at the start of sentences, the same ellipses, activity in the evening: combined, these signals tie the three accounts to a single person.",
      defense: "If anonymity really matters, change your style (rephrasing, round-trip translation) and your posting hours." },
    wb_prenom: { type: 'person', label: 'First name: Nina · computer science student', from: ['s_forum'], status: 'confirme',
      pivot: "The Wayback Machine kept the 2017 profile. Back then, the target signed with her first name and mentioned her degree.",
      defense: 'Anything you post today can be archived forever.' },
    wb_lille: { type: 'place', label: 'Lille', from: ['s_forum'], status: 'confirme',
      pivot: "The city appears in the archive. It matches the tram photos on Flickr.",
      defense: 'Avoid mentioning your city and your school on forums.' },
    y_lille: { type: 'place', label: 'Tram “Métropole Transports” → Lille network', from: ['s_flickr'], status: 'hypothese',
      pivot: "Street furniture (tram, signage) is enough to place a city, even before looking at metadata.",
      defense: "Public transport, shop signs and architecture geolocate a photo. Crop." },
    y_wazemmes: { type: 'place', label: 'Wazemmes neighborhood (Lille)', from: ['s_flickr', 'wb_lille'], status: 'confirme',
      pivot: "The reverse search finds the same intersection photographed by someone else, with a caption naming the neighborhood. We go from a city of 230,000 people to a single neighborhood.",
      defense: "Reverse image search (Yandex, Google Lens) finds a place even when cropped or filtered. A public photo of your neighborhood is public information." },
    f_gps: { type: 'place', label: 'GPS: rue des Brasseurs, Wazemmes', from: ['s_flickr'], status: 'confirme',
      pivot: "9 out of 10 photos cleaned… the 10th contains the iPhone's GPS coordinates. A single mistake is enough.",
      defense: "Automate metadata removal on export (iOS Shortcut, Android app, exiftool -all= in a script). Your memory will fail you one day." },
    pdf_author: { type: 'person', label: 'Last name: Nina LAMBERT (PDF author)', from: ['g_github'], status: 'confirme',
      pivot: "People clean their photos, rarely their documents. The Author field of a PDF exported from Word often contains the full name of the Office account.",
      defense: "Clean your PDFs and Office files too (File → Inspect Document, or exiftool / mat2)." },
    fr_friend: { type: 'person', label: 'Friend: Thomas Duval (contributor)', from: ['g_github'], status: 'confirme',
      pivot: "The target is careful; the people around her, much less so. Thomas shows his email in plain sight on GitHub.",
      defense: "Raise awareness among your friends and family. Your security also depends on what they post about you." },
    fr_bar: { type: 'place', label: "L'Escale bar · “Nina's birthday”", from: ['fr_friend', 'f_gps'], status: 'confirme',
      pivot: "A review by the friend of a bar about 150 m from the street found through the GPS. Regular hangout, close circle and neighborhood all line up.",
      defense: "Ask your friends and family not to mention or tag you in their reviews and posts." },
  },

  // ---------------- Tool datasets ----------------
  sherlock: {
    'silent_orbit_29': {},
    'nina29_ldb': {
      ForumGeek: { url: 'forumgeek.fr/u/nina29_ldb', clue: 's_forum' },
      Steam: { url: 'steamcommunity.com/id/nina29_ldb' },
      'Chess.com': { url: 'chess.com/member/nina29_ldb' },
    },
    'polaroid29': {
      Flickr: { url: 'flickr.com/photos/polaroid29', clue: 's_flickr' },
      Pinterest: { url: 'pinterest.com/polaroid29' },
    },
    'ldb29': { GitHub: { url: 'github.com/ldb29', clue: 'g_github' } },
    '29ldb': {},
    'nina29': { Instagram: { url: 'instagram.com/nina29' }, TikTok: { url: 'tiktok.com/@nina29' } },
  },
  whatsmyname: {
    'nina29_ldb': [
      { site: 'ForumGeek', cat: 'tech', url: 'forumgeek.fr/u/nina29_ldb', clue: 's_forum' },
      { site: 'Steam', cat: 'gaming', url: 'steamcommunity.com/id/nina29_ldb' },
    ],
    'polaroid29': [{ site: 'Flickr', cat: 'images', url: 'flickr.com/photos/polaroid29', clue: 's_flickr' }],
  },
  holehe: {
    'polaroid29@proton.me': { used: ['flickr', 'discord'] },
    'thomas.duval.dev@gmail.com': { used: ['spotify', 'strava', 'linkedin', 'twitter', 'eventbrite'] },
  },
  epieos: {
    'polaroid29@proton.me': `<div class="site-card"><h3 style="margin:0 0 6px">No linked Google account</h3>
      <p class="meta">This is a Proton address: no Google account, no Maps reviews. Good hygiene! You need to pivot another way (the “polaroid29” prefix as a username?).</p></div>`,
    'thomas.duval.dev@gmail.com': `
      <div class="site-card"><h3 style="margin:0 0 8px">Google account</h3>
        <div class="meta">Name: Thomas Duval · Public profile picture: yes</div></div>
      <div class="site-card"><h3 style="margin:0 0 8px">Google Maps reviews (27)</h3>
        <blockquote>★★★★★ <b>L'Escale</b> (bar) · Wazemmes, 59000 Lille<br>“${C('fr_bar', "Great night for Nina's birthday, the owner brought out the champagne 🍾 We'll be back!")}” — 4 months ago</blockquote>
        <blockquote>★★★★☆ <b>Halle aux Sucres Café</b><br><span class="meta">“Amazing brunch.” — 6 months ago</span></blockquote>
        <blockquote>★★☆☆☆ <b>Garage Express Lomme</b><br><span class="meta">“Pricey for what it is.” — 1 year ago</span></blockquote>
      </div>`,
  },
  discord: {
    users: { 'silent_orbit_29': 'd_exists', 'nina29_ldb': null, 'thomas_dvl': null },
    servers: [
      { id: 'cyberfr', name: 'CyberFR Hub', desc: 'The largest French-speaking cyber community: CTFs, peer help, threat watch. 48,210 members.',
        members: {
          'silent_orbit_29': { id: '909541752838477447', clue: 'd_profile', html: `
            <div class="site-head"><div class="avatar" style="background:#5865f2;color:#fff">?</div><div>
              <h3 style="margin:0">silent_orbit_29</h3><div class="meta">No bio · No badges · No mutual servers or friends visible</div></div></div>
            <p class="meta">User ID (right-click → Copy User ID): <code>909541752838477447</code></p>
            <p class="note-hand">Empty profile, good hygiene. But the ID itself holds a piece of information…</p>` },
          'nina29_ldb': { id: '541679979381181361', html: `
            <div class="site-head"><div class="avatar" style="background:#3ba55c;color:#fff">N</div><div>
              <h3 style="margin:0">nina29_ldb</h3><div class="meta">Inactive account · no bio</div></div></div>
            <p class="meta">ID: <code>541679979381181361</code></p>`, samples: ['sA'] },
        },
        messages: [
          { author: 'nina29_ldb', date: '22/03/2021 21:48', sample: 'sA', html: `Hi, I'm stuck on a web challenge, LFI with a PHP filter... So yeah, if anyone has a couple of hints, ${C('d_oldmsg', 'hit me up')}: ${C('d_email', 'polaroid29@proton.me')} — thanks in advance...`, clueAuthor: 'd_oldpseudo' },
          { author: 'r00tkit_lea', date: '29/03/2021 18:02', html: 'Reminder: the April 29 CTF, registration is open!' },
          { author: 'xX_Ryu', date: '12/01/2023 14:11', sample: 'sX', html: 'Yo everyone!! Anyone tried the new HTB box? honestly it\'s sooo good, rooted it in 29 min' },
          { author: 'sec_marc', date: '05/06/2022 10:30', html: 'The talk slides are up, page 29 for the Kerberos part.' },
          { author: 'admin', date: '01/01/2024 00:00', html: 'Happy New Year everyone 🎉 Remember to reread the server rules.' },
        ] },
      { id: 'devbox', name: 'DevBox FR', desc: 'Dev help (JS, Python, Go). 12,300 members.', members: {}, messages: [
        { author: 'jsguru', date: '03/02/2024 09:00', html: 'Anyone up for reviewing my PR?' },
      ] },
      { id: 'argentique', name: 'Argentique & Labo', desc: 'Film photography, home developing. 3,100 members.', members: {}, messages: [
        { author: 'grain_fin', date: '11/11/2023 20:00', html: 'Your favorite film labs in Lille?' },
      ] },
    ],
  },
  snowflakes: { '909541752838477447': 'd_created' },
  pages: {
    'forumgeek.fr/u/nina29_ldb': { skin: 'forum', title: '404 — ForumGeek', html: `
      <div class="brandbar">ForumGeek</div>
      <div class="site-card"><h2 style="margin:0 0 6px">404 — This profile no longer exists</h2>
      <p class="meta">The member has deleted their account.</p><p class="note-hand">The internet never forgets: this URL may have been archived…</p></div>` },
    'steamcommunity.com/id/nina29_ldb': { skin: 'x', title: 'Steam', html: `<div class="site-card"><h2 style="margin:0 0 6px">nina29_ldb</h2><p class="meta">This profile is private.</p></div>` },
    'chess.com/member/nina29_ldb': { skin: 'x', title: 'Chess.com', html: `<div class="site-card"><h2 style="margin:0 0 6px">nina29_ldb</h2><p class="meta">Member since 2016 · Country: 🇫🇷 · Last game: 2019.</p></div>` },
    'pinterest.com/polaroid29': { skin: 'x', title: 'Pinterest', html: `<div class="site-card"><h2 style="margin:0 0 6px">Polaroid29 (Marco R.)</h2><p class="meta">Boards: Italian recipes, Vespa. Nothing to do with the target: <b>same name / false positive</b>.</p></div>` },
    'instagram.com/nina29': { skin: 'x', title: 'Instagram', html: `<div class="site-card"><h2 style="margin:0 0 6px">nina29</h2><p class="meta">Brazilian pastry account. Username too generic: <b>false positive</b>.</p></div>` },
    'tiktok.com/@nina29': { skin: 'x', title: 'TikTok', html: `<div class="site-card"><h2 style="margin:0 0 6px">@nina29</h2><p class="meta">Dance account, 2 videos. Likely a <b>false positive</b>.</p></div>` },
    'flickr.com/photos/polaroid29': { skin: 'flickr', title: 'polaroid29 | Flickr', samples: ['sC'], html: `
      <div class="brandbar"><span class="f1">flick</span><span class="f2">r</span></div>
      <div class="site-head"><div class="avatar">P</div><div><h2 style="margin:0">polaroid29</h2><div class="meta">10 photos · Film, architecture, street scenes · Uploads on Sunday evenings</div></div></div>
      <div class="grid-2">
        <div class="thumb">${ART.stone_tram()}<div class="cap"><span>${C('y_lille', 'Morning tram')}</span>${F('ph_tram', 'tram.jpg')}</div></div>
        <div class="thumb">${ART.street_sign()}<div class="cap"><span>Street corner</span>${F('ph_sign', 'coin.jpg')}</div></div>
        <div class="thumb">${ART.market()}<div class="cap"><span>The market hall</span>${F('ph_market', 'halles.jpg')}</div></div>
        <div class="thumb">${ART.stone_tram()}<div class="cap"><span>Facades</span>${F('ph_facade', 'facades.jpg')}</div></div>
      </div>
      <div class="site-card" style="margin-top:12px"><b>The market hall</b> — <i>“Low-angle light this Sunday... So yeah, I pushed the development by one stop, the grain is there...”</i><div class="meta">Posted Sunday 20:12 · Kodak Tri-X 400</div></div>` },
    'github.com/ldb29': { skin: 'github', title: 'ldb29 · GitHub', samples: ['sB'], html: `
      <div class="brandbar">GitHub</div>
      <div class="site-head"><div class="avatar">L</div><div><h2 style="margin:0">ldb29</h2><div class="meta">3 repositories · Activity: mostly between 10 p.m. and midnight on weekdays</div></div></div>
      <div class="site-card">
        <h3 style="margin:0 0 4px">nginx-logparse</h3><div class="meta">Node.js · ★ 4</div>
        <p><b>README.md</b>: <i>“Small tool to parse nginx logs and spit out stats... So yeah, it's not perfect, but it gets the job done...”</i></p>
        <p><b>docs/</b> ${F('pdf_doc', 'rapport-outil.pdf')}</p>
        <p class="meta">Contributors: ldb29, ${L('github.com/thomas-dvl', 'thomas-dvl')}</p>
        <p class="meta">Latest commits: Tue 22:41 · Thu 23:17 · Mon 22:05</p>
      </div>
      <div class="site-card"><h3 style="margin:0 0 4px">dotfiles</h3><div class="meta">Shell</div></div>` },
    'github.com/thomas-dvl': { skin: 'github', title: 'thomas-dvl · GitHub', html: `
      <div class="brandbar">GitHub</div>
      <div class="site-head"><div class="avatar">TD</div><div><h2 style="margin:0">${C('fr_friend', 'Thomas Duval')}</h2><div class="meta">thomas-dvl · Backend dev @ Lille · 📧 thomas.duval.dev@gmail.com</div></div></div>
      <div class="site-card"><p style="margin:0">Pinned: <b>nginx-logparse</b> (with ldb29), <b>homelab</b></p></div>` },
    'carnet-de-balade.fr/2019/wazemmes': { skin: 'x', title: 'Carnet de balade', html: `
      <h2 style="margin:0 0 6px">A Sunday morning stroll through ${C('y_wazemmes', 'Wazemmes')}</h2>
      <div class="meta">Posted on 14/04/2019</div>
      <div class="thumb" style="max-width:420px;margin-top:10px">${ART.same_corner()}<div class="cap"><span>The rue des Brasseurs intersection, seen from the opposite sidewalk</span></div></div>
      <p>Street market, covered market hall, old facades… the liveliest neighborhood in Lille on a Sunday.</p>` },
    'maps.google.com/?q=50.6267,3.0491': { skin: 'google', title: 'Google Maps', html: `
      <div class="site-card"><h2 style="margin:0 0 6px">📍 50.6267, 3.0491</h2>
      <p>${C('f_gps', 'Rue des Brasseurs, 59000 Lille')} — Wazemmes neighborhood</p>
      <p class="meta">Nearby: Halles de Wazemmes (120 m), L'Escale bar (150 m), Gambetta metro (300 m)</p></div>` },
  },
  wayback: {
    'forumgeek.fr/u/nina29_ldb': [
      { date: '2017-05-12', html: `
        <div class="brandbar">ForumGeek</div>
        <div class="site-card"><h2 style="margin:0 0 4px">nina29_ldb</h2><div class="meta">Member since 2016 · 214 posts</div></div>
        <div class="site-card"><b>Re: Which laptop for the new school year?</b>
          <p>I'm doing a ${C('wb_prenom', 'computer science degree')} in ${C('wb_lille', 'Lille')}, we code a lot in C and Python... So yeah, 16 GB of RAM minimum I'd say...</p>
          <p>If needed, DM me or email nina.ldb29@laposte.net</p>
          <p>Best regards, <b>Nina</b></p></div>` },
      { date: '2018-09-02', html: `
        <div class="brandbar">ForumGeek</div>
        <div class="site-card"><h2 style="margin:0 0 4px">nina29_ldb</h2><div class="meta">Member since 2016 · 388 posts · Signature: “Nina — CS student”</div></div>` },
    ],
  },
  files: {
    ph_tram: { name: 'tram.jpg', kind: 'image', art: 'stone_tram', source: 'flickr.com/photos/polaroid29',
      exif: [['File Name', 'tram.jpg'], ['Make', '(removed)'], ['Software', 'Adobe Lightroom Classic 13.1'], ['__note', 'Metadata stripped on export. Good habit.']],
      reverse: `<p class="meta">Similar images: the Lille metropolitan tramway (lines R and T, “le Mongy”). No exact match.</p>
        <p>→ ${C('y_lille', 'The street furniture points to Lille')}</p>` },
    ph_sign: { name: 'coin.jpg', kind: 'image', art: 'street_sign', source: 'flickr.com/photos/polaroid29',
      exif: [['File Name', 'coin.jpg'], ['Software', 'Adobe Lightroom Classic 13.1'], ['__note', 'Cleaned.']],
      reverse: `<p><b>1 location match</b> (not the same photo, same intersection, different angle):</p>
        <div class="site-card">${L('carnet-de-balade.fr/2019/wazemmes', 'carnet-de-balade.fr — “A Sunday morning stroll through Wazemmes”')}<div class="meta">2019 · same “…NE DES BRASSEURS” sign, same tree</div></div>` },
    ph_market: { name: 'halles.jpg', kind: 'image', art: 'market', source: 'flickr.com/photos/polaroid29',
      exif: [
        ['File Name', 'halles.jpg'], ['Make', 'Apple'], ['Camera Model Name', 'iPhone 13'], ['Software', '17.1'],
        ['Date/Time Original', '2023:10:08 17:42:19'], ['Exposure Time', '1/120'], ['F Number', '1.6'],
        ['GPS Latitude', '50 deg 37\' 36.12" N'], ['GPS Longitude', '3 deg 2\' 56.76" E'],
        ['GPS Position', '50.6267 N, 3.0491 E'],
        ['__link', 'maps.google.com/?q=50.6267,3.0491'],
        ['__note', "Forgot to clean this one: precise GPS coordinates (smartphone). It's a negative scanned with the iPhone."],
      ],
      reverse: '<p class="meta">Covered market halls: several possible cities. No exact match.</p>' },
    ph_facade: { name: 'facades.jpg', kind: 'image', art: 'stone_tram', source: 'flickr.com/photos/polaroid29',
      exif: [['File Name', 'facades.jpg'], ['Software', 'Adobe Lightroom Classic 13.1'], ['__note', 'Cleaned.']],
      reverse: '<p class="meta">No match.</p>' },
    pdf_doc: { name: 'rapport-outil.pdf', kind: 'pdf', art: 'pdf', source: 'github.com/ldb29',
      exif: [
        ['File Name', 'rapport-outil.pdf'], ['File Type', 'PDF'], ['PDF Version', '1.7'], ['Page Count', '6'],
        ['Title', 'nginx-logparse — technical documentation'], ['Author', C('pdf_author', 'Nina Lambert')],
        ['Creator', 'Microsoft® Word for Microsoft 365'], ['Create Date', '2023:02:14 22:51:07+01:00'],
        ['__note', 'The Author field comes from the Microsoft 365 account used to export the document.'],
      ] },
  },
  samples: {
    sA: { persona: 'nina29_ldb (Discord, 2021)', when: 'Mon 22/03/2021 · 21:48', text: "Hi, I'm stuck on a web challenge, LFI with a PHP filter... So yeah, if anyone has a couple of hints, hit me up — thanks in advance..." },
    sB: { persona: 'ldb29 (GitHub README)', when: 'commits Tue/Thu/Mon · 22:05–23:17', text: "Small tool to parse nginx logs and spit out stats... So yeah, it's not perfect, but it gets the job done..." },
    sC: { persona: 'polaroid29 (Flickr)', when: 'Sun · 20:12', text: "Low-angle light this Sunday... So yeah, I pushed the development by one stop, the grain is there..." },
    sX: { persona: 'xX_Ryu (Discord, control)', when: 'Thu · 14:11', text: "Yo everyone!! Anyone tried the new HTB box? honestly it's sooo good, rooted it in 29 min" },
  },
  stylo: {
    require: ['sA', 'sB', 'sC'], clue: 'st_match',
    tics: [['"..."', '\\.\\.\\.'], ['"So yeah,"', 'so yeah,'], ['"!!"', '!!']],
    verdict: 'All three samples share the same tics: “So yeah,” at the start of sentences, repeated ellipses, similar sentence length, and activity in the evening and on Sunday.',
    clueText: 'The three accounts very likely belong to the same person',
  },
  overpass: [],
  pappers: [],
  search: [
    { terms: ['nina29_ldb'], results: [
      { title: 'nina29_ldb — ForumGeek', url: 'forumgeek.fr/u/nina29_ldb', snippet: '(cached page unavailable) Member since 2016…' },
      { title: 'Steam Community :: nina29_ldb', url: 'steamcommunity.com/id/nina29_ldb', snippet: 'This profile is private.' },
    ] },
    { terms: ['polaroid29'], results: [
      { title: 'polaroid29 | Flickr', url: 'flickr.com/photos/polaroid29', snippet: 'Film, architecture, street scenes…' },
      { title: 'Polaroid29 (Marco R.) | Pinterest', url: 'pinterest.com/polaroid29', snippet: 'Italian recipes, Vespa…' },
    ] },
    { terms: ['ldb29'], results: [{ title: 'ldb29 · GitHub', url: 'github.com/ldb29', snippet: 'nginx-logparse — Small tool to parse nginx logs…' }] },
    { terms: ['wazemmes', 'brasseurs'], results: [{ title: 'A Sunday morning stroll through Wazemmes — Carnet de balade', url: 'carnet-de-balade.fr/2019/wazemmes', snippet: 'The rue des Brasseurs intersection…' }] },
  ],
};
