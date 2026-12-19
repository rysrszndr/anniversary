# First-anniversary surprise site

A mobile-first, single-page surprise: passcode, a joke face check, a hub of five
rooms, and a letter that unlocks once every room has been opened. Plain
HTML, CSS and JavaScript modules. No build step.

---

## 1. The plan in short

| Decision | Choice | Why |
|---|---|---|
| Framework | None (plain HTML + CSS + JavaScript) | Nothing to build, easy to edit, fast on a phone, opens by double-clicking |
| Content | One file: `public/content.js` | Every text, song, photo, quiz Q&A, things-I-love notes and the letter in one place |
| Hosting | **Netlify** (free) | HTTPS by default (needed for the camera), and serverless functions + storage in the same place |
| Photo saving | Netlify Function → **Netlify Blobs** (private store) | No extra accounts or keys. The store is not public; only the site's own functions can read it |
| Viewing photos | `/api/photos?key=YOUR_ADMIN_KEY` | A small private gallery protected by a secret you set |
| Progress | `localStorage` | Remembers opened rooms, bloomed flowers and grabbed jar notes |

### File structure

```
anniversary-site/
├── public/                  ← everything that gets served
│   ├── index.html           ← all 10 screens
│   ├── content.js           ← YOUR content (texts, songs, photos, letter)
│   ├── css/styles.css
│   ├── js/                  ← every file starts with a comment saying what it does
│   │   ├── util.js          ← shared helpers, icons, fade-ins, bursts, tap ripple
│   │   ├── background.js    ← the background's twinkling sparkles
│   │   ├── sfx.js           ← sound effects (generated in the browser, no files)
│   │   ├── player.js        ← one music player shared by every screen
│   │   ├── passcode.js  camera.js  songs.js  photos.js  quiz.js
│   │   ├── garden.js  jar.js  letter.js
│   │   └── app.js           ← starts everything, moves between screens, hub, room pop-ups
│   ├── photos/              ← the photos (named in content.js → photos)
│   ├── audio/               ← the songs (named in content.js → songs)
│   └── covers/              ← the album covers (named in content.js → songs)
├── netlify/functions/
│   ├── photo.mjs            ← POST /api/photo  (saves the face-check photo)
│   └── photos.mjs           ← GET  /api/photos (your private gallery)
├── netlify.toml             ← publish folder, functions, no-index headers
└── package.json
```

### Screen flow

1 Passcode → 2 Face check → 3 Match found → 4 Hub → rooms 5 to 9 in any order → 10 The letter.

- Uses the URL hash (`#/hub`, `#/garden`…), so the phone's back button works.
- Guards: nothing past the passcode without the code. Nothing past the face check
  without tapping Enter. The letter stays sealed until all 5 rooms are opened.
- Music starts on the **Enter** tap (screen 3) and keeps playing on every screen.
- A returning visit goes passcode → hub directly. The Unlock tap restarts the music.

---

## 2. What to edit where

