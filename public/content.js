/* ==========================================================================
   ✏️  ALL THE PERSONAL CONTENT LIVES IN THIS FILE.
   --------------------------------------------------------------------------
   How to use it:
   1. Copy this file to  public/content.js  (that copy is git-ignored).
   2. Replace every [placeholder] with the real thing. Keep the quotes "".
   3. In any text you can write {nickname} or {creator}; they get filled in.
   4. Save, then refresh the page. Add ?reset to the address to start over.

   PICTURES AND SONGS: placeholder files are already in place, so you can
   just swap them for real ones with the SAME file name:
     public/audio/song1.mp3 … song5.mp3    (the songs)
     public/covers/song1.jpg … song5.jpg   (album covers, square)
     public/photos/photo1.jpg … photo10.jpg (photos, portrait fits best)
     public/audio/spicy1.mp3 … + public/covers/spicy1.jpg … (spicy corner)
   Want a different name (e.g. beach.jpg)? Change the path below to match.
   ⚠️ Make the GitHub repo PRIVATE before you put real photos, songs or
   this file in it.
   Note: everything here is still downloadable by anyone who has the site
   link, because it runs in the browser. Treat the link itself as the secret.
   ========================================================================== */

window.CONTENT = {
  /* Your name (shown as "only {creator} can see it", letter signature, …) */
  creator: "Ariz",
  /* Her nickname (shown on the welcome screen, match card, letter, …) */
  nickname: "Bebi",

  /* Sound effects (taps, chimes, pops). There is also a speaker button in
     the top bar so she can turn them off. true = on, false = off.        */
  soundEffects: true,

  /* ---- SCREEN 1: Passcode -------------------------------------------- */
  /* The day you first met, as MMDDYY. Example: 14 March 2024 = "031424"  */
  passcode: "060225",
  /* Shown after a wrong try when she taps the ? key */
  passcodeHint: "Passcode hint, e.g. Think back to the very first hello. Month, day, year.",
  /* The pop-up after a wrong code: a title, one of the lines at random, and
     the button to try again (after 3 wrong tries the hint shows in it too) */
  passcodeWrongTitle: "Wrong passcode",
  passcodeWrong: ["Nope, not that one.", "Hmm. Try again?", "Close... maybe?", "That is not our day 🫥"],
  passcodeRetry: "Guess again",
  passcodeIncomplete: "It's 6 numbers: month, day, year. 💭",

  /* ---- SCREEN 2: Face check (the joke "security scan") -------------- */
  face: {
    title: "Hold on. Who is this?",
    subtitle: "Security check. This surprise is for one person only.",
    /* Shown one after another while the camera "scans" */
    scanLines: ["Scanning face…", "Measuring heigh-- cuteness", "Checking that smile…", "Cross-checking with {creator}’s memory…"],
  },

  /* ---- SCREEN 3: Match found ----------------------------------------- */
  match: {
    status: "Dangerously cute but short. Proceed with caution.",
    savedText: "Photo saved privately. Only your bebi can see it.",
    /* false = never upload the photo (it is then only shown on screen) */
    uploadPhoto: true,
  },

  /* ---- SCREEN 4: Hub -------------------------------------------------- */
  hub: {
    subtitle: "Six little rooms, one letter. Open them all to unlock it.",
  },

  /* ---- Room pop-ups ------------------------------------------------------
     A little card that pops up when she opens a room, saying what's inside.
     everyVisit: false = only the first time she opens each room (she can
     open it again any time with the ⓘ button next to the room's name);
     true = every time.
     Remove a room's entry to skip its pop-up. {nickname} works here too. */
  intros: {
    everyVisit: false,
    button: "Let's go ♡",
    songs:  { emoji: "🎶", title: "Our Songs",    text: "Songs that make me think of you. Tap a cover to read why it's ours, and ▶ to play it." },
    photos: { emoji: "📸", title: "Our Photos",   text: "Some of my favourite moments of you/us. They come one by one (tap a photo to read the back), and at the end you'll see them all together." },
    quiz:   { emoji: "💭", title: "The Quiz",     text: "How well do you know me? A few questions about our story. No pressure…" },
    garden: { emoji: "🌷", title: "Our Garden",   text: "A little garden that grows with us. Make the buds bloom and plant new ones" },
    jar:    { emoji: "🫙", title: "Things-I-Love Jar",   text: "A jar full of things I love about you. Pull one out, then another, as many as you like." },
    spicy:  { emoji: "🥵", title: "Spicy Corner", text: "Just for us, 18+ only. Make sure nobody's looking over your shoulder… " },
    letter: { emoji: "💌", title: "The Letter ",   text: "You opened every room. This last one is a letter from me. Take your time." },
  },

  /* ---- SCREEN 5: Our songs --------------------------------------------
     src    = an audio file you put in public/audio/ (mp3 or m4a), e.g.
              "audio/song1.mp3", or a direct link to an audio file.
              Spotify / YouTube pages can NOT play here.
     cover  = the album cover: put the image in public/covers/ and write
              e.g. "covers/song1.jpg" (square images look best, ~500px).
              Leave it "" to show a drawn record instead.
     link   = optional, shown as a small "open" icon (e.g. a Spotify link).
     reason = the one line about why it reminds you of her / of you two.   */
  songs: [
    { title: "Iris", artist: "Goo Goo Dolls", reason: "[The one I play when I miss you]", src: "audio/iris.wav", cover: "covers/iris.jpg", link: "" },
    { title: "Mundo", artist: "IV of Spades", reason: "[Why this one reminds me of you]", src: "audio/mundo.wav", cover: "covers/mundo.jpg", link: "" },
    { title: "Panaginip", artist: "Iluna", reason: "[The one from our first call]", src: "audio/panaginip.wav", cover: "covers/panaginip.jpg", link: "" },
    { title: "Bawat Daan", artist: "Ebe Dancel", reason: "[The one we both sang badly]", src: "audio/bawatdaan.wav", cover: "covers/bawatdaan.jpg", link: "" },
    { title: "Captivated", artist: "IV of Spades", reason: "[Our song, obviously]", src: "audio/captivated.wav", cover: "covers/captivated.jpg", link: "" },
    { title: "Kalapastangan", artist: "fitterkarma", reason: "[Our song, obviously]", src: "audio/kalapastangan.wav", cover: "covers/kalapastangan.jpg", link: "" },
    { title: "Mahal Magmahal", artist: "Esremborak", reason: "[Our song, obviously]", src: "audio/mahal.wav", cover: "covers/mahal.jpg", link: "" },
    { title: "Last Christmas", artist: "WHAM!", reason: "[Our song, obviously]", src: "audio/lastchristmas.wav", cover: "covers/lastchristmas.jpg", link: "" },
    { title: "Grow Old With You", artist: "Daniel Padilla", reason: "[Our song, obviously]", src: "audio/growold.wav", cover: "covers/growold.jpg", link: "" },
    { title: "Hey There Delilah", artist: "Plain White T's", reason: "[Our song, obviously]", src: "audio/heythere.wav", cover: "covers/heythere.jpg", link: "" }
  ],

  /* ---- SCREEN 6: Photos (8 to 12) -------------------------------------
     src     = a file in public/photos/, e.g. "photos/beach.jpg"
               (leave it "" to show a plain coloured square)
     label   = short text under the photo on the front (optional)
     caption = what she reads when she flips the photo over             */
  photos: [
    { src: "photos/photo1.jpg", label: "", caption: "[Caption on the back of photo 1]" },
    { src: "photos/photo2.jpg", label: "", caption: "[Caption on the back of photo 2]" },
    { src: "photos/photo3.jpg", label: "", caption: "[Caption on the back of photo 3]" },
    { src: "photos/photo4.jpg", label: "", caption: "[Caption on the back of photo 4]" },
    { src: "photos/photo5.jpg", label: "", caption: "[Caption on the back of photo 5]" },
    { src: "photos/photo6.jpg", label: "", caption: "[Caption on the back of photo 6]" },
    { src: "photos/photo7.jpg", label: "", caption: "[Caption on the back of photo 7]" },
    { src: "photos/photo8.jpg", label: "", caption: "[Caption on the back of photo 8]" },
    { src: "photos/photo9.jpg", label: "", caption: "[Caption on the back of photo 9]" },
    { src: "photos/photo10.jpg", label: "", caption: "[Caption on the back of photo 10]" },
  ],

  /* ---- SCREEN 7: Quiz about {creator} (10 questions; any number works) -
     answers = every answer you accept. Case, accents and small typos are
               forgiven. The FIRST one is shown when the answer is revealed.
     hint    = shown after the first wrong try
     joke    = shown after the second wrong try, with the answer          */
  quiz: {
    intro: "How well do you know me? Type your answers. Two tries each.",
    questions: [
      { q: "What is my full name? (with middle initials)", answers: ["Ariszander Christian Garcia Reyes, ariszander christian garcia reyes"], hint: "Why would you need a hint?", joke: "Tehhh, pangalan ko, dimo alam?" },
      { q: "Which is my favorite cat?", answers: ["Ashong", "ashong"], hint: "Lagi kong bitbit", joke: "Meow meow" },
      { q: "What did I used to call you before calling you \"bebi\"/\"mahal\"?", answers: ["Madam Rheya", "Madam Rhea", "madam rheya", "madam rhea"], hint: "Teacher!?", joke: "" },
      { q: "What was my nickname on Litmatch when we met?", answers: ["Zen", "zen"], hint: "Meaning is \"peace\"", joke: "" },
      { q: "How long is my 🫢 ?", answers: ["5 inches", "5", "5 inch", "5 in"], hint: "👉👈", joke: "Wait? You thought it was longer?!" },
      { q: "What was the lowest score I got on my card?", answers: ["72"], hint: "It's not that low, I guess?", joke: "WHHAHAHAHA" },
      { q: "At what time did I asked you to be my partner?", answers: ["12:13 AM", "12:13 am", "12:13", "12:13am", "12:13AM"], hint: "Its past midnight", joke: "Late night talks to becoming official" },
      { q: "Whats my favorite flavor (in general)?", answers: ["Ube", "ube", "Taro", "taro"], hint: "Purple", joke: "" },
      { q: "What instrument do I play?", answers: ["Bass Guitar", "Bass", "bass"], hint: "Has strings", joke: "bru?" },
      { q: "Which family member did I tell about us first?", answers: ["My sister", "Sister", "sister", "ate", "Ate", "Ate Ara", "ate Ara", "ate ara"], hint: "Mataray siya", joke: "" },
    ],
    /* Shown at random after a correct answer */
    praise: ["Correct!", "Yes!!", "Tamaaa!", "Obvious naman", "You know me!"],
    /* End screen message: the first entry whose "min" score is reached wins */
    results: [
      { min: 10, text: "You know me so well! 🥰" },
      { min: 6, text: "[Pretty good score message]" },
      { min: 0, text: "Who are you!?" },
    ],
  },

  /* ---- SCREEN 8: Garden ------------------------------------------------
     One tappable flower per note (5 is ideal, up to 7).
     type:  "sunflower" or "gerbera"
     color: for gerberas only: "pink" or "orange"                        */
  garden: {
    intro: "Tap a bud to make it bloom. Tap the soil to plant a new one. Tap the sky for a breeze.",
    flowers: [
      { type: "sunflower", note: "[Tiny note 1]" },
      { type: "gerbera", color: "pink", note: "[Tiny note 2]" },
      { type: "gerbera", color: "orange", note: "[Tiny note 3]" },
      { type: "gerbera", color: "pink", note: "[Tiny note 4]" },
      { type: "sunflower", note: "[Tiny note 5]" },
    ],
    /* Random notes for flowers   she plants herself */
    plantedNotes: ["Mahal na mahal kita, mahal!", "My one and only!", "[Planted note 3]", "[Planted note 4]"],
    /* Shown when every bud has bloomed */
    doneMessage: "Day by day, we grow together.",
  },

  /* ---- SCREEN 9: Things-I-Love Jar (52 is a nice number, any amount works) -- */
  jar: {
    things: [
      "[Reason 1]", "[Reason 2]", "[Reason 3]", "[Reason 4]", "[Reason 5]",
      "[Reason 6]", "[Reason 7]", "[Reason 8]", "[Reason 9]", "[Reason 10]",
      "[Reason 11]", "[Reason 12]", "[Reason 13]", "[Reason 14]", "[Reason 15]",
      "[Reason 16]", "[Reason 17]", "[Reason 18]", "[Reason 19]", "[Reason 20]",
      "[Reason 21]", "[Reason 22]", "[Reason 23]", "[Reason 24]", "[Reason 25]",
      "[Reason 26]", "[Reason 27]", "[Reason 28]", "[Reason 29]", "[Reason 30]",
      "[Reason 31]", "[Reason 32]", "[Reason 33]", "[Reason 34]", "[Reason 35]",
      "[Reason 36]", "[Reason 37]", "[Reason 38]", "[Reason 39]", "[Reason 40]",
      "[Reason 41]", "[Reason 42]", "[Reason 43]", "[Reason 44]", "[Reason 45]",
      "[Reason 46]", "[Reason 47]", "[Reason 48]", "[Reason 49]", "[Reason 50]",
      "[Reason 51]", "[Reason 52]",
    ],
  },

  /* ---- SCREEN 10: Spicy corner (18+) ----------------------------------
     Blank for now: she presses and holds to reveal, and sees this text.  */
  spicy: {
    warning: "18+ only. For your eyes only, {nickname}.",
    /* After the press-and-hold, a pop-up asks her to be alone first: */
    alone: {
      title: "Wait… are you alone?",
      text: "Only scratch these when it's just you, bebi. Trust me. 🥵",
      ok: "I'm alone, let me see",
      later: "Not now",
    },
    /* Then: photos she rubs with her finger to uncover (scratch-to-reveal).
       Placeholder files are in place: replace photos/spicy-photo1.jpg and
       photos/spicy-photo2.jpg with the real ones (same names), or add more.
       caption = shown under the photo once it is uncovered (optional).     */
    scratchHint: "Rub each photo to uncover it.",
    scratchNext: "Next one →",                  // button after each photo
    scratchAll: "See them together ♡",          // button after the last photo
    scratchDone: "All yours. 🥵",                // line above the final grid
    photos: [
      { src: "photos/spicy-photo1.jpg", caption: "[Caption for spicy photo 1]" },
      { src: "photos/spicy-photo2.jpg", caption: "[Caption for spicy photo 2]" },
    ],
    /* Music for the spicy corner only. Opening the corner pauses our songs
       and plays a random one of these; going back to the hub brings our
       song back exactly where it stopped. Same fields as songs above.
       Placeholder files are in place: replace audio/spicy1.mp3 … and
       covers/spicy1.jpg … with the real ones (same names), or add more.
       Leave the list empty [] for silence in the spicy corner.          */
    songs: [
      { title: "Wag Ipagsabi", artist: "Dreycruz ft. Bert Symoun", src: "audio/wagipagsabi.wav", cover: "covers/wagipagsabi.jpg" },
      { title: "Alabang", artist: "RAPROJECT SIX", src: "audio/alabang.wav", cover: "covers/alabang.jpg" },
      { title: "Halik Sobrang Diin Pt 2", artist: "Gat Putch", src: "audio/halik.wav", cover: "covers/halik.jpg" },
    ],
  },

  /* ---- SCREEN 11: The letter ------------------------------------------
     Each paragraph is typed out one after another.                      */
  letter: {
    greeting: "Dear Bebi,",
    paragraphs: [
      "[Letter paragraph 1]",
      "[Letter paragraph 2]",
      "[Letter paragraph 3]",
    ],
    signoff: "Forever yours,",
    signature: "Ariz ♥",
    finale: "Happy 1st anniversary!",
  },
};
