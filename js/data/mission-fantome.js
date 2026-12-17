// MISSION 03 — The ghost account (advanced)
// Fake-account network, entirely fictional: people, accounts, sites and companies are made up.
// The phone number is in the 06 39 98 xx xx range, reserved by ARCEP for works of fiction.
import { C, L, F, ART } from '../markup.js';

const FAKES = [
  ['verite_rennes35', '1764033738175415272', 'Rennes Truths'],
  ['rennes_alerte', '1764034883220407309', 'Rennes Alert'],
  ['clara_b_35', '1764035709498295346', 'Clara B.'],
  ['hygiene_watch_bzh', '1764037085230007383', 'Hygiene Watch BZH'],
  ['jeanmarc_rns', '1764037928285111420', 'Jean-Marc'],
  ['consomm_averti', '1764039006221239457', 'Informed Consumer'],
  ['lea_dubreil', '1764040398730167494', 'Léa Dubreil'],
  ['bzh_infos_vraies', '1764041308894135531', 'BZH Real News'],
  ['sophie_k_rennes', '1764043481543607568', 'Sophie K.'],
];
const GENUINE = [['marine_rennes', '612938471', 'Marine'], ['pottery_lover35', '1168943122609079642', 'Pottery lover']];
const AVATARS = { clara_b_35: 'av_clara', lea_dubreil: 'av_lea', sophie_k_rennes: 'av_sophie' };
const TWEETS = {
  verite_rennes35: "What Atelier Mira doesn't want you to know. It's all here 👉 rennes-verites.info",
  rennes_alerte: 'ALERT: damning report on a Rennes ceramics studio. rennes-verites.info',
  clara_b_35: "Honestly go read the article!!! ur gonna be scared of what's going on in that studio... rennes-verites.info",
  hygiene_watch_bzh: 'Lead in the glazes? We looked into it. rennes-verites.info',
  jeanmarc_rns: 'Honestly I had no idea!!! if ur a parent share this everywhere, disgusting rennes-verites.info',
  consomm_averti: 'Boycott Atelier Mira. Proof: rennes-verites.info',
  lea_dubreil: 'I bought bowls there for my kids 😱 rennes-verites.info',
  bzh_infos_vraies: "The media stay silent. We won't. rennes-verites.info",
  sophie_k_rennes: 'Honestly if ur still buying from them... this should be illegal!!! rennes-verites.info',
  marine_rennes: "This site is nonsense. I've been buying from Atelier Mira for 3 years, never had a problem. Be wary of rennes-verites.info",
  pottery_lover35: 'Does anyone know who is behind rennes-verites.info? No author, no sources…',
};

const searchPage = () => `
  <div class="site-card" style="margin-bottom:14px"><b>Search: "rennes-verites.info"</b> · <b>Latest</b> tab
    <p class="meta" style="margin:6px 0 0">${C('n_network', '11 accounts share the link, 9 of them in the first 3 days')} · IDs shown by the analysis extension</p></div>
  ${[...FAKES, ...GENUINE].map(([h, id, name]) => `
    <div class="site-card" style="display:grid;grid-template-columns:48px 1fr;gap:12px">
      <div class="avatar" style="width:48px;height:48px;font-size:15px">${name[0]}</div>
      <div><b>${name}</b> <span class="meta">@${h} · ID ${id}</span>
        <p style="margin:4px 0 6px">${TWEETS[h]}</p>
        ${AVATARS[h] ? F(AVATARS[h], `avatar_${h}.jpg`) : ''}</div>
    </div>`).join('')}
  <details class="site-card"><summary class="link">Copy the list of IDs</summary>
    <pre style="font:12.5px var(--mono);white-space:pre-wrap;margin:8px 0 0">${[...FAKES, ...GENUINE].map(([h, id]) => `${h} ${id}`).join('\n')}</pre></details>`;