| I want to change… | Open | Look for |
|---|---|---|
| Any text, songs, photos, quiz, notes, the things-I-love jar, the letter | `public/content.js` | the `[placeholders]` |
| Sound effects on/off by default | `public/content.js` | `soundEffects` |
| Loudness, echo and notes of the sound effects | `public/js/sfx.js` | `VOLUME`, `ECHO`, `SOUNDS` |
| How slowly screens and cards come in | `public/css/styles.css` | `--enter-…` and `--deal-…` under "Entrances" |
| Tilt of the song cards / photos | `public/js/songs.js`, `public/js/photos.js` | `TILTS` |
| Photos room: one big photo at a time, then all of them in a grid (add or remove photos in the list and it adapts) | `public/content.js` | `photos` |
| Room names, icons, tile colours | `public/js/app.js` | `ROOMS` |
| Which screens never scroll (passcode, face check, match card, hub) | `public/js/app.js` | `NO_SCROLL` |
| Album covers for the songs | `public/covers/` + `public/content.js` | `cover: "covers/song1.jpg"` |
| Jar note colours, size, how full it is | `public/js/jar.js` | `PAPERS`, `SLIP`, `FULL_TOP` |
| The jar's label ("I love") and the line above each note ("I love #3") | `public/js/jar.js` | `>I love</text>`, `` `I love #${idx + 1}` `` |
| Garden colours, number of background flowers, share of sunflowers, bud size | `public/js/garden.js` | `COLORS`, `BG_FLOWERS`, `SUNFLOWERS`, `scale(1.35)` |
| Music volume limiter (loud songs are held back so no song blasts; quiet ones play as they are) | `public/js/player.js` | `LIMITER` (`on: false` turns it off, `threshold` sets how loud it may get) |
| Typing speed of the letter, envelope opening timing | `public/js/letter.js` | `TYPE_MS`, `OPEN` |
| Jar animation timing (lid off, the folded note rising, floating out and opening, lid back on) | `public/js/jar.js` | `JAR_TIMES` |
| Page background (gradient, tiny hearts, grain) | `public/css/styles.css` | `.app-bg` under "Page background" |
| How the background's small icons drift and blink | `public/css/styles.css`, `public/js/background.js` | the `60s`/`85s` drift and `6s`/`8s` breathing in `.bg-motif`; `COUNT`, `DURATION` |
| The pop-up that says what's in each room (first visit, or every visit) | `public/content.js` | `intros` (`everyVisit`, `button`, one entry per room) |
| Garden sway strength | `public/js/garden.js` | `WIND` |
| Colours and fonts of the whole site | `public/css/styles.css` | `:root` at the top |

Lines marked ✏️ in the code are the ones meant for editing.

## 3. Add your content

1. Open `public/content.js`.
2. Replace every `[placeholder]`. You can write `{nickname}` or `{creator}` in any text.
3. **Pictures and songs:** put the file in `public/photos/`, `public/audio/` or `public/covers/`
   and add (or change) its line in `content.js`, e.g. `src: "photos/beach.png"`.

   | Folder | What | Tip |
   |---|---|---|
   | `public/photos/` | your photos | portrait fits best; about 1200px on the long side loads fast |
   | `public/covers/` | album covers | square, about 500×500 |
   | `public/audio/` | the songs | mp3 (or m4a) |

   The name in `content.js` must match the file exactly (same letters, same `.png` / `.jpg`).
   A missing or misspelled file just shows a coloured square or drawn record instead of a broken image.
   More or fewer photos/songs: add or remove lines in `content.js`.
   Spotify, YouTube and Apple Music links **cannot** play in the background player. Put those in
   `link` instead; that adds a small "open" button on the back of the song's card.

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
  and knows how to open developer tools can read `content.js`, including the letter.
  Keep the link private and the site name unguessable.
- **Photo:** taken only after she taps "Allow camera and scan". The screen says, before and after,
  that one photo is saved privately and that only you can see it. She can also skip it.
  Uploads are limited to JPEG/PNG under 4 MB. If you'd rather never upload, set `match.uploadPhoto: false`.
- The site sends `noindex` headers so search engines skip it.
- `.gitignore` keeps `content.js` out of git. Photos, songs and covers are committed, so make the repo private before adding real ones.

## 7. Sound, motion and accessibility

Real buttons and labels throughout, 44px+ tap targets, keyboard support (passcode digits,
garden flowers), and screen-reader text for the letter.
If her phone is set to reduce motion (`prefers-reduced-motion`), the never-ending background loops stop (floating hearts, clouds, petals, pulsing); the page background still drifts and twinkles gently. One-time animations (screens fading in, cards settling, flips, the letter opening) still play, and the garden still sways, just more gently (`WIND.calm` in `garden.js`).

Sound effects are synthesised in the browser (no files): soft music-box bells, a kalimba,
a felt piano, soft paper swoops (cards flipping, the letter sliding out and unfolding) and airy
swishes, with a gentle room echo. She can mute them with the speaker button in the top bar. An iPhone in silent mode mutes the effects but not the music.

## 8. Parked extras (not built yet)

12-month timeline, distance map and countdown, "open when" letters, and a year-two voice message.
Each would be one more tile in `ROOMS` (in `js/app.js`) plus a section in `index.html`.
