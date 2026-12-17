// Self-audit: a guided run of the REAL tools on yourself.
// Unspool never queries anything: it only builds links and commands. Placeholders:
//   {u} one username · {e} one email · {n} full name · {p} phone (E.164)
//   {u*} / {e*} all usernames / emails joined by spaces
// Action types:
//   link → one prefilled link per value (only for URL formats known to work)
//   open → opens the tool's home page and copies the values to paste
//   cmd  → a command to copy and run in a terminal (one per value, or {x*} for all at once)
//   note → a plain instruction

export const AUDIT_STEPS = [
  {
    id: 'usernames', needs: 'u', title: 'Usernames',
    why: "Using the same username everywhere is the easiest pivot there is: one search links all your accounts.",
    actions: [
      { type: 'cmd', label: 'Sherlock (all usernames)', cmd: 'sherlock {u*} --print-found' },
      { type: 'cmd', label: 'Maigret (more sites, HTML report)', cmd: 'maigret {u} --html' },
      { type: 'open', label: 'WhatsMyName', url: 'https://whatsmyname.app', copy: 'u' },
      { type: 'link', label: 'Google', url: 'https://www.google.com/search?q=%22{u}%22' },
      { type: 'link', label: 'GitHub users', url: 'https://github.com/search?q={u}&type=users' },
    ],
    look: 'Accounts you forgot, old forums, and what each bio says. Check every hit by hand: some are false positives or namesakes.',
    findings: [
      { id: 'f_forgotten', weight: 10, label: 'Forgotten or abandoned accounts are still online', fix: 'Delete the accounts you no longer use, or at least empty their bios and posts.' },
      { id: 'f_same_user', weight: 10, label: 'The same username links most of my accounts', fix: 'Use different usernames for different parts of your life (work, hobbies, gaming, selling).' },
      { id: 'f_bio', weight: 10, label: 'Bios mention my city, school, job or email', fix: 'Clean up bios: no city, employer, school or contact email on public profiles.' },
    ],
  },
  {
    id: 'emails', needs: 'e', title: 'Email addresses',
    why: 'With a username you have clues; with an email you have keys. It links accounts, Google services and data breaches.',
    actions: [
      { type: 'cmd', label: 'Holehe', cmd: 'holehe {e}' },
      { type: 'open', label: 'Epieos', url: 'https://epieos.com', copy: 'e' },
      { type: 'open', label: 'Have I Been Pwned', url: 'https://haveibeenpwned.com', copy: 'e' },
      { type: 'link', label: 'Google', url: 'https://www.google.com/search?q=%22{e}%22' },
    ],
    look: 'Which sites know this address, what the Google account behind it shows (name, photo, Maps reviews), and which breaches it appears in.',
    findings: [
      { id: 'f_email_public', weight: 12, label: 'My email is visible on a public page (profile, forum, CV)', fix: 'Remove it, and use a separate alias per service (SimpleLogin, addy.io, Proton, iCloud Hide My Email).' },
      { id: 'f_breaches', weight: 8, label: 'My email appears in data breaches', fix: 'Change the passwords of the breached services, use a password manager and turn on two-factor authentication.' },
      { id: 'f_email_name', weight: 6, label: 'The Google account behind it shows my real name or photo', fix: 'Give the account a neutral display name and photo, or keep a separate account for public activity.' },
      { id: 'f_many_sites', weight: 6, label: 'It is registered on many sites, some of them sensitive', fix: 'Delete unused accounts. Keep sensitive services (dating, betting, health) on a separate address.' },
    ],
  },
  {
    id: 'search', needs: '', title: 'Search engines',
    why: 'What a stranger sees in the first two minutes. Search engines index pages you forgot you ever wrote.',
    actions: [
      { type: 'link', label: 'Google · name', url: 'https://www.google.com/search?q=%22{n}%22', per: 'n' },
      { type: 'link', label: 'Google Images · name', url: 'https://www.google.com/search?tbm=isch&q=%22{n}%22', per: 'n' },
      { type: 'link', label: 'Bing · name', url: 'https://www.bing.com/search?q=%22{n}%22', per: 'n' },
      { type: 'link', label: 'DuckDuckGo · username', url: 'https://duckduckgo.com/?q=%22{u}%22', per: 'u' },
      { type: 'link', label: 'Documents · email', url: 'https://www.google.com/search?q=%22{e}%22+filetype%3Apdf', per: 'e' },
    ],
    look: 'Pages about you: address, employer, family, old CVs, PDFs, photos. Also look at the second results page.',
    findings: [
      { id: 'f_name_results', weight: 10, label: 'My name brings up personal details (address, employer, family)', fix: "Ask the sites to remove them, and use Google's “Results about you” removal request for contact details." },
      { id: 'f_docs', weight: 6, label: 'Documents with my name or email are indexed (CV, PDF, minutes)', fix: 'Delete or update the documents at the source, then request removal of the outdated result from Google.' },
    ],
  },
  {
    id: 'photos', needs: '', title: 'Photos and metadata',
    why: 'One photo can give away a street, a building, a time of day, and with GPS in its metadata, an exact address.',
    actions: [
      { type: 'cmd', label: 'ExifTool on a photo you published', cmd: 'exiftool -gps:all -make -model -datetimeoriginal photo.jpg' },
      { type: 'cmd', label: 'Strip all metadata before publishing', cmd: 'exiftool -all= photo.jpg' },
      { type: 'open', label: 'Google Lens (your profile photo)', url: 'https://lens.google.com' },
      { type: 'open', label: 'Yandex Images', url: 'https://yandex.com/images/' },
      { type: 'open', label: 'TinEye', url: 'https://tineye.com' },
    ],
    look: 'GPS coordinates in the files you put online (personal site, forum, blog), views from your window, street signs, house numbers, and where else your profile photo appears.',
    findings: [
      { id: 'f_gps', weight: 12, label: 'Photos I published still contain GPS coordinates', fix: 'Strip metadata before publishing (exiftool -all= or mat2) and turn off location in your camera app.' },
      { id: 'f_home_view', weight: 10, label: 'My photos show the view from home, street signs or numbers', fix: 'Crop or blur anything that identifies the street before posting.' },
      { id: 'f_profile_pic', weight: 6, label: 'The same profile photo links several of my accounts', fix: 'Use different profile pictures for accounts you want to keep separate.' },
    ],
  },
  {
    id: 'location', needs: '', title: 'Location and routine',
    why: 'Three Maps reviews within 300 m give away a neighbourhood. Sports tracks often start and end at home.',
    actions: [
      { type: 'open', label: 'Google Maps → your profile → Contributions', url: 'https://www.google.com/maps' },
      { type: 'open', label: 'Strava privacy settings', url: 'https://www.strava.com/settings/privacy' },
      { type: 'note', label: 'Open your marketplace profiles (Vinted, eBay, Leboncoin…) while logged out: which city is shown?' },
    ],
    look: 'Reviews of places close to home or work, public activities with a map, the city or area shown on selling profiles.',
    findings: [
      { id: 'f_reviews', weight: 10, label: 'My Maps reviews reveal my neighbourhood or routine', fix: 'Make your contributor profile private, or delete reviews of places near home and work.' },
      { id: 'f_strava', weight: 12, label: 'My sports activities are public and start or end at home', fix: 'Set privacy zones around home and work, and make activities visible to followers only.' },
      { id: 'f_marketplace', weight: 4, label: 'Selling profiles show my exact city or area', fix: 'Show a wider area, or use parcel lockers instead of hand delivery.' },
    ],
  },
  {
    id: 'archives', needs: 'u', title: 'Archives and old accounts',
    why: 'Deleting an account removes it from the server, not from archives. What you posted at 16 can still be read.',
    actions: [
      { type: 'link', label: 'Wayback · old X/Twitter profile', url: 'https://web.archive.org/web/*/twitter.com/{u}' },
      { type: 'link', label: 'Wayback · old Instagram profile', url: 'https://web.archive.org/web/*/instagram.com/{u}' },
      { type: 'open', label: 'Wayback Machine (paste old forum or blog URLs)', url: 'https://web.archive.org' },
    ],
    look: 'Snapshots of profiles, forum posts and blogs you deleted: signatures, first names, schools, old emails.',
    findings: [
      { id: 'f_archived', weight: 8, label: 'Archives still show information I deleted', fix: 'Ask the Internet Archive to remove the snapshots of pages you own (see their help pages on removal requests).' },
    ],
  },
  {
    id: 'phone', needs: 'p', title: 'Phone number',
    why: 'The same number on a domain, a shop page and an ad ties all of them to you, whatever the format it is written in.',
    actions: [
      { type: 'cmd', label: 'PhoneInfoga', cmd: 'phoneinfoga scan -n "{p}"' },
      { type: 'phone', label: 'Google, in every format' },
    ],
    look: 'Your number in ads, company or association pages, WHOIS records, old CVs.',
    findings: [
      { id: 'f_phone_public', weight: 10, label: 'My number is public somewhere', fix: 'Remove it where you can, and use a second number for ads, sign-ups and side projects.' },
    ],
  },
  {
    id: 'friends', needs: '', title: 'Friends and family',
    why: 'You can be flawless; the people around you rarely are. Tags, reviews and group photos give you away.',
    actions: [
      { type: 'link', label: 'Google · name on Instagram', url: 'https://www.google.com/search?q=%22{n}%22+site%3Ainstagram.com', per: 'n' },
      { type: 'link', label: 'Google · name on Facebook', url: 'https://www.google.com/search?q=%22{n}%22+site%3Afacebook.com', per: 'n' },
      { type: 'note', label: 'On each social network, open “Photos of you” / “Tagged” and turn on tag review.' },
    ],
    look: 'Photos where you are tagged, reviews or posts that mention you with a place, relatives whose public profile names you.',
    findings: [
      { id: 'f_tags', weight: 8, label: 'Friends tag or mention me with a place or event', fix: 'Turn on tag review and ask friends not to name you in public reviews and posts.' },
      { id: 'f_family', weight: 6, label: "Relatives' public profiles reveal who I am or where I live", fix: 'Talk to them: ask them to make their profile private or to stop naming you.' },
    ],
  },
];
