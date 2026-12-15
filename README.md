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
│   │   ├── sfx.js           ← sound effects (generated in the browser, no files)
│   │   ├── player.js        ← one music player shared by every screen
│   │   ├── passcode.js  camera.js  songs.js  photos.js  quiz.js
│   │   ├── garden.js  jar.js  spicy.js  letter.js
│   │   └── app.js           ← starts everything, moves between screens, hub
│   ├── photos/              ← your photos (git-ignored)
│   ├── audio/               ← your songs (git-ignored)
│   └── covers/              ← album covers for the songs (git-ignored)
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
| Loudness / pitch of the sound effects | `public/js/sfx.js` | `VOLUME`, `SOUNDS` |
| Room names, icons, tile colours | `public/js/app.js` | `ROOMS` |
| Album covers for the songs | `public/covers/` + `public/content.js` | `cover: "covers/song1.jpg"` |
| Jar slip colours, size, how full it is | `public/js/jar.js` | `PAPERS`, `SLIP`, `FULL_TOP` |
| Garden colours, number of background flowers, bud size | `public/js/garden.js` | `COLORS`, `BG_FLOWERS`, `scale(1.35)` |
| Typing speed of the letter | `public/js/letter.js` | `TYPE_MS` |
| How long to hold in the spicy corner | `public/js/spicy.js` | `HOLD_MS` |
| Spicy corner content (blank for now) | `public/index.html` | `<div id="spicyContent">` |
| Colours and fonts of the whole site | `public/css/styles.css` | `:root` at the top |

Lines marked ✏️ in the code are the ones meant for editing.

## 3. Add your content

1. Open `public/content.js` (if it doesn't exist, copy `public/content.example.js` to it).
2. Replace every `[placeholder]`. You can write `{nickname}` or `{creator}` in any text.
3. **Photos:** put files in `public/photos/` and set `src: "photos/beach.jpg"`.
   Use 8 to 12 photos. Resize them to about 1200px on the long side so they load fast on a phone.
4. **Songs:** put mp3/m4a files in `public/audio/` and set `src: "audio/song1.mp3"`.
   Spotify, YouTube and Apple Music links **cannot** play in the background player. Put those in `link` instead.
   For album covers, put square images (about 500×500) in `public/covers/` and set `cover: "covers/song1.jpg"`.
   Songs without a cover get a coloured placeholder.
   That adds a small "open" icon next to the song.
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
- `.gitignore` keeps `content.js`, `photos/` and `audio/` out of git if you ever put the code in a repo.

## 7. Sound, motion and accessibility

Real buttons and labels throughout, 44px+ tap targets, keyboard support (passcode digits,
garden flowers, hold-to-reveal with Enter/Space), and screen-reader text for the letter.
`prefers-reduced-motion` switches off the typewriter, swaying and floating animations.

Sound effects are synthesised in the browser (no files). She can mute them with the speaker
button in the top bar. An iPhone in silent mode mutes the effects but not the music.

## 8. Parked extras (not built yet)

12-month timeline, distance map and countdown, "open when" letters, and a year-two voice message.
Each would be one more tile in `ROOMS` (in `js/app.js`) plus a section in `index.html`.