const avatarFile = (id, h, hue, hair) => ({
  name: `avatar_${h}.jpg`, kind: 'image', art: 'portrait', artArgs: [hue, hair], source: 'x.com/search?q=rennes-verites.info',
  exif: [['File Name', `avatar_${h}.jpg`], ['Image Width', '400'], ['Image Height', '400'], ['__note', 'X strips metadata from avatars. Try a reverse image search instead.']],
  reverse: `<p><b>Exact match</b>: the same photo exists elsewhere.</p>
    <div class="site-card">Stock photo "Smiling woman portrait, plain background" · <span class="meta">uploaded in 2019, paid licence</span></div>
    <div class="site-card">Also used by 14 other unrelated profiles (dating sites, customer reviews…)</div>
    <p>→ ${C('n_avatars', 'The network\'s avatars are stock photos')}</p>`,
});

export default {
  id: 'fantome',
  code: 'MSN-03',
  title: 'The Ghost Account',
  level: 'Advanced',
  duration: '45–75 min',
  skills: ['Fake-account network', 'Timeline', 'WHOIS history', 'Tracking IDs', 'Phone numbers', 'Breaches (HIBP)', 'Stylometry'],
  pitch: 'Nine accounts and an anonymous website accuse a ceramics studio of selling toxic tableware. Prove it is a coordinated campaign and trace it back to the operator.',
  context: `Since early March, <b>Atelier Mira</b>, a small (fictional) ceramics studio in Rennes, has been hit by a wave of accusations: an anonymous website, <b>rennes-verites.info</b>, and X accounts amplifying it. Its sales are collapsing. Its lawyer asks you for a <b>factual file</b> for two purposes: a report of coordinated inauthentic behaviour to X, and a complaint for disparagement. You contact no one and you publish nothing.`,
  seed: { id: 'root', type: 'account', label: '@verite_rennes35', note: 'First account reported by the victim.' },

  objectives: [
    { key: 'network', label: 'Network spotted', clue: 'n_network' },
    { key: 'burst', label: 'Coordination proven', clue: 'n_burst' },
    { key: 'avatars', label: 'Fake profiles demonstrated', clue: 'n_avatars' },
    { key: 'whois', label: 'Former registrant', clue: 'n_whois_email' },
    { key: 'ua', label: 'Site linked by tracking ID', clue: 'n_ua_link' },
    { key: 'phone', label: 'Phone cross-check', clue: 'n_phone_match' },
    { key: 'operator', label: 'Operator identified', clue: 'n_pappers' },
    { key: 'motive', label: 'Motive', clue: 'n_motive' },
  ],

  report: [
    { key: 'nom', label: 'Name of the presumed operator', accept: ['mathis kerbrat', 'kerbrat mathis'], answer: 'Mathis Kerbrat' },
    { key: 'entreprise', label: 'Their company', accept: ['terre'], contains: true, answer: 'Terre & Four' },
    { key: 'ua', label: 'Shared tracking ID', accept: ['48213377'], contains: true, answer: 'UA-48213377' },
    { key: 'phone', label: 'Shared phone number', accept: ['639984217'], digits: true, answer: '06 39 98 42 17' },
    { key: 'date', label: 'Creation date of the fake accounts', accept: ['02 03 2024', '2 march 2024', '02 march 2024', 'march 2 2024', 'march 02 2024', '2nd march 2024', 'march 2nd 2024', '03 02 2024', '2024 03 02', '2 mars 2024', '02 mars 2024'], contains: true, answer: '2 March 2024' },
  ],

  steps: [
    { clue: 'n_site', tool: 'browser', hint: 'Open the starting account: x.com/verite_rennes35. What is it amplifying?' },
    { clue: 'n_network', tool: 'google', hint: 'Who else shares this link? Dork: "rennes-verites.info" site:x.com' },
    { clue: 'n_burst', tool: 'timeline', hint: 'Copy the list of IDs from the X search page and paste it into the Timeline tool.' },
    { clue: 'n_avatars', tool: 'reverse', hint: 'Download the avatar of a "human" account (Clara, Léa, Sophie) and run a reverse image search.' },
    { clue: 'n_whois_email', tool: 'whois', hint: 'The site\'s current WHOIS is redacted. Check the history: was privacy protection enabled from day one?' },
    { clue: 'n_ua', tool: 'browser', hint: 'Open rennes-verites.info and view its source code. Look for a tracking ID (UA-, G-, pub-).' },
    { clue: 'n_ua_link', tool: 'analytics', hint: 'Run the Google Analytics ID through the reverse tracking-ID lookup.' },
    { clue: 'n_phone_site', tool: 'browser', hint: 'Visit the site that shares the same tracking ID. Is there a contact page?' },
    { clue: 'n_phone_match', tool: 'phoneinfoga', hint: 'Two numbers in two different formats (WHOIS and contact page). Normalise them with PhoneInfoga: are they the same?' },
    { clue: 'n_pappers', tool: 'pappers', hint: 'Who runs Terre & Four? Check the company registry.' },
    { clue: 'n_motive', tool: 'google', hint: 'Why now? Look up recent news about Atelier Mira ("atelier mira").' },
    { clue: 'n_style', tool: 'stylo', hint: 'Optional but strong: compare the fake accounts\' tweets with Terre & Four\'s replies to Google reviews.' },
  ],

  clues: {
    n_site: { type: 'info', label: 'Amplified site: rennes-verites.info', from: ['root'], status: 'confirme',
      pivot: 'Every post points to the same site. In a campaign, the central content (site, video, document) is often where the operator touches the real world: a domain has to be bought, hosted and measured.',
      defense: 'Victim: archive every post right away (timestamped screenshot, archive.today). A campaign can vanish overnight.' },
    n_network: { type: 'info', label: '11 accounts share the link (9 within 3 days)', from: ['n_site'], status: 'confirme',
      pivot: 'A targeted dork reveals the network. Careful: not every account sharing the link is complicit, some are calling it out. You have to sort them.',
      defense: 'Platforms: synchronised sharing of the same link is a classic signal of inauthentic behaviour.' },
    n_burst: { type: 'date', label: '9 accounts created on 02/03/2024 within 39 min', from: ['n_network'], status: 'confirme',
      pivot: 'X IDs are Snowflakes: they encode the creation date down to the millisecond. Nine "independent" accounts born on the same evening, minutes apart: coordination is proven. The two genuine accounts date from 2012 and 2019.',
      defense: 'Campaign operator or not, you cannot hide an account\'s creation date. An "old" account can be bought; a new one stands out.' },
    n_avatars: { type: 'info', label: 'Avatars: stock photos', from: ['n_network'], status: 'confirme',
      pivot: 'The reverse search finds the photo on a stock image site and on other fake profiles. These "people" do not exist.',
      defense: 'Before trusting an online testimony, run the profile picture through a reverse image search. It takes 10 seconds.' },
    n_whois_email: { type: 'email', label: 'studio.kerbrat@gmail.com (WHOIS of 28/02/2024)', from: ['n_site'], status: 'confirme',
      pivot: 'WHOIS privacy was only enabled two days after the domain was bought. History services kept the first version, with the registrant\'s name, email and phone number.',
      defense: 'Enable WHOIS privacy at the very moment of purchase. Anything that was public, even for 48 hours, may have been archived.' },
    n_whois_phone: { type: 'info', label: 'Registrant phone: +33.639984217', from: ['n_site'], status: 'hypothese',
      pivot: 'WHOIS stores numbers in the +CC.NUMBER format. Write it down as is, then normalise it to compare with other traces.',
      defense: 'A number reused everywhere (domain, shop, listings) links all your identities. Use a dedicated number.' },
    n_email_name: { type: 'person', label: 'studio.kerbrat = Mathis Kerbrat, ceramicist', from: ['n_whois_email'], status: 'hypothese',
      pivot: 'The registrant\'s email appears on an old personal portfolio. Only one source: it needs corroborating.',
      defense: 'An old personal email published on a portfolio stays indexed for years.' },
    n_holehe_x: { type: 'account', label: 'The registrant\'s email has an X account', from: ['n_whois_email'], status: 'hypothese',
      pivot: 'Holehe confirms the address is registered on X. It fits, but it is not proof: we do not know which account.',
      defense: '"Forgot password" features reveal where an email is registered.' },
    n_breach: { type: 'info', label: 'Email exposed in 2 breaches (2020, 2022)', from: ['n_whois_email'], status: 'confirme',
      pivot: 'HIBP dates the address (active since at least 2020) and lists the services used. We stop at the breach names: we do not look at stolen data.',
      defense: 'Check your addresses on HIBP and change the affected passwords. Turn on two-factor authentication.' },
    n_ua: { type: 'info', label: 'Google Analytics: UA-48213377-2', from: ['n_site'], status: 'confirme',
      pivot: 'The site is anonymous, but its source code contains a Google Analytics ID. It is tied to a Google account, often reused across every site the same person runs.',
      defense: 'An "anonymous" site needs its own technical accounts (analytics, ads, hosting), with no link to your other sites.' },
    n_ua_link: { type: 'account', label: 'terre-et-four.fr shares the same UA account', from: ['n_ua'], status: 'confirme',
      pivot: 'The reverse lookup shows the same Analytics account (UA-48213377) on terre-et-four.fr since 2017, and on an old portfolio. The anonymous site and the shop are run by the same person.',
      defense: 'Tracking IDs are indexed by public services: they link sites that everything else keeps apart.' },
    n_competitor: { type: 'account', label: 'Terre & Four, competing ceramicist (Rennes)', from: ['n_ua_link'], status: 'confirme',
      pivot: 'The linked site belongs to a ceramics studio… in Rennes. A direct competitor of the victim.',
      defense: 'A business website is public by nature, and so are its contact details and technical IDs. Do not reuse them elsewhere.' },
    n_phone_site: { type: 'info', label: 'Terre & Four phone: 06 39 98 42 17', from: ['n_competitor'], status: 'confirme',
      pivot: 'The contact page gives a number in national format. Compare it with the one in the WHOIS.',
      defense: 'For a business, use a work number separate from your personal one.' },
    n_phone_match: { type: 'info', label: 'Same number: site WHOIS = Terre & Four', from: ['n_whois_phone', 'n_phone_site'], status: 'confirme',
      pivot: 'Normalised to E.164, the two numbers are identical (+33639984217). Two independent sources, the WHOIS history and the shop\'s website, point to the same person as the tracking ID.',
      defense: 'Never reuse the same number on a project you want to keep separate.' },
    n_pappers: { type: 'person', label: 'Mathis KERBRAT, manager of Terre & Four', from: ['n_competitor', 'n_email_name'], status: 'confirme',
      pivot: 'The company registry names the manager: Mathis Kerbrat. With the WHOIS email (studio.kerbrat), the portfolio, the tracking ID and the phone number, four independent elements converge.',
      defense: 'Company data is public. It is often the final link in the chain.' },
    n_motive: { type: 'info', label: 'Motive: public contract lost on 20/02/2024', from: ['n_pappers'], status: 'confirme',
      pivot: 'Ten days before the accounts were created, Atelier Mira beat Terre & Four to the city\'s school-canteen tableware contract. The timeline provides the motive.',
      defense: 'In a report, the motive is written in cautious terms: it sheds light on the facts, it is not one of them.' },
    n_style: { type: 'info', label: 'Same tics: fake accounts ↔ Terre & Four replies', from: ['n_competitor', 'n_network'], status: 'confirme',
      pivot: '"Honestly" as an opener, "ur" instead of "you\'re", triple exclamation marks: the fake accounts write like the manager who answers the Google reviews of his shop.',
      defense: 'An operator who writes his own fake posts leaves his style in them. "Professional" campaigns use different writers, or AI.' },
  },

  // ---------------- Tool data ----------------
  pages: {
    'x.com/verite_rennes35': { skin: 'x', title: 'Rennes Truths (@verite_rennes35) / X', html: `
      <div class="site-head"><div class="avatar">RV</div><div><h2 style="margin:0">Rennes Truths</h2>
        <div class="meta">@verite_rennes35 · Joined X March 2024 · 12 followers · ID 1764033738175415272</div></div></div>
      <div class="site-card"><p style="margin:0 0 6px">${TWEETS.verite_rennes35.replace('rennes-verites.info', C('n_site', 'rennes-verites.info'))}</p><div class="meta">3 March 2024 · 41 reposts</div></div>
      <div class="site-card"><p style="margin:0">We won't back down. The truth about Atelier Mira.</p><div class="meta">4 March 2024</div></div>` },
    'x.com/search?q=rennes-verites.info': { skin: 'x', title: 'rennes-verites.info - Search / X', samples: ['sF1', 'sF2', 'sG'], html: searchPage() },
    'rennes-verites.info': { skin: 'x', title: 'Rennes Truths', html: `
      <div class="thumb" style="max-width:420px">${ART.site()}</div>
      <h2 style="margin:12px 0 6px">SCANDAL at Atelier Mira: what they're hiding from you</h2>
      <p class="meta">Published 3 March 2024 · No author · No sources cited · No legal notice</p>
      <p>According to "several witnesses", the studio's glazes may contain lead…</p>
      <details class="site-card"><summary class="link">View source code (Ctrl+U)</summary>
<pre style="font:12px var(--mono);white-space:pre-wrap;margin:8px 0 0">&lt;head&gt;
  &lt;meta name="generator" content="WordPress 6.4.3"&gt;
  &lt;title&gt;Rennes Truths&lt;/title&gt;
  &lt;!-- Global site tag (gtag.js) - Google Analytics --&gt;
  &lt;script async src="https://www.googletagmanager.com/gtag/js?id=${C('n_ua', 'UA-48213377-2')}"&gt;&lt;/script&gt;
  &lt;script&gt;gtag('config', 'UA-48213377-2');&lt;/script&gt;
&lt;/head&gt;</pre></details>` },
    'terre-et-four.fr': { skin: 'github', title: 'Terre & Four — handmade ceramics', samples: ['sT'], html: `
      <div class="brandbar" style="font-size:22px">${C('n_competitor', 'Terre & Four')} <span class="meta">· handmade ceramics · Rennes</span></div>
      <p>Studio founded in 2017. Stoneware tableware, one-off pieces, orders for restaurants and public bodies.</p>
      <div class="site-card"><h3 style="margin:0 0 6px">Contact</h3><p style="margin:0">Studio: 14 rue des Potiers (fictional), 35000 Rennes<br>Phone: ${C('n_phone_site', '06 39 98 42 17')} · bonjour@terre-et-four.fr</p></div>
      <div class="site-card"><h3 style="margin:0 0 6px">Our Google reviews (owner replies)</h3>
        <blockquote>★★★★★ "Great bowl!" — <i>Reply from the owner: "Honestly thank you!!! ur too kind, see you soon at the studio"</i></blockquote>
        <blockquote>★★☆☆☆ "Took way too long." — <i>Reply from the owner: "Honestly we do our best!!! ur not the only one, delays happen to everyone"</i></blockquote></div>` },
    'mathis-kerbrat-ceramique.fr': { skin: 'x', title: 'Mathis Kerbrat — portfolio', html: `
      <h2 style="margin:0 0 6px">${C('n_email_name', 'Mathis Kerbrat')}, ceramicist</h2>
      <p class="meta">Portfolio · last updated 2016</p>
      <p>Fine Arts graduate, getting ready to open my own studio in Rennes. Contact: studio.kerbrat@gmail.com</p>` },
    'ouest-rennes-actu.fr/2024/02/20/marche-vaisselle-cantines': { skin: 'x', title: 'Ouest Rennes Actu', html: `
      <div class="meta">Ouest Rennes Actu (fictional outlet) · 20 February 2024</div>
      <h2 style="margin:6px 0 8px">School canteens: the city picks a local ceramicist for its tableware</h2>
      <p>${C('n_motive', 'Atelier Mira wins the public contract to supply tableware to the city\'s 40 school canteens. Two Rennes studios were in the running: Atelier Mira and Terre & Four.')}</p>
      <p>Contract value: €180,000 over three years.</p>` },
    'atelier-mira.fr': { skin: 'x', title: 'Atelier Mira', html: `<h2 style="margin:0 0 6px">Atelier Mira</h2><p>Functional ceramics, certified lead-free glazes (lab report available in the shop).</p>` },
  },
  search: [
    { terms: ['rennes-verites.info'], results: [
      { title: 'rennes-verites.info — Search on X', url: 'x.com/search?q=rennes-verites.info', snippet: '11 accounts shared this link…' },
      { title: 'Rennes Truths — SCANDAL at Atelier Mira', url: 'rennes-verites.info', snippet: 'According to "several witnesses"…' },
    ] },
    { terms: ['atelier mira'], results: [
      { title: 'School canteens: the city picks a local ceramicist for its tableware — Ouest Rennes Actu', url: 'ouest-rennes-actu.fr/2024/02/20/marche-vaisselle-cantines', snippet: 'Feb 20, 2024 — Atelier Mira wins the public contract…' },
      { title: 'Atelier Mira — functional ceramics', url: 'atelier-mira.fr', snippet: 'Certified lead-free glazes…' },
    ] },
    { terms: ['terre', 'four'], results: [
      { title: 'Terre & Four — handmade ceramics in Rennes', url: 'terre-et-four.fr', snippet: 'Studio founded in 2017…' },
      { title: 'TERRE ET FOUR (Rennes) — Pappers', url: 'pappers.fr/entreprise/terre-et-four', snippet: 'SARL · Manufacture of ceramic products…' },
    ] },
    { terms: ['studio.kerbrat'], results: [
      { title: 'Mathis Kerbrat — ceramics portfolio', url: 'mathis-kerbrat-ceramique.fr', snippet: 'Contact: studio.kerbrat@gmail.com…' },
    ] },
    { terms: ['kerbrat'], results: [
      { title: 'Mathis Kerbrat — ceramics portfolio', url: 'mathis-kerbrat-ceramique.fr', snippet: 'Fine Arts graduate…' },
    ] },
    { terms: ['0639984217'], results: [{ title: 'Terre & Four — Contact', url: 'terre-et-four.fr', snippet: 'Phone: 06 39 98 42 17' }] },
    { terms: ['06 39 98 42 17'], results: [{ title: 'Terre & Four — Contact', url: 'terre-et-four.fr', snippet: 'Phone: 06 39 98 42 17' }] },
    { terms: ['+33.639984217'], results: [{ title: 'WHOIS history rennes-verites.info — Whoxy', url: 'whoxy.com/rennes-verites.info', snippet: 'Registrant Phone: +33.639984217 (2024-02-28)' }] },
  ],
  extraPages: { 'pappers.fr/entreprise/terre-et-four': 'pappers:terre' },
  whois: {
    'rennes-verites.info': {
      current: [['Domain', 'RENNES-VERITES.INFO'], ['Created', '2024-02-28'], ['Registrar', 'Fictional Registrar SAS'], ['Registrant', 'REDACTED FOR PRIVACY'], ['Email', 'Contact via the registrar\'s form'], ['Phone', 'REDACTED FOR PRIVACY']],
      history: [
        { date: '2024-03-01 · privacy enabled', rec: [['Registrant', 'REDACTED FOR PRIVACY'], ['Email', 'REDACTED FOR PRIVACY']] },
        { date: '2024-02-28 · domain created', rec: [['Registrant Name', 'M. KERBRAT'], ['Registrant City', 'Rennes, FR'], ['Registrant Email', C('n_whois_email', 'studio.kerbrat@gmail.com')], ['Registrant Phone', C('n_whois_phone', '+33.639984217')]] },
      ] },
    'terre-et-four.fr': {
      current: [['Domain', 'terre-et-four.fr'], ['Created', '2017-04-11'], ['Holder', 'TERRE ET FOUR (SARL)'], ['Email', 'bonjour@terre-et-four.fr']],
      history: [{ date: '2017-04-11 · created', rec: [['Holder', 'TERRE ET FOUR (SARL)']] }] },
  },
  analytics: {
    'ua-48213377': [
      { domain: 'rennes-verites.info', id: 'UA-48213377-2', since: '02/2024' },
      { domain: 'terre-et-four.fr', id: 'UA-48213377-1', since: '04/2017', clue: 'n_ua_link' },
      { domain: 'mathis-kerbrat-ceramique.fr', id: 'UA-48213377-1', since: '2014 (inactive since 2016)' },
    ],
  },
  phones: {
    '+33639984217': { carrier: 'Mobile carrier (fiction range)', matchClue: 'n_phone_match', matchRequires: ['n_whois_phone', 'n_phone_site'], matchLabel: 'rennes-verites.info WHOIS (+33.639984217) = Terre & Four contact page (06 39 98 42 17)' },
  },
  hibp: {
    'studio.kerbrat@gmail.com': [
      { name: 'CeramicaForum (fictional)', date: 'June 2020', data: 'email addresses, usernames, passwords (hashed)', clue: 'n_breach', clueText: 'Address active since at least 2020' },
      { name: 'ShopBox (fictional)', date: 'October 2022', data: 'email addresses, names, phone numbers' },
    ],
  },
  holehe: {
    'studio.kerbrat@gmail.com': { used: ['twitter', 'instagram', 'pinterest', 'adobe'], clues: { twitter: 'n_holehe_x' } },
  },
  pappers: [
    { terms: ['terre'], html: `
      <div class="site-card">
        <h2 style="margin:0 0 4px">TERRE ET FOUR <span class="meta">· SARL</span></h2>
        <div class="meta">SIREN 8•• ••• ••• · Incorporated 11/04/2017 · Active · Rennes</div>
        <p><b>Activity</b>: manufacture of ceramic household articles (23.41Z)</p>
        <p><b>Manager</b>: Mr ${C('n_pappers', 'Mathis KERBRAT')}, born 1988</p>
        <p><b>Registered office</b>: 14 rue des Potiers (fictional), 35000 Rennes</p>
      </div>` },
    { terms: ['kerbrat'], html: `<p class="meta">1 company officer named "KERBRAT" in Rennes: <b>TERRE ET FOUR</b> (SARL). Search "terre et four" for the full record.</p>` },
    { terms: ['mira'], html: `<div class="site-card"><h2 style="margin:0 0 4px">ATELIER MIRA <span class="meta">· EI</span></h2><div class="meta">Incorporated 2019 · Rennes · Manufacture of ceramics</div></div>` },
  ],
  files: {
    av_clara: avatarFile('av_clara', 'clara_b_35', 28, '#3b2a1e'),
    av_lea: avatarFile('av_lea', 'lea_dubreil', 200, '#7a4b25'),
    av_sophie: avatarFile('av_sophie', 'sophie_k_rennes', 120, '#1e1a18'),
  },
  timeline: { ids: FAKES.map(([, id]) => id), min: 5, clue: 'n_burst' },
  samples: {
    sF1: { persona: '@clara_b_35 (fake account)', when: 'Sun 03/03 · 22:14', text: TWEETS.clara_b_35 },
    sF2: { persona: '@jeanmarc_rns (fake account)', when: 'Sun 03/03 · 22:15', text: TWEETS.jeanmarc_rns },
    sG: { persona: '@marine_rennes (account from 2012)', when: 'Mon 04/03 · 09:02', text: TWEETS.marine_rennes },
    sT: { persona: 'Terre & Four (replies to Google reviews)', when: 'evenings, 2023', text: 'Honestly thank you!!! ur too kind, see you soon at the studio. Honestly we do our best!!! ur not the only one, delays happen to everyone' },
  },
  stylo: { require: ['sF1', 'sF2', 'sT'], clue: 'n_style',
    tics: [['"Honestly"', '\\bhonestly\\b'], ['"ur"', '\\bur\\b'], ['"!!!"', '!!!']],
    verdict: 'Same tics ("Honestly" as an opener, "ur" instead of "you\'re", "!!!") in the fake accounts and in the Terre & Four owner\'s replies to Google reviews.',
    clueText: 'The fake accounts write like the owner of Terre & Four' },
  sherlock: { 'verite_rennes35': { X: { url: 'x.com/verite_rennes35' } }, 'studio.kerbrat': {}, 'kerbrat': {} },
  whatsmyname: {},
  epieos: {
    'studio.kerbrat@gmail.com': `<div class="site-card"><h3 style="margin:0 0 6px">Google account</h3><div class="meta">Name: M. K. · Maps reviews: 0 · Public calendar: no</div>
      <p class="note-hand">Low-profile account. The other pivots (domain, phone, tracking ID) will tell you more.</p></div>`,
  },
  wayback: {
    'rennes-verites.info': [{ date: '2024-02-29', html: `<div class="site-card"><h2 style="margin:0 0 4px">Rennes Truths</h2><p class="meta">"Site under construction" · default WordPress theme · captured 4 days before the campaign</p></div>` }],
  },
  discord: { users: {}, servers: [] },
  overpass: [],
  snowflakes: {},
};
