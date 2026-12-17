# First-anniversary surprise site

A mobile-first, single-page surprise: passcode, a joke face check, a hub of six
rooms, and a letter that unlocks once every room has been opened. Plain
HTML, CSS and JavaScript modules. No build step.

Screenshots of every screen (with placeholder content) are in `docs/`.

---

## 1. The plan in short

| Decision | Choice | Why |
|---|---|---|
| Framework | None (plain HTML + CSS + JavaScript) | Nothing to build, easy to edit, fast on a phone, opens by double-clicking |
| Content | One file: `public/content.js` | Every text, song, photo, quiz Q&A, reason, coupon and the letter in one place |
| Hosting | **Netlify** (free) | HTTPS by default (needed for the camera), and serverless functions + storage in the same place |
| Photo saving | Netlify Function → **Netlify Blobs** (private store) | No extra accounts or keys. The store is not public; only the site's own functions can read it |
| Viewing photos | `/api/photos?key=YOUR_ADMIN_KEY` | A small private gallery protected by a secret you set |
| Progress | `localStorage` | Remembers opened rooms, bloomed flowers, grabbed reasons and claimed coupons |

### File structure

```
anniversary-site/
├── public/                  ← everything that gets served
│   ├── index.html           ← all 11 screens
│   ├── content.example.js   ← template with [placeholders]
│   ├── content.js           ← YOUR content (git-ignored)
│   ├── css/styles.css
│   ├── js/                  ← every file starts with a comment saying what it does
│   │   ├── util.js          ← shared helpers, icons, fade-ins, bursts, tap ripple
│   │   ├── background.js    ← the background's twinkling sparkles
│   │   ├── sfx.js           ← sound effects (generated in the browser, no files)
│   │   ├── player.js        ← one music player shared by every screen
│   │   ├── passcode.js  camera.js  songs.js  photos.js  quiz.js
│   │   ├── garden.js  jar.js  spicy.js  letter.js
│   │   └── app.js           ← starts everything, moves between screens, hub, room pop-ups
│   ├── photos/              ← photo1.jpg … photo10.jpg (placeholders: replace them)
│   ├── audio/               ← song1.mp3 … song5.mp3 (placeholder tunes: replace them)
│   └── covers/              ← song1.jpg … song5.jpg (placeholder covers: replace them)
├── netlify/functions/
│   ├── photo.mjs            ← POST /api/photo  (saves the face-check photo)
│   └── photos.mjs           ← GET  /api/photos (your private gallery)
├── netlify.toml             ← publish folder, functions, no-index headers
└── package.json
```

### Screen flow

1 Passcode → 2 Face check → 3 Match found → 4 Hub → rooms 5 to 10 in any order → 11 The letter.

- Uses the URL hash (`#/hub`, `#/garden`…), so the phone's back button works.
- Guards: nothing past the passcode without the code. Nothing past the face check
  without tapping Enter. The letter stays sealed until all 6 rooms are opened.
- Music starts on the **Enter** tap (screen 3) and keeps playing on every screen.
- A returning visit goes passcode → hub directly. The Unlock tap restarts the music.

---

## 2. What to edit where

| I want to change… | Open | Look for |
|---|---|---|
| Any text, songs, photos, quiz, notes, reasons, the letter | `public/content.js` | the `[placeholders]` |
| Sound effects on/off by default | `public/content.js` | `soundEffects` |
| Loudness, echo and notes of the sound effects | `public/js/sfx.js` | `VOLUME`, `ECHO`, `SOUNDS` |
| How slowly screens and cards come in | `public/css/styles.css` | `--enter-…` and `--deal-…` under "Entrances" |
| Tilt of the song cards / photos | `public/js/songs.js`, `public/js/photos.js` | `TILTS` |
| Photos room: one big photo at a time, then all of them in a grid (add or remove photos in the list and it adapts) | `public/content.js` | `photos` |
| Room names, icons, tile colours | `public/js/app.js` | `ROOMS` |
| Which screens never scroll (passcode, face check, match card, hub) | `public/js/app.js` | `NO_SCROLL` |
| Album covers for the songs | `public/covers/` + `public/content.js` | `cover: "covers/song1.jpg"` |
| Jar slip colours, size, how full it is | `public/js/jar.js` | `PAPERS`, `SLIP`, `FULL_TOP` |
| Garden colours, number of background flowers, share of sunflowers, bud size | `public/js/garden.js` | `COLORS`, `BG_FLOWERS`, `SUNFLOWERS`, `scale(1.35)` |
| Typing speed of the letter, envelope opening timing | `public/js/letter.js` | `TYPE_MS`, `OPEN` |
| Jar animation timing (lid off, the folded note rising, floating out and opening, lid back on) | `public/js/jar.js` | `JAR_TIMES` |
| Spicy corner music | `public/content.js` + `public/audio/spicy1.mp3`… | `spicy.songs` |
| Page background (gradient, tiny hearts, grain) | `public/css/styles.css` | `.app-bg` under "Page background" |
| How the background's small icons drift and blink | `public/css/styles.css`, `public/js/background.js` | the `60s`/`85s` drift and `6s`/`8s` breathing in `.bg-motif`; `COUNT`, `DURATION` |
| The pop-up that says what's in each room (first visit, or every visit) | `public/content.js` | `intros` (`everyVisit`, `button`, one entry per room) |
| Garden sway strength | `public/js/garden.js` | `WIND` |
| How long to hold in the spicy corner | `public/js/spicy.js` | `HOLD_MS` |
| Spicy scratch-to-reveal photos (one at a time, then all together), captions, buttons, the "are you alone?" pop-up | `public/content.js` + `public/photos/spicy-photo1.jpg`, `spicy-photo2.jpg` | `spicy.photos`, `spicy.alone`, `spicy.scratchHint`, `scratchNext`, `scratchAll`, `scratchDone` |
| How hard she has to rub (finger size, how much to uncover) | `public/js/spicy.js` | `BRUSH`, `DONE_AT` |
| Colours and fonts of the whole site | `public/css/styles.css` | `:root` at the top |

