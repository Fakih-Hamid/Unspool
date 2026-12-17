// MISSION 04 — The fire that never happened (image verification)
// Everything is fictional: Montval, Port-Neuf, the Logistra warehouse, the accounts, the blog, the newspaper and the weather records.
// No person is targeted: we are investigating an IMAGE.
import { C, L, F, ART } from '../markup.js';

export default {
  id: 'incendie',
  code: 'MSN-04',
  title: 'The Fire That Never Happened',
  level: 'Advanced',
  duration: '40–60 min',
  skills: ['Image verification', 'First appearance', 'Wayback', 'EXIF', 'Chronolocation (sun)', 'Historical weather', 'Satellite imagery'],
  pitch: "A \"fire this morning\" photo racks up 18,000 shares and spreads panic. You're the fact-checker: where does this image really come from, and what actually happened that morning?",
  context: `Saturday 14 June 2025, 9:12 a.m.: the account <b>@info_choc_fr</b> posts a photo of a huge fire and claims it is tearing through the Logistra warehouse in Montval (a fictional town near Lyon) <b>this morning</b>. Panic, calls to the fire brigade, windows shut. The (fictional) newsroom <b>Verif</b> hands you the fact-check. Your article must establish <b>where and when the photo was really taken</b>, and whether the reported fire actually happened. Here the target is an image, not a person.`,
  seed: { id: 'root', type: 'file', label: 'Viral photo (@info_choc_fr)', note: 'Posted on 14/06/2025 at 9:12 a.m. · 18,000 shares.' },

  objectives: [
    { key: 'first', label: 'First appearance', clue: 'v_first' },
    { key: 'date', label: 'Real date', clue: 'v_exif_date' },
    { key: 'place', label: 'Real location', clue: 'v_exif_gps' },
    { key: 'geo', label: 'Location confirmed (map)', clue: 'v_geo' },
    { key: 'sun', label: 'Time verified (sun)', clue: 'v_sun' },
    { key: 'weather', label: 'Weather on the claimed day', clue: 'v_weather_claim' },
    { key: 'nofire', label: 'Montval: no fire', clue: 'v_nofire' },
    { key: 'press', label: 'Source on the real fire', clue: 'v_press' },
  ],

  report: [
    { key: 'date', label: 'Real date of the photo', accept: ['17 08 2019', '17 aout 2019', '2019 08 17', '17 august 2019', 'august 17 2019'], contains: true, answer: '17 August 2019' },
    { key: 'lieu', label: 'Real location', accept: ['port neuf'], contains: true, answer: 'Port-Neuf (quai des Dockers)' },
    { key: 'heure', label: 'Time the photo was taken', accept: ['18'], contains: true, answer: 'around 6:42 p.m. (18:42)' },
    { key: 'meteo', label: 'Weather in Montval on the morning of 14/06/2025', accept: ['pluie', 'pluv', 'couvert', 'averse', 'gris', 'rain', 'overcast', 'shower', 'drizzle', 'grey', 'gray', 'cloud', 'wet'], contains: true, answer: 'Rain, overcast sky' },
    { key: 'verdict', label: 'Verdict (one word)', accept: ['faux', 'trompeur', 'detourn', 'recycl', 'hors contexte', 'infox', 'fake', 'false', 'misleading', 'recycled', 'out of context', 'miscaptioned', 'hoax'], contains: true, answer: 'False: recycled image from 2019' },
  ],

  steps: [
    { clue: 'v_photo', tool: 'browser', hint: 'Open the post: x.com/info_choc_fr. Download the photo and look at it closely.' },
    { clue: 'v_account', tool: 'browser', hint: "Who's posting? Check how old the account is and what it usually posts." },
    { clue: 'v_first', tool: 'reverse', hint: 'Reflex #1 with a viral image: reverse image search, sorted by date. Look for the oldest appearance.' },
    { clue: 'v_original', tool: 'wayback', hint: 'The original blog is offline? The Wayback Machine may have kept the page, and the full-resolution photo.' },
    { clue: 'v_exif_date', tool: 'exiftool', hint: "Blogs don't strip metadata: run the original photo through ExifTool." },
    { clue: 'v_exif_gps', tool: 'exiftool', hint: 'The GPS coordinates in the EXIF: open them in a map.' },
    { clue: 'v_geo', tool: 'overpass', hint: 'Confirm the location without the EXIF: the photo shows a striped water tower and a harbour crane. Overpass Turbo: man_made=water_tower.' },
    { clue: 'v_sun', tool: 'suncalc', hint: 'Check the EXIF time against the sun: GPS coordinates, date and time of the photo in SunCalc. Backlit from the west, long shadows?' },
    { clue: 'v_weather_orig', tool: 'weather', hint: 'Clear sky in the photo: check the weather in Port-Neuf on 17/08/2019.' },
    { clue: 'v_weather_claim', tool: 'weather', hint: 'And in Montval on the morning of 14/06/2025, what was the weather really like?' },
    { clue: 'v_nofire', tool: 'satellite', hint: 'Historical imagery of the Logistra warehouse in Montval: before and after 14 June.' },
    { clue: 'v_press', tool: 'google', hint: 'Find a reliable source on the real fire: "Port-Neuf" fire 2019.' },
  ],

  clues: {
    v_photo: { type: 'info', label: 'Backlit, estuary, blue crane, striped water tower', from: ['root'], status: 'confirme',
      pivot: "Before any tool: observe. A low sun in frame, an estuary, a harbour crane, a red-and-white water tower. Montval is an inland town with no port: first red flag.",
      defense: "Reader: one detail that doesn't fit the claimed location (sea, mountains, signs in another language) is enough to raise doubt." },
    v_account: { type: 'account', label: '@info_choc_fr: created June 2025, 63 "URGENT" posts', from: ['root'], status: 'confirme',
      pivot: "A two-week-old account that only posts shock alerts, with no sources at all. Not proof, but a sign of low reliability.",
      defense: "Before sharing an alert, look at who is posting it: account age, history, sources cited." },
    v_first: { type: 'date', label: 'Oldest appearance: 18/08/2019', from: ['v_photo'], status: 'confirme',
      pivot: "Sorted by date, the reverse search goes back from reshare to reshare all the way to 2019, on a local blog. The image existed six years before \"this morning\".",
      defense: "A reverse image search takes 10 seconds. It's the first reflex with any viral image." },
    v_original: { type: 'file', label: 'Archived original page + DSC_4471.jpg', from: ['v_first'], status: 'confirme',
      pivot: "The blog is gone, but the Wayback Machine kept the 2019 page and the original full-resolution file, metadata included.",
      defense: "Archives keep files too: a deleted image can resurface intact years later." },
    v_exif_date: { type: 'date', label: 'EXIF: 17/08/2019 at 18:42 (+02:00)', from: ['v_original'], status: 'hypothese',
      pivot: "The camera (a DSLR) recorded the date and time. It's a strong hypothesis, not proof: a camera's clock can be wrong. We check it against the sun and the weather.",
      defense: "Photographer: the photos you publish often keep the date, camera and GPS. Strip them if needed." },
    v_exif_gps: { type: 'place', label: 'GPS: quai des Dockers, Port-Neuf', from: ['v_original'], status: 'hypothese',
      pivot: "The GPS coordinates put the shot on a quay in Port-Neuf, facing west towards the estuary. To be confirmed by visual geolocation.",
      defense: "Turn off location on your camera, or remove the GPS data before publishing." },
    v_geo: { type: 'place', label: 'Water tower + cranes: Port-Neuf confirmed', from: ['v_exif_gps', 'v_photo'], status: 'confirme',
      pivot: "Overpass isolates the only water tower near a crane quay in the area, exactly at the EXIF coordinates. The visual elements confirm the location independently of the metadata.",
      defense: "Visible landmarks (water tower, crane, church spire) are enough to geolocate a photo." },
    v_sun: { type: 'info', label: 'Sun at 262° and 25°: backlit from the west, shadows ×2', from: ['v_exif_date', 'v_exif_gps'], status: 'confirme',
      pivot: "On 17/08/2019 at 6:42 p.m. in Port-Neuf, the sun is in the west (262°), 25° above the horizon: backlighting over the estuary and shadows about 2× the height of objects, just like in the photo. The EXIF time is confirmed by physics.",
      defense: "Light dates a photo. A \"morning\" scene lit by a setting sun gives itself away." },
    v_weather_orig: { type: 'info', label: 'Port-Neuf, evening of 17/08/2019: clear sky', from: ['v_exif_date'], status: 'confirme',
      pivot: "The archived weather for that 2019 evening matches the sky in the photo. One more independent source.",
      defense: "A date becomes solid when several independent sources converge: EXIF, sun, weather, press." },
    v_weather_claim: { type: 'info', label: 'Montval, morning of 14/06/2025: rain, overcast sky', from: ['root'], status: 'confirme',
      pivot: "On the morning of the \"fire\", it was raining in Montval under a completely overcast sky. The blue sky in the photo is impossible that day.",
      defense: "Comparing the sky in a photo with the weather on the claimed day is simple and very effective." },
    v_nofire: { type: 'place', label: 'Logistra Montval: roof intact on 21/06', from: ['root'], status: 'confirme',
      pivot: "Satellite images from before and after 14 June show the same warehouse, intact. A fire that size would have left a collapsed roof and scorched ground.",
      defense: "Before spreading news of a disaster, wait for official confirmation: fire brigade, local authorities, local press." },
    v_denial: { type: 'info', label: 'Logistra: "no fire" (press statement)', from: ['root'], status: 'hypothese',
      pivot: "The company denies it. Useful, but it's an interested party: we quote it, we don't rely on it alone.",
      defense: "An official denial gets cross-checked like everything else." },
    v_press: { type: 'info', label: 'Local press: warehouse fire, quai des Dockers, 17/08/2019', from: ['v_exif_date', 'v_geo'], status: 'confirme',
      pivot: "A 2019 article describes the real fire: a pallet warehouse on the quai des Dockers in Port-Neuf, on 17 August in the late afternoon. Date, place and time converge: the photo is authentic, but taken out of context.",
      defense: "The most common form of misinformation isn't a fake image: it's a real image recycled in a different context." },
    v_sat2019: { type: 'info', label: 'Port-Neuf: warehouse destroyed between July and September 2019', from: ['v_geo'], status: 'confirme',
      pivot: "The imagery shows the warehouse disappearing between July and September 2019: consistent with the EXIF date.",
      defense: "The physical traces of an event stay visible on historical imagery for a long time." },
  },

  // ---------------- Tool data ----------------
  pages: {
    'x.com/info_choc_fr': { skin: 'x', title: 'Info Choc France (@info_choc_fr) / X', html: `
      <div class="site-head"><div class="avatar">IC</div><div><h2 style="margin:0">Info Choc France 🚨</h2>
        <div class="meta">@info_choc_fr · ${C('v_account', 'Joined X in June 2025 · 63 posts, all "URGENT", no sources')}</div></div></div>
      <div class="site-card">
        <p style="margin:0 0 8px">🔥 URGENT: massive fire at the Logistra warehouse in #Montval THIS MORNING. Toxic smoke, shut your windows!!!</p>
        <div class="thumb" style="max-width:440px">${ART.fire()}<div class="cap"><span>14 Jun 2025 · 09:12 · 18.4K reposts</span>${F('viral', 'incendie.jpg')}</div></div>
        <details style="margin-top:10px"><summary class="link">Take a closer look at the photo</summary>
          <ul>
            <li>${C('v_photo', 'In the foreground: a quay and a wide stretch of water, an estuary. A blue harbour crane. On the right, a red-and-white striped water tower.')}</li>
            <li>Low sun <b>in frame</b>, to the left of the smoke: backlit shot.</li>
            <li>Very long shadows from the mooring bollards, about <b>2 times</b> their height, pointing towards the camera.</li>
            <li>Clear blue sky, not a cloud.</li>
          </ul>
        </details>
      </div>
      <div class="site-card"><p style="margin:0">URGENT: shark spotted in the Saône?! 😱</p><div class="meta">12 Jun 2025</div></div>` },
    'carnet-portuaire.fr/2019/08/feu-quai-des-dockers': { skin: 'x', title: '404', html: `<div class="site-card"><h2 style="margin:0 0 6px">This blog no longer exists</h2><p class="meta">The domain carnet-portuaire.fr expired in 2022.</p><p class="note-hand">A page that's gone isn't necessarily lost…</p></div>` },
    'maps.google.com/?q=47.2905,-2.1712': { skin: 'google', title: 'Google Maps', html: `
      <div class="site-card"><h2 style="margin:0 0 6px">47.2905, -2.1712</h2>
      <p>${C('v_exif_gps', 'Quai des Dockers, Port-Neuf (fictional), Loire-Atlantique')}</p>
      <p class="meta">The quay faces west, towards the estuary. Nearby: water tower (180 m), unloading gantry cranes.</p></div>` },
    'presse-ocean-estuaire.fr/2019/08/18/port-neuf-hangar-feu': { skin: 'x', title: 'Presse Estuaire', html: `
      <div class="meta">Presse Estuaire (fictional newspaper) · 18 August 2019</div>
      <h2 style="margin:6px 0 8px">Port-Neuf: pallet warehouse goes up in flames on the quai des Dockers</h2>
      <p>${C('v_press', 'On Saturday 17 August, in the late afternoon, a pallet storage warehouse caught fire on the quai des Dockers. Firefighters brought the blaze under control around 9 p.m. No one was injured.')}</p>
      <p class="meta">The plume of smoke could be seen from all along the north bank of the estuary.</p>` },
    'logistra.fr/actualites/communique-14-juin': { skin: 'x', title: 'Logistra', html: `
      <h2 style="margin:0 0 6px">Press statement, 14 June 2025</h2>
      <p>${C('v_denial', 'Contrary to rumours, no fire has occurred at our Montval site. Operations are running as normal.')}</p>` },
  },
  files: {
    viral: { name: 'incendie.jpg', kind: 'image', art: 'fire', source: 'x.com/info_choc_fr',
      exif: [['File Name', 'incendie.jpg'], ['Image Width', '1200'], ['Image Height', '825'], ['__note', 'X stripped the metadata. Look for an older version of the image, ideally the original.']],
      reverse: `<p><b>47 matches</b> · sorted from oldest to newest</p>
        <div class="site-card"><b>18/08/2019</b> · ${C('v_first', 'carnet-portuaire.fr')}: "Fire on the quai des Dockers"<div class="meta">${L('carnet-portuaire.fr/2019/08/feu-quai-des-dockers', 'carnet-portuaire.fr/2019/08/feu-quai-des-dockers')} · 3000 × 2000 px, the largest version</div></div>
        <div class="site-card"><b>02/03/2021</b> · Facebook page "Faits divers 44" <div class="meta">cropped, captioned "fire in Nantes" (already miscaptioned)</div></div>
        <div class="site-card"><b>14/06/2025</b> · x.com/info_choc_fr and 44 reshares <div class="meta">"Montval this morning"</div></div>
        <p class="note-hand">Always go back to the oldest and largest version.</p>` },
    original: { name: 'DSC_4471.jpg', kind: 'image', art: 'fire', source: 'web.archive.org · carnet-portuaire.fr (2019)',
      exif: [
        ['File Name', 'DSC_4471.jpg'], ['Image Size', '3000x2000'], ['Make', 'NIKON CORPORATION'], ['Camera Model Name', 'NIKON D7500'],
        ['Date/Time Original', C('v_exif_date', '2019:08:17 18:42:07')], ['Offset Time Original', '+02:00'],
        ['Exposure Time', '1/1000'], ['F Number', '8.0'], ['Focal Length', '35.0 mm'],
        ['GPS Latitude', '47 deg 17\' 25.80" N'], ['GPS Longitude', '2 deg 10\' 16.32" W'], ['GPS Position', '47.2905 N, 2.1712 W'],
        ['__link', 'maps.google.com/?q=47.2905,-2.1712'],
        ['__note', "A camera's clock can be set wrong: date and time remain hypotheses to verify (sun, weather, press)."],
      ],
      reverse: '<p class="meta">Same result as incendie.jpg: the oldest appearance dates from 18/08/2019.</p>' },
  },
  wayback: {
    'carnet-portuaire.fr/2019/08/feu-quai-des-dockers': [
      { date: '2019-08-18', html: `
        <div class="brandbar" style="background:#1f4e5f">Carnet portuaire · photos of the estuary</div>
        <div class="site-card"><h2 style="margin:0 0 4px">Fire on the quai des Dockers</h2><div class="meta">Posted on 18 August 2019</div>
          <p>Big fire in a pallet warehouse last night. Shot from the end of the quay, facing due west, just before sunset.</p>
          <div class="thumb" style="max-width:420px">${ART.fire()}<div class="cap"><span>${C('v_original', 'Original photo, full resolution')}</span>${F('original', 'DSC_4471.jpg')}</div></div></div>` },
    ],
  },
  overpass: [
    { match: [/water_tower/i], title: 'Water towers in the displayed area (estuary)', points: [
      { name: 'Quai des Dockers water tower', x: 170, y: 120, note: "Red-and-white striped, 180 m from a quay with gantry cranes. Exactly at the EXIF coordinates.", clue: 'v_geo' },
      { name: 'Croix-Blanche water tower', x: 330, y: 60, note: '4 km inland, no quay in sight. Not a match.' },
    ] },
    { match: [/crane/i], title: 'Cranes in the displayed area', points: Array.from({ length: 9 }, (_, i) => ({ name: `Crane #${i + 1}`, x: 60 + i * 36, y: 150 + (i % 3) * 14, note: 'Lots of cranes in the port: combine with the water tower (man_made=water_tower).' })) },
  ],
  sun: [
    { date: '2019-08-17', lat: [47.0, 47.6], hours: [18.3, 19.1], clue: 'v_sun', label: 'Sun in the west, low on the horizon: backlighting over the estuary and shadows about 2× the height of objects. The EXIF time is confirmed.' },
  ],
  weather: {
    'port-neuf|2019-08-17': { place: 'Port-Neuf (fictional)', station: 'Coastal station (fictional records)', clue: 'v_weather_orig', label: 'Evening of 17/08/2019: clear sky, just like in the photo', hours: [
      ['15:00', 'Sunny', '10%', '0 mm', 'W 15 km/h'], ['17:00', 'Sunny', '5%', '0 mm', 'W 18 km/h'], ['19:00', 'Clear', '0%', '0 mm', 'W 12 km/h'], ['21:00', 'Clear', '0%', '0 mm', 'NW 8 km/h']] },
    'montval|2025-06-14': { place: 'Montval (fictional)', station: 'Plain station (fictional records)', clue: 'v_weather_claim', label: 'Morning of 14/06/2025: rain and 100% cloud cover. The blue sky in the photo is impossible.', hours: [
      ['06:00', 'Moderate rain', '100%', '2.1 mm', 'S 20 km/h'], ['08:00', 'Rain', '100%', '3.4 mm', 'S 22 km/h'], ['09:00', 'Rain', '100%', '2.8 mm', 'S 18 km/h'], ['11:00', 'Showers', '95%', '1.2 mm', 'SW 15 km/h'], ['14:00', 'Sunny spells', '60%', '0 mm', 'SW 12 km/h']] },
  },
  satellite: [
    { terms: ['logistra'], name: 'Logistra warehouse, Montval', coords: '45.70 N, 4.89 E', images: [
      { date: '28/05/2025', burnt: 'ok', note: 'Roof intact' },
      { date: '21/06/2025', burnt: 'ok', note: 'Roof still intact a week later', clue: 'v_nofire' },
    ] },
    { terms: ['montval'], name: 'Logistra warehouse, Montval', coords: '45.70 N, 4.89 E', images: [
      { date: '28/05/2025', burnt: 'ok', note: 'Roof intact' },
      { date: '21/06/2025', burnt: 'ok', note: 'Roof still intact a week later', clue: 'v_nofire' },
    ] },
    { terms: ['port neuf'], name: 'Quai des Dockers, Port-Neuf', coords: '47.29 N, 2.17 W', images: [
      { date: '06/07/2019', burnt: 'ok-port', note: 'Warehouse intact' },
      { date: '12/09/2019', burnt: 'burnt-port', note: 'Warehouse destroyed', clue: 'v_sat2019' },
    ] },
    { terms: ['dockers'], name: 'Quai des Dockers, Port-Neuf', coords: '47.29 N, 2.17 W', images: [
      { date: '06/07/2019', burnt: 'ok-port', note: 'Warehouse intact' },
      { date: '12/09/2019', burnt: 'burnt-port', note: 'Warehouse destroyed', clue: 'v_sat2019' },
    ] },
  ],
  search: [
    { terms: ['port-neuf'], results: [{ title: 'Port-Neuf: pallet warehouse goes up in flames on the quai des Dockers — Presse Estuaire', url: 'presse-ocean-estuaire.fr/2019/08/18/port-neuf-hangar-feu', snippet: '18 Aug 2019 — On Saturday 17 August, in the late afternoon…' }] },
    { terms: ['port neuf'], results: [{ title: 'Port-Neuf: pallet warehouse goes up in flames on the quai des Dockers — Presse Estuaire', url: 'presse-ocean-estuaire.fr/2019/08/18/port-neuf-hangar-feu', snippet: '18 Aug 2019 — On Saturday 17 August, in the late afternoon…' }] },
    { terms: ['dockers'], results: [{ title: 'Port-Neuf: pallet warehouse goes up in flames on the quai des Dockers — Presse Estuaire', url: 'presse-ocean-estuaire.fr/2019/08/18/port-neuf-hangar-feu', snippet: '18 Aug 2019…' }] },
    { terms: ['logistra'], results: [{ title: 'Press statement, 14 June 2025 — Logistra', url: 'logistra.fr/actualites/communique-14-juin', snippet: 'Contrary to rumours, no fire…' }] },
    { terms: ['montval', 'incendie'], results: [
      { title: 'Press statement, 14 June 2025 — Logistra', url: 'logistra.fr/actualites/communique-14-juin', snippet: 'Contrary to rumours, no fire…' },
      { title: '🔥 URGENT: massive fire at the Logistra warehouse… — X', url: 'x.com/info_choc_fr', snippet: '18.4K reposts' },
    ] },
    { terms: ['montval', 'fire'], results: [
      { title: 'Press statement, 14 June 2025 — Logistra', url: 'logistra.fr/actualites/communique-14-juin', snippet: 'Contrary to rumours, no fire…' },
      { title: '🔥 URGENT: massive fire at the Logistra warehouse… — X', url: 'x.com/info_choc_fr', snippet: '18.4K reposts' },
    ] },
    { terms: ['carnet-portuaire'], results: [{ title: 'carnet-portuaire.fr — (domain expired)', url: 'carnet-portuaire.fr/2019/08/feu-quai-des-dockers', snippet: 'Page unavailable' }] },
  ],
  sherlock: { info_choc_fr: { X: { url: 'x.com/info_choc_fr' } } },
  whatsmyname: {}, holehe: {}, epieos: {}, pappers: [], discord: { users: {}, servers: [] }, samples: {}, snowflakes: {},
};
