// Small helpers the scenarios use to describe their "fake internet".

/** Clickable clue: pinning it adds it to the investigation board. */
export const C = (id, text) => `<button class="clue" data-clue="${id}">${text}</button>`;

/** Link that opens in the simulated browser. */
export const L = (url, text = url) => `<button class="link" data-open="${url}">${text}</button>`;

/** Downloadable file (image, PDF…) that can go through ExifTool or reverse image search. */
export const F = (id, label) => `<button class="file-chip" data-file="${id}">⇩ ${label}</button>`;

export const esc = (s) => String(s)
  .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

/** Normalises user input (username, email, URL) for dataset lookups. */
export function norm(s) {
  return String(s || '').trim().toLowerCase()
    .replace(/^https?:\/\//, '').replace(/^www\./, '').replace(/\/+$/, '').replace(/^@/, '');
}

/** Strips accents and punctuation to compare answers. */
export function fold(s) {
  return String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9@.]+/g, ' ').trim();
}

// ---------- Illustrations SVG des "photos" fictives ----------
// No real photos: drawn scenes, enough for the observation (GEOINT) exercises.

const frame = (w, h, inner, bg = '#cfe3f0') =>
  `<svg viewBox="0 0 ${w} ${h}" xmlns="http://www.w3.org/2000/svg" role="img"><rect width="${w}" height="${h}" fill="${bg}"/>${inner}</svg>`;

