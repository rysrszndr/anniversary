# First-anniversary surprise site

A mobile-first, single-page surprise: passcode, a joke face check, a hub of six
rooms, and a letter that unlocks once every room has been opened. Plain
HTML, CSS and JavaScript modules. No build step.

Screenshots of every screen (with placeholder content) are in `docs/`.

---

## 1. The plan in short

| Decision | Choice | Why |
|---|---|---|
| Framework | None (HTML + CSS + ES modules) | Nothing to build, easy to edit, fast on a phone |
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
│   ├── js/
│   │   ├── boot.js          ← loads content.js (or the example), then app.js
│   │   ├── app.js           ← router, guards, hub, music pill
│   │   ├── player.js        ← one audio player shared by every screen
│   │   ├── passcode.js  camera.js  songs.js  photos.js  quiz.js
│   │   └── garden.js  jar.js  spicy.js  letter.js  util.js
│   ├── photos/              ← your photos (git-ignored)
│   └── audio/               ← your songs (git-ignored)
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

## 2. Add your content

1. Open `public/content.js` (if it doesn't exist, copy `public/content.example.js` to it).
2. Replace every `[placeholder]`. You can write `{nickname}` or `{creator}` in any text.
3. **Photos:** put files in `public/photos/` and set `src: "photos/beach.jpg"`.
   Use 8 to 12 photos. Resize them to about 1200px on the long side so they load fast on a phone.
4. **Songs:** put mp3/m4a files in `public/audio/` and set `src: "audio/song1.mp3"`.
   Spotify, YouTube and Apple Music links **cannot** play in the background player. Put those in `link` instead.
   That adds a small "open" icon next to the song.
5. **Passcode:** `passcode: "MMDDYY"`, for example `"031424"` for 14 March 2024.

## 3. Preview on your computer

```bash
npm install
```

```bash
npx netlify-cli dev
```

That serves the site and the photo functions at http://localhost:8888.
Add `?reset` to the URL to wipe all progress and start over, for example http://localhost:8888/?reset

For a quick look without the photo functions:

```bash
npm run preview
```

On that preview the photo can't be saved, and the match screen says so.

## 4. Deploy (free, on Netlify)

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

## 5. Privacy and limits (please read)

- **Passcode = cute gate, not security.** It is checked in the browser. Anyone who has the link
  and knows how to open developer tools can read `content.js`, including the spicy corner and the letter.
  Keep the link private and the site name unguessable.
- **Photo:** taken only after she taps "Allow camera and scan". The screen says, before and after,
  that one photo is saved privately and that only you can see it. She can also skip it.
  Uploads are limited to JPEG/PNG under 4 MB. If you'd rather never upload, set `match.uploadPhoto: false`.
- The site sends `noindex` headers so search engines skip it.
- `.gitignore` keeps `content.js`, `photos/` and `audio/` out of git if you ever put the code in a repo.

## 6. Accessibility notes

Real buttons and labels throughout, 44px+ tap targets, keyboard support (passcode digits,
garden flowers, hold-to-reveal with Enter/Space), and screen-reader text for the letter.
`prefers-reduced-motion` switches off the typewriter, spins and floating animations.

## 7. Parked extras (not built yet)

12-month timeline, distance map and countdown, "open when" letters, and a year-two voice message.
Each would be one more tile in `ROOMS` (in `js/app.js`) plus a section in `index.html`.
