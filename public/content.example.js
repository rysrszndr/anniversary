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
   Want a different name (e.g. beach.jpg)? Change the path below to match.
   ⚠️ Make the GitHub repo PRIVATE before you put real photos, songs or
   this file in it.
   Note: everything here is still downloadable by anyone who has the site
   link, because it runs in the browser. Treat the link itself as the secret.
   ========================================================================== */

window.CONTENT = {
  /* Your name (shown as "only {creator} can see it", letter signature, …) */
  creator: "[Your name]",
  /* Her nickname (shown on the welcome screen, match card, letter, …) */
  nickname: "[Her nickname]",

  /* Sound effects (taps, chimes, pops). There is also a speaker button in
     the top bar so she can turn them off. true = on, false = off.        */
  soundEffects: true,

  /* ---- SCREEN 1: Passcode -------------------------------------------- */
  /* The day you first met, as MMDDYY. Example: 14 March 2024 = "031424"  */
  passcode: "010125",
  /* Shown after a wrong try when she taps the ? key */
  passcodeHint: "[Passcode hint, e.g. Think back to the very first hello. Month, day, year.]",
  /* The pop-up after a wrong code: a title, one of the lines at random, and
     the button to try again (after 3 wrong tries the hint shows in it too) */
  passcodeWrongTitle: "Wrong passcode",
  passcodeWrong: ["Nope, not that one.", "Hmm. Try again?", "Close... maybe?", "That is not our day 🙈"],
  passcodeRetry: "Guess again",
  passcodeIncomplete: "It's 6 numbers: month, day, year. 💭",

  /* ---- SCREEN 2: Face check (the joke "security scan") -------------- */
  face: {
    title: "Hold on. Who is this?",
    subtitle: "Security check. This surprise is for one person only.",
    /* Shown one after another while the camera "scans" */
    scanLines: ["Scanning face…", "Measuring cuteness…", "Checking that smile…", "Cross-checking with {creator}’s memory…"],
  },

  /* ---- SCREEN 3: Match found ----------------------------------------- */
  match: {
    status: "[Funny status line, e.g. Dangerously cute. Proceed with caution.]",
    savedText: "Photo saved privately. Only {creator} can see it.",
    /* false = never upload the photo (it is then only shown on screen) */
    uploadPhoto: true,
  },

  /* ---- SCREEN 4: Hub -------------------------------------------------- */
  hub: {
    subtitle: "Five little rooms, one letter. Open them all to unlock it.",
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
    songs:  { emoji: "🎶", title: "Our songs",    text: "Songs that make me think of you. Tap a cover to read why it's ours, and ▶ to play it." },
    photos: { emoji: "📸", title: "Our photos",   text: "Some of my favourite moments of us. They come one by one (tap a photo to read the back), and at the end you'll see them all together." },
    quiz:   { emoji: "💭", title: "The quiz",     text: "How well do you know us, {nickname}? A few questions about our story. No pressure… mostly. 😌" },
    garden: { emoji: "🌷", title: "Our garden",   text: "A little garden that grows with us. Make the buds bloom, plant new ones, and call a breeze." },
    jar:    { emoji: "🫙", title: "Things-I-Love Jar", text: "A jar full of things I love about you. Pull one out, then another, as many as you like." },
    letter: { emoji: "💌", title: "The letter",   text: "You opened every room. This last one is a letter from me. Take your time." },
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
    { title: "[Song 1]", artist: "[Artist 1]", reason: "[Why this one reminds me of you]", src: "audio/song1.mp3", cover: "covers/song1.jpg", link: "" },
    { title: "[Song 2]", artist: "[Artist 2]", reason: "[The one from our first call]", src: "audio/song2.mp3", cover: "covers/song2.jpg", link: "" },
    { title: "[Song 3]", artist: "[Artist 3]", reason: "[The one we both sang badly]", src: "audio/song3.mp3", cover: "covers/song3.jpg", link: "" },
    { title: "[Song 4]", artist: "[Artist 4]", reason: "[The one I play when I miss you]", src: "audio/song4.mp3", cover: "covers/song4.jpg", link: "" },
    { title: "[Song 5]", artist: "[Artist 5]", reason: "[Our song, obviously]", src: "audio/song5.mp3", cover: "covers/song5.jpg", link: "" },
  ],

  /* ---- SCREEN 6: Photos (8 to 12) -------------------------------------
     src     = a file in public/photos/, e.g. "photos/beach.jpg"
               (leave it "" to show a plain coloured square)
     label   = short text under the photo on the front (optional)
     caption = what she reads when she flips the photo over             */
  photos: [
    { src: "photos/photo1.jpg", label: "[Date or place 1]", caption: "[Caption on the back of photo 1]" },
    { src: "photos/photo2.jpg", label: "[Date or place 2]", caption: "[Caption on the back of photo 2]" },
    { src: "photos/photo3.jpg", label: "[Date or place 3]", caption: "[Caption on the back of photo 3]" },
    { src: "photos/photo4.jpg", label: "[Date or place 4]", caption: "[Caption on the back of photo 4]" },
    { src: "photos/photo5.jpg", label: "[Date or place 5]", caption: "[Caption on the back of photo 5]" },
    { src: "photos/photo6.jpg", label: "[Date or place 6]", caption: "[Caption on the back of photo 6]" },
    { src: "photos/photo7.jpg", label: "[Date or place 7]", caption: "[Caption on the back of photo 7]" },
    { src: "photos/photo8.jpg", label: "[Date or place 8]", caption: "[Caption on the back of photo 8]" },
    { src: "photos/photo9.jpg", label: "[Date or place 9]", caption: "[Caption on the back of photo 9]" },
    { src: "photos/photo10.jpg", label: "[Date or place 10]", caption: "[Caption on the back of photo 10]" },
  ],

  /* ---- SCREEN 7: Quiz about {creator} (10 questions; any number works) -
     answers = every answer you accept. Case, accents and small typos are
               forgiven. The FIRST one is shown when the answer is revealed.
     hint    = shown after the first wrong try
     joke    = shown after the second wrong try, with the answer          */
  quiz: {
    intro: "How well do you know me? Type your answers. Two tries each.",
    questions: [
      { q: "[Question 1, e.g. What's my comfort food?]", answers: ["[answer 1]"], hint: "[Hint 1]", joke: "[Joke 1]" },
      { q: "[Question 2]", answers: ["[answer 2]"], hint: "[Hint 2]", joke: "[Joke 2]" },
      { q: "[Question 3]", answers: ["[answer 3]"], hint: "[Hint 3]", joke: "[Joke 3]" },
      { q: "[Question 4]", answers: ["[answer 4]"], hint: "[Hint 4]", joke: "[Joke 4]" },
      { q: "[Question 5]", answers: ["[answer 5]"], hint: "[Hint 5]", joke: "[Joke 5]" },
      { q: "[Question 6]", answers: ["[answer 6]"], hint: "[Hint 6]", joke: "[Joke 6]" },
      { q: "[Question 7]", answers: ["[answer 7]"], hint: "[Hint 7]", joke: "[Joke 7]" },
      { q: "[Question 8]", answers: ["[answer 8]"], hint: "[Hint 8]", joke: "[Joke 8]" },
      { q: "[Question 9]", answers: ["[answer 9]"], hint: "[Hint 9]", joke: "[Joke 9]" },
      { q: "[Question 10]", answers: ["[answer 10]"], hint: "[Hint 10]", joke: "[Joke 10]" },
    ],
    /* Shown at random after a correct answer */
    praise: ["Correct! 🎉", "Yes!! 💘", "Nailed it.", "Look at you go ✨", "Obviously 😌"],
    /* End screen message: the first entry whose "min" score is reached wins */
    results: [
      { min: 10, text: "[Perfect score message]" },
      { min: 6, text: "[Pretty good score message]" },
      { min: 0, text: "[Low score message, e.g. We clearly need more video calls.]" },
    ],
  },

  /* ---- SCREEN 8: Garden ------------------------------------------------
     One tappable flower per note (5 is ideal, up to 7).
     type:  "sunflower" or "gerbera"
     color: for gerberas only: "pink" or "orange"                        */
  garden: {
    intro: "Tap a bud to make it bloom. Tap the soil to plant a new one. Tap the sky for a breeze.",
    flowers: [   // listed left to right as they stand in the garden
      { type: "sunflower", note: "[Tiny note 1]" },
      { type: "gerbera", color: "pink", note: "[Tiny note 2]" },
      { type: "gerbera", color: "orange", note: "[Tiny note 3]" },
      { type: "gerbera", color: "pink", note: "[Tiny note 4]" },
      { type: "sunflower", note: "[Tiny note 5]" },
    ],
    /* Random notes for flowers she plants herself */
    plantedNotes: ["[Planted note 1]", "[Planted note 2]", "[Planted note 3]", "[Planted note 4]"],
    /* Shown when every bud has bloomed */
    doneMessage: "[All bloomed message, e.g. You make everything grow.]",
  },

  /* ---- SCREEN 9: Things-I-Love Jar (52 is a nice number, any amount works)
     One thing you love about her per line, in "quotes", with a comma after. */
  jar: {
    things: [
      "[Thing I love 1]", "[Thing I love 2]", "[Thing I love 3]", "[Thing I love 4]", "[Thing I love 5]",
      "[Thing I love 6]", "[Thing I love 7]", "[Thing I love 8]", "[Thing I love 9]", "[Thing I love 10]",
      "[Thing I love 11]", "[Thing I love 12]", "[Thing I love 13]", "[Thing I love 14]", "[Thing I love 15]",
      "[Thing I love 16]", "[Thing I love 17]", "[Thing I love 18]", "[Thing I love 19]", "[Thing I love 20]",
      "[Thing I love 21]", "[Thing I love 22]", "[Thing I love 23]", "[Thing I love 24]", "[Thing I love 25]",
      "[Thing I love 26]", "[Thing I love 27]", "[Thing I love 28]", "[Thing I love 29]", "[Thing I love 30]",
      "[Thing I love 31]", "[Thing I love 32]", "[Thing I love 33]", "[Thing I love 34]", "[Thing I love 35]",
      "[Thing I love 36]", "[Thing I love 37]", "[Thing I love 38]", "[Thing I love 39]", "[Thing I love 40]",
      "[Thing I love 41]", "[Thing I love 42]", "[Thing I love 43]", "[Thing I love 44]", "[Thing I love 45]",
      "[Thing I love 46]", "[Thing I love 47]", "[Thing I love 48]", "[Thing I love 49]", "[Thing I love 50]",
      "[Thing I love 51]", "[Thing I love 52]",
    ],
  },

  /* ---- SCREEN 10: The letter ------------------------------------------
     Each paragraph is typed out one after another.                      */
  letter: {
    greeting: "Dear {nickname},",
    paragraphs: [
      "[Letter paragraph 1]",
      "[Letter paragraph 2]",
      "[Letter paragraph 3]",
    ],
    signoff: "[Sign-off, e.g. Forever yours,]",
    signature: "{creator}",
    finale: "Happy 1st anniversary",
  },
};