export const ART = {
  // View from a balcony: tree-lined avenue, busway stop, building opposite, long shadows
  balcony: () => frame(320, 220, `
    <rect y="120" width="320" height="100" fill="#8d9599"/>
    <rect y="112" width="320" height="10" fill="#b9bfc2"/>
    <rect y="196" width="320" height="24" fill="#b9bfc2"/>
    <rect x="0" y="150" width="320" height="4" fill="#e9e9e9" opacity=".6"/>
    <rect x="20" y="20" width="120" height="92" fill="#e8dcc6"/><rect x="150" y="34" width="150" height="78" fill="#d9cdb7"/>
    ${[0,1,2,3].map(i=>`<rect x="${32+i*27}" y="34" width="16" height="22" fill="#6f7f8a"/><rect x="${32+i*27}" y="70" width="16" height="22" fill="#6f7f8a"/>`).join('')}
    ${[0,1,2,3,4].map(i=>`<rect x="${162+i*27}" y="48" width="16" height="20" fill="#6f7f8a"/><rect x="${162+i*27}" y="80" width="16" height="20" fill="#6f7f8a"/>`).join('')}
    ${[40,120,200,280].map(x=>`<circle cx="${x}" cy="104" r="18" fill="#4f8a4a"/><rect x="${x-2}" y="104" width="4" height="16" fill="#5b4632"/><ellipse cx="${x+26}" cy="122" rx="24" ry="4" fill="#000" opacity=".18"/>`).join('')}
    <rect x="236" y="96" width="3" height="22" fill="#2b2b2b"/><rect x="226" y="84" width="22" height="14" rx="2" fill="#1d5fa8"/>
    <text x="237" y="95" font-size="9" font-family="Arial" font-weight="700" fill="#fff" text-anchor="middle">C5</text>
    <line x1="239" y1="118" x2="262" y2="124" stroke="#000" stroke-width="3" opacity=".2"/>
    <rect x="0" y="196" width="320" height="24" fill="#3c3c3c" opacity=".85"/>
    ${[0,1,2,3,4,5,6,7,8,9,10].map(i=>`<rect x="${i*32}" y="196" width="4" height="24" fill="#222"/>`).join('')}
  `),
  // Shop front with a window full of consoles
  consoles: () => frame(320, 220, `
    <rect x="30" y="40" width="260" height="150" rx="10" fill="#3a3f47"/>
    <rect x="60" y="70" width="90" height="60" rx="6" fill="#8b8f96"/><circle cx="85" cy="100" r="9" fill="#5b5f66"/><rect x="110" y="92" width="26" height="6" fill="#c9302c"/>
    <rect x="170" y="80" width="90" height="44" rx="4" fill="#d9d9d9"/><rect x="180" y="88" width="30" height="20" fill="#333"/>
    <text x="160" y="170" font-size="14" font-family="monospace" fill="#c8f7d5" text-anchor="middle">RETRO BUNDLE — VGC</text>
  `, '#e9e4da'),
  // Pale stone facade, tram, plane trees
  stone_tram: () => frame(320, 220, `
    <rect x="0" y="0" width="320" height="140" fill="#e6d3a3"/>
    ${[0,1,2,3,4].map(i=>`<rect x="${20+i*62}" y="20" width="34" height="50" fill="#6d6a63"/><rect x="${20+i*62}" y="80" width="34" height="46" fill="#6d6a63"/>`).join('')}
    <rect y="140" width="320" height="80" fill="#9a9a9a"/>
    <rect x="40" y="128" width="200" height="56" rx="12" fill="#e9e9e9"/><rect x="40" y="166" width="200" height="8" fill="#8a1c4a"/>
    ${[0,1,2,3,4].map(i=>`<rect x="${52+i*36}" y="136" width="26" height="22" rx="3" fill="#3d4b57"/>`).join('')}
    <text x="140" y="181" font-size="9" font-family="Arial" font-weight="700" fill="#fff" text-anchor="middle">METROPOLE TRANSPORTS</text>
    <circle cx="285" cy="110" r="30" fill="#6b8f45"/><rect x="282" y="110" width="6" height="60" fill="#8a7f6c"/>
  `),
  // Street corner with a partly hidden sign
  street_sign: () => frame(320, 220, `
    <rect width="320" height="220" fill="#d9c79c"/>
    ${[0,1,2].map(i=>`<rect x="${30+i*90}" y="30" width="50" height="70" fill="#5d5a52"/>`).join('')}
    <rect y="150" width="320" height="70" fill="#7d7d7d"/>
    <rect x="150" y="110" width="140" height="30" rx="3" fill="#1f3c8f" stroke="#fff" stroke-width="2"/>
    <text x="222" y="130" font-size="13" font-family="Arial" font-weight="700" fill="#fff" text-anchor="middle">…NE DES BRASSEURS</text>
    <circle cx="140" cy="120" r="34" fill="#5f8740"/>
  `),
  // Covered market (metal facade)
  market: () => frame(320, 220, `
    <rect width="320" height="220" fill="#cfd8e0"/>
    <rect x="30" y="60" width="260" height="130" fill="#a8b3ba"/>
    <polygon points="30,60 160,20 290,60" fill="#7e8a92"/>
    ${[0,1,2,3,4,5].map(i=>`<rect x="${44+i*42}" y="90" width="28" height="90" fill="#e8eef2" stroke="#6b7680"/>`).join('')}
    <rect y="190" width="320" height="30" fill="#7d7d7d"/>
    <text x="160" y="80" font-size="12" font-family="Georgia" fill="#2b3338" text-anchor="middle">HALLES</text>
  `),
  // Another photographer's shot: same junction, different angle
  same_corner: () => frame(320, 220, `
    <rect width="320" height="220" fill="#d4c294"/>
    ${[0,1,2].map(i=>`<rect x="${170+i*44}" y="30" width="28" height="70" fill="#5d5a52"/>`).join('')}
    <rect y="150" width="320" height="70" fill="#808080"/>
    <rect x="20" y="108" width="140" height="30" rx="3" fill="#1f3c8f" stroke="#fff" stroke-width="2"/>
    <text x="90" y="128" font-size="13" font-family="Arial" font-weight="700" fill="#fff" text-anchor="middle">RUE DES BRASSEURS</text>
    <circle cx="190" cy="118" r="30" fill="#5f8740"/>
  `, '#e9dbb4'),
  // Photo de bar
  bar: () => frame(320, 220, `
    <rect width="320" height="220" fill="#2b2522"/>
    <rect x="20" y="150" width="280" height="50" fill="#6e4a2f"/>
    ${[0,1,2,3,4,5].map(i=>`<rect x="${40+i*44}" y="60" width="14" height="60" rx="5" fill="${['#c9a227','#8f2d2d','#2d6a8f','#c9a227','#4a8f2d','#8f2d2d'][i]}"/>`).join('')}
    <text x="160" y="40" font-size="16" font-family="Georgia" fill="#f1d08a" text-anchor="middle">L'ESCALE</text>
  `),
  // Avatar portrait (stock-photo style: plain background, smile, studio lighting)
  portrait: (hue = 30, hair = '#3b2a1e') => frame(220, 220, `
    <rect width="220" height="220" fill="hsl(${hue} 35% 82%)"/>
    <ellipse cx="110" cy="230" rx="78" ry="64" fill="hsl(${hue + 180} 30% 45%)"/>
    <rect x="96" y="140" width="28" height="30" fill="#e7b998"/>
    <ellipse cx="110" cy="100" rx="46" ry="52" fill="${hair}"/>
    <ellipse cx="110" cy="112" rx="38" ry="44" fill="#f0c6a4"/>
    <path d="M72 96 Q110 50 148 96 Q140 70 110 64 Q80 70 72 96z" fill="${hair}"/>
    <circle cx="96" cy="108" r="3.5" fill="#2a2a2a"/><circle cx="124" cy="108" r="3.5" fill="#2a2a2a"/>
    <path d="M94 130 Q110 144 126 130" stroke="#b5574b" stroke-width="3" fill="none" stroke-linecap="round"/>
    <rect x="160" y="196" width="54" height="16" rx="3" fill="#fff" opacity=".55"/>
    <text x="187" y="208" font-size="9" font-family="Arial" fill="#555" text-anchor="middle">© stock</text>
  `),
  // Page web anonyme
  site: () => frame(320, 220, `
    <rect width="320" height="34" fill="#1d1d1d"/><text x="14" y="23" font-size="13" font-family="Arial" font-weight="700" fill="#fff">RENNES TRUTHS</text>
    <rect x="14" y="50" width="292" height="70" fill="#c0392b"/><text x="160" y="92" font-size="16" font-family="Arial" font-weight="900" fill="#fff" text-anchor="middle">WORKSHOP SCANDAL</text>
    ${[0,1,2,3,4].map(i=>`<rect x="14" y="${134+i*14}" width="${250-(i*23)%60}" height="6" fill="#bbb"/>`).join('')}
  `, '#f4f4f4'),
  // Viral photo: warehouse on fire by an estuary, backlit, blue crane, striped water tower
  fire: () => frame(320, 220, `
    <defs><linearGradient id="skyf" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8fc0e8"/><stop offset="1" stop-color="#f4d9a8"/></linearGradient></defs>
    <rect width="320" height="220" fill="url(#skyf)"/>
    <circle cx="62" cy="96" r="13" fill="#fff6c8"/><circle cx="62" cy="96" r="24" fill="#fff6c8" opacity=".35"/>
    <path d="M150 120 C130 70 170 60 160 20 C200 40 230 30 250 60 C280 70 270 110 240 120z" fill="#3b3b3b" opacity=".85"/>
    <rect x="140" y="112" width="110" height="34" fill="#5c5f63"/>
    <path d="M145 116 Q160 80 172 112 Q185 70 198 112 Q212 84 226 112 Q238 92 246 114z" fill="#ff7a1a"/>
    <path d="M155 116 Q166 96 176 114 Q188 92 200 114 Q214 100 226 114z" fill="#ffd23f"/>
    <rect x="262" y="70" width="10" height="76" fill="#d23a3a"/><rect x="262" y="82" width="10" height="8" fill="#fff"/><rect x="262" y="100" width="10" height="8" fill="#fff"/><ellipse cx="267" cy="66" rx="16" ry="9" fill="#d23a3a"/>
    <path d="M96 146 L100 60 L104 146 M100 62 L132 62 M100 62 L84 70" stroke="#2f6fbf" stroke-width="4" fill="none"/>
    <rect y="146" width="320" height="30" fill="#7d8a93"/>
    <rect y="176" width="320" height="44" fill="#9aa1a5"/>
    <path d="M0 196 L320 214" stroke="#333" stroke-width="2" opacity=".25"/>
    ${[30,120,210,290].map(x=>`<rect x="${x}" y="168" width="4" height="12" fill="#333"/><path d="M${x+2} 180 L${x-30} 220" stroke="#000" stroke-width="5" opacity=".18"/>`).join('')}
  `),
  // Satellite (top-down) view of a warehouse, intact or burnt
  sat: (state = 'ok') => { const burnt = state.includes('burnt'), port = state.includes('port'); return frame(240, 160, `
    <rect width="240" height="160" fill="#8a9a7b"/>
    <rect x="0" y="110" width="240" height="50" fill="${port ? '#4c7391' : '#9b9b95'}"/>
    <rect x="20" y="96" width="200" height="10" fill="#c9c9c2"/>
    <rect x="60" y="30" width="120" height="58" fill="${burnt ? '#262321' : '#c4c9cf'}"/>
    ${burnt ? '<path d="M60 30 L100 60 L80 88 M180 30 L150 70" stroke="#55504a" stroke-width="3"/><ellipse cx="120" cy="60" rx="78" ry="44" fill="#1c1a18" opacity=".35"/>' : '<path d="M60 59 L180 59" stroke="#aab0b6" stroke-width="2"/>'}
    <rect x="196" y="40" width="20" height="20" rx="10" fill="#d0d0d0"/>
  `); },
  // Document PDF
  pdf: () => frame(320, 220, `
    <rect x="90" y="16" width="140" height="190" rx="4" fill="#fff" stroke="#ccc"/>
    <rect x="104" y="34" width="90" height="10" fill="#333"/>
    ${[0,1,2,3,4,5,6,7,8].map(i=>`<rect x="104" y="${56+i*14}" width="${80+((i*37)%40)}" height="5" fill="#bbb"/>`).join('')}
    <rect x="180" y="180" width="40" height="16" rx="3" fill="#d93025"/><text x="200" y="192" font-size="10" font-family="Arial" font-weight="700" fill="#fff" text-anchor="middle">PDF</text>
  `, '#eceff1'),
};