Lines marked ✏️ in the code are the ones meant for editing.

## 3. Add your content

1. Open `public/content.js` (if it doesn't exist, copy `public/content.example.js` to it).
2. Replace every `[placeholder]`. You can write `{nickname}` or `{creator}` in any text.
3. **Pictures and songs: just replace the placeholder files.** Every slot already has a
   placeholder file that says its own name, and `content.js` already points to it.
   Drop in your real file with the **same name** and it shows up:

   | Replace | With | Tip |
   |---|---|---|
   | `public/photos/photo1.jpg` … `photo10.jpg` | your photos | portrait fits best; about 1200px on the long side loads fast |
   | `public/photos/spicy-photo1.jpg`, `spicy-photo2.jpg` | the two scratch-to-reveal photos | portrait (3:4); keep the repo private before adding these |
   | `public/covers/song1.jpg` … `song5.jpg` | album covers | square, about 500×500 |
   | `public/audio/song1.mp3` … `song5.mp3` | the songs | mp3 (or change the path to `.m4a`) |

   Keep the names lowercase and the extension the same (`.jpg`, not `.jpeg` or `.JPG`), or change
   the path in `content.js` to match your file (e.g. `src: "photos/beach.jpg"`).
   A missing or misspelled file just shows a coloured square or drawn record instead of a broken image.
   More or fewer photos/songs: add or remove lines in `content.js`.
   Spotify, YouTube and Apple Music links **cannot** play in the background player. Put those in
   `link` instead; that adds a small "open" button on the back of the song's card.

   ⚠️ **Make the GitHub repo private before you put real photos or songs in it.** They are committed
   to git so the hosted site can show them.
5. **Passcode:** `passcode: "MMDDYY"`, for example `"031424"` for 14 March 2024.

## 4. Preview on your computer

```bash
npm install
```

```bash
npx netlify-cli dev
```

That serves the site and the photo functions at http://localhost:8888.
Add `?reset` to the URL to wipe all progress and start over, for example http://localhost:8888/?reset

For a quick look, you can also just **double-click `public/index.html`**.
Everything works except saving the photo (the match screen says so), and the camera may not open in every browser that way.

## 5. Deploy (free, on Netlify)

Deploy from your computer with the Netlify CLI. It uploads your local folder,
including the git-ignored `content.js`, photos and audio, so none of them
ever need to go into a repo.

```bash
npx netlify-cli login
```

```bash
npx netlify-cli init
```

Choose "Create & configure a new site" and **don't** connect it to a Git repository.

```bash
npx netlify-cli env:set ADMIN_KEY "pick-a-long-random-secret"
```

```bash
npx netlify-cli deploy --prod
```

Then:
- In Netlify, rename the site to something not guessable (Site configuration → Site details → Change site name).
  The link is the real "lock" on this site.
- Open the link on your own phone first and test the camera.
- **See her photo:** `https://YOUR-SITE.netlify.app/api/photos?key=YOUR_ADMIN_KEY`.
  It shows every saved photo, with download and delete links. Delete your own test photos there.

To update content later, edit `content.js` and run `npx netlify-cli deploy --prod` again.

## 6. Privacy and limits (please read)

- **Passcode = cute gate, not security.** It is checked in the browser. Anyone who has the link
  and knows how to open developer tools can read `content.js`, including the spicy corner and the letter.
  Keep the link private and the site name unguessable.
- **Photo:** taken only after she taps "Allow camera and scan". The screen says, before and after,
  that one photo is saved privately and that only you can see it. She can also skip it.
  Uploads are limited to JPEG/PNG under 4 MB. If you'd rather never upload, set `match.uploadPhoto: false`.
- The site sends `noindex` headers so search engines skip it.
- `.gitignore` keeps `content.js` out of git. Photos, songs and covers are committed, so make the repo private before adding real ones.

## 7. Sound, motion and accessibility

Real buttons and labels throughout, 44px+ tap targets, keyboard support (passcode digits,
garden flowers, hold-to-reveal with Enter/Space), and screen-reader text for the letter.
If her phone is set to reduce motion (`prefers-reduced-motion`), the never-ending background loops stop (floating hearts, clouds, petals, pulsing); the page background still drifts and twinkles gently. One-time animations (screens fading in, cards settling, flips, the letter opening) still play, and the garden still sways, just more gently (`WIND.calm` in `garden.js`).

Sound effects are synthesised in the browser (no files): soft music-box bells, a kalimba,
a felt piano, soft paper swoops (cards flipping, the letter sliding out and unfolding, scratching) and airy
swishes, with a gentle room echo. She can mute them with the speaker button in the top bar. An iPhone in silent mode mutes the effects but not the music.

## 8. Parked extras (not built yet)

12-month timeline, distance map and countdown, "open when" letters, and a year-two voice message.
Each would be one more tile in `ROOMS` (in `js/app.js`) plus a section in `index.html`.
