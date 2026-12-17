<div align="center">

<img src="img/mark.svg" alt="" width="88">

# Unspool

**One username. One thread. Unspool it.**

A training simulator to learn the **methodology of open-source investigators** (OSINT),<br>
with the **tools they actually use**, on **100% fictional targets**.

## [▶ Play online](https://fakih-hamid.github.io/Unspool/)

**[fakih-hamid.github.io/Unspool](https://fakih-hamid.github.io/Unspool/)**: nothing to install, it runs in your browser.

4 missions · a guided self-audit · 21 simulated tools · progress saved locally

<br>

<img src="docs/screenshots/home.jpg" alt="Unspool home page: the title “One username. One thread. Unspool it.” next to a cork board with index cards linked by red thread" width="100%">

</div>

---

## What is it?

Lots of people want to get into OSINT, but practising on real people is **doxing**. Unspool solves that: you get a **case file** with almost nothing in it (often just a username) and you follow the trail **clue by clue**, like an analyst.

- **Realistic tools.** Sherlock, Holehe, Epieos, ExifTool, the Wayback Machine, Overpass Turbo, SunCalc… each simulated tool mirrors the interface and output format of the real one, with a link to the real tool and its command.
- **Method first.** Collect, pivot, cross-check (hypothesis vs confirmed), analyse, report. Every clue explains *why* it is a pivot.
- **Learn to protect yourself.** Every mistake the target makes comes with the **defence habit** that would have prevented it.
- **Everything is fictional.** People, accounts, addresses and companies are made up.

## Missions

| Case file | Level | Time | What you practise |
|---|---|---|---|
| **MSN-01 · The Ghost Seller**<br>A retro console seller scammed buyers. All you have is a username. | Beginner | 20–30 min | Sherlock and WhatsMyName, false positives, Vinted → city, an email in an old forum bio, Epieos and Maps reviews (*pattern of life*), GEOINT on a balcony photo, Overpass Turbo, company register |
| **MSN-02 · Almost-Perfect Hygiene**<br>Consented audit: the target compartmentalised everything… almost. | Intermediate | 40–60 min | Discord (friend check, shared servers), Snowflake decoding, OPSEC residue, stylometry and timing, Wayback Machine, GPS in EXIF, PDF author, friends as the weak link |
| **MSN-03 · The Ghost Account**<br>Nine accounts and an anonymous site harass a potter. Prove coordination and trace the operator. | Advanced | 45–75 min | Network mapping, Snowflake timeline (burst creation), stock-photo avatars, WHOIS history, shared Google Analytics ID, phone number normalisation, HIBP (without touching leaks), stylometry, motive |
| **MSN-04 · The Fire That Never Happened**<br>A "fire this morning" photo goes viral. You're the fact-checker: where does it really come from? | Advanced | 40–60 min | Image verification: first appearance (reverse search sorted by date), original page in the Wayback Machine, EXIF, geolocation with Overpass, chronolocation with the sun (SunCalc), historical weather, before/after satellite imagery, press source |

## Self-audit

The fifth case file is **you**. The Self-audit page walks you through the **real tools** on your own usernames, emails, name, phone and photos, in 8 steps: usernames, emails, search engines, photos and metadata, location and routine, archives, phone, friends and family.

- It builds the links and commands for you (Google, GitHub, Wayback… prefilled; Sherlock, Maigret, Holehe, ExifTool, PhoneInfoga ready to copy).
- You tick what you find, and get an **exposure score** with a list of fixes, most important first, that you can copy.
- Unspool sends nothing: what you type stays in your browser. The third-party tools you open do see what you search for.
- It is meant for auditing yourself, or someone who explicitly asked you to.

## Tools

| Simulated in Unspool | Real tool | What it's for |
|---|---|---|
| Sherlock | [sherlock-project/sherlock](https://github.com/sherlock-project/sherlock) | Search a username across hundreds of sites |
| WhatsMyName | [whatsmyname.app](https://whatsmyname.app) | Complements Sherlock (forums, niche sites) |
| Discord + Snowflake | Discord client | Does an account exist, profiles, old messages, creation date of an ID |
| Holehe | [megadose/holehe](https://github.com/megadose/holehe) | Which sites an email is registered on |
| Epieos | [epieos.com](https://epieos.com) | Google account behind an email, Maps reviews |
| Have I Been Pwned | [haveibeenpwned.com](https://haveibeenpwned.com) | Which breaches an email appears in (without the data) |
| PhoneInfoga | [sundowndev/phoneinfoga](https://github.com/sundowndev/phoneinfoga) | Normalise a number, country, line type, dorks |
| Browser | a VM and dedicated accounts | Read profiles, bios, attached files |
| Google Dorks | [GHDB](https://www.exploit-db.com/google-hacking-database) | Precise searches (`"exact"`, `site:`, `filetype:`) |
| Wayback Machine | [web.archive.org](https://web.archive.org) | Recover deleted pages |
| WHOIS history | [Whoxy](https://www.whoxy.com) · [ViewDNS](https://viewdns.info) | Who registered a domain, before privacy kicked in |
| Tracking ID | [DNSlytics](https://dnslytics.com) · [BuiltWith](https://builtwith.com) | Sites sharing one Google Analytics / AdSense account |
| ExifTool | [exiftool.org](https://exiftool.org) | Metadata: GPS, camera, document author |
| Reverse image search | [Yandex](https://yandex.com/images/) · [Lens](https://lens.google.com) · [TinEye](https://tineye.com) | Find an image or a place |
| Overpass Turbo | [overpass-turbo.eu](https://overpass-turbo.eu) | OpenStreetMap queries (stops, landmarks…) |
| SunCalc | [suncalc.org](https://www.suncalc.org) | Sun position: date a photo from its shadows (real computation) |
| Historical weather | [Open-Meteo](https://open-meteo.com/en/docs/historical-weather-api) | The weather at a given date and time |
| Historical imagery | [Google Earth Pro](https://www.google.com/earth/about/versions/) | Compare a place before and after an event |
| Pappers | [annuaire-entreprises.data.gouv.fr](https://annuaire-entreprises.data.gouv.fr) | Directors and addresses of French companies |
| Cross-analysis | — | Stylometry and activity hours |
| Timeline | Snowflake decoding | Creation dates of X / Discord IDs on a timeline |

The in-app **Toolbox** page lists about twenty more, not simulated: Maigret, GHunt, SpiderFoot, Maltego, OSINT Industries, InVID-WeVerify, mat2…

## Method

```
 Scope ──▶ Collect ──▶ Pivot ──▶ Cross-check ──▶ Analyse ──▶ Report
   │                                   │
   └─ legal? OPSEC?                    └─ 1 source = hypothesis · 2 independent sources = fact
```

The **Method** page covers the cycle, key concepts (pivot, OPSEC residue, *pattern of life*, false positives, Snowflake, metadata), investigator OPSEC and the legal framework.

## Run locally

No dependencies, no build: plain static HTML/CSS/JS (ES modules).

```bash
git clone https://github.com/Fakih-Hamid/Unspool.git
cd Unspool
python3 -m http.server 8000
```

Then open http://localhost:8000. A server is required: ES modules don't load over `file://`. Progress is stored in the browser's `localStorage`.

## Project structure

```
index.html
css/main.css            the "desk": cork, manila, highlighter, stamps
js/main.js              router, pages, workspace, report, debrief
js/tools.js             simulated tools
js/audit.js             self-audit page (real tools, on yourself)
js/data/audit.js        self-audit steps, findings and fixes
js/board.js             cork board (SVG: index cards + red thread)
js/state.js             state and persistence
js/markup.js            helpers C() clue, L() link, F() file + SVG illustrations
js/data/mission-*.js    one mission = a "fake internet" + clues + objectives
js/data/toolbox.js      catalogue of real tools
docs/screenshots/       README screenshot
img/mark.svg            logo (red thread between two pins)
```

### Adding a mission

Copy `js/data/mission-kaiju.js`, then describe:

- `seed`: the starting point;
- `clues`: the clues, with `from` (their source), `pivot` (the explanation) and `defense` (the habit);
- `objectives`, `report`, `steps`: objectives, expected answers and hints;
- each tool's data: `pages`, `search`, `files` (EXIF, reverse search), `sherlock`, `whatsmyname`, `discord`, `holehe`, `epieos`, `hibp`, `phones`, `whois`, `analytics`, `wayback`, `overpass`, `sun`, `weather`, `satellite`, `pappers`, `samples`, `stylo`, `timeline`.

A tool with no data for a mission simply returns "no results". Then add the mission to `MISSIONS` in `js/main.js`.

## Disclaimer: educational use only

Unspool is built **for educational purposes only**: to teach OSINT methodology, digital hygiene and self-protection.

- Every person, account, address, company, website and event in the missions is **fictional**. Any resemblance to real people or organisations is coincidental.
- The simulated tools only read the missions' built-in data. Unspool makes no request to any service and collects no data.
- The self-audit is meant for checking **your own** exposure, or that of someone who explicitly asked you to.
- You are solely responsible for how you use the techniques and real tools presented here. Use them lawfully, with consent, and never to harass, stalk, dox or harm anyone. The authors accept no liability for misuse.

## Ethics

> **OSINT ≠ doxing.** Collecting public information is legal: it's what journalists and CTI analysts do. Revealing information to put someone at risk is a crime (in France, **Article 223-1-1 of the Penal Code**; similar laws exist elsewhere).

Every person, account, address and company in the missions is made up. With the real tools, practise **on yourself**, in CTFs, or in a legal, authorised setting.

## License

[MIT](LICENSE) © 2026 Fakih Hamid
