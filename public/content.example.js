/* ==========================================================================
   ALL THE PERSONAL CONTENT LIVES HERE.
   --------------------------------------------------------------------------
   1. Copy this file to  public/content.js  (that copy is git-ignored).
   2. Replace every [placeholder] with the real thing.
   3. In any text you can write {nickname} or {creator}; they are filled in.

   Keep content.js, public/photos/ and public/audio/ OUT of any public repo.
   Note: everything here is still downloadable by anyone who has the site
   link, because it runs in the browser. Treat the link itself as the secret.
   ========================================================================== */

window.CONTENT = {
  creator: "[Your name]",
  nickname: "[Her nickname]",

  /* ---- 1. Passcode: the day you first met, as MMDDYY (6 digits) ---- */
  passcode: "010125",
  passcodeHint: "[Passcode hint, e.g. Think back to the very first hello. Month, day, year.]",

  /* ---- 2 + 3. Face check joke ---- */
  face: {
    title: "Hold on. Who is this?",
    subtitle: "Security check. This surprise is for one person only.",
  },
  match: {
    status: "[Funny status line, e.g. Dangerously cute. Proceed with caution.]",
    savedText: "Photo saved privately. Only {creator} can see it.",
    // Set to false to never upload the photo (it is then only shown on screen).
    uploadPhoto: true,
  },

  /* ---- 4. Hub ---- */
  hub: {
    subtitle: "Six little rooms, one letter. Open them all to unlock it.",
  },

  /* ---- 5. Our songs ----
     src  = an audio file you put in public/audio/ (mp3 or m4a), or a direct
            link to an audio file. Spotify / YouTube pages cannot play here.
     link = optional, shown as a small "open" link (e.g. Spotify).          */
  songs: [
    { title: "[Song 1]", artist: "[Artist 1]", reason: "[Why this one reminds me of you]", src: "", link: "" },
    { title: "[Song 2]", artist: "[Artist 2]", reason: "[The one from our first call]", src: "", link: "" },
    { title: "[Song 3]", artist: "[Artist 3]", reason: "[The one we both sang badly]", src: "", link: "" },
    { title: "[Song 4]", artist: "[Artist 4]", reason: "[The one I play when I miss you]", src: "", link: "" },
    { title: "[Song 5]", artist: "[Artist 5]", reason: "[Our song, obviously]", src: "", link: "" },
  ],

  /* ---- 6. Photos (8 to 12). Put files in public/photos/ ----
     label   = short text under the photo on the front (optional)
     caption = what she sees when she flips it                       */
  photos: [
    { src: "", label: "[Date or place 1]", caption: "[Caption on the back of photo 1]" },
    { src: "", label: "[Date or place 2]", caption: "[Caption on the back of photo 2]" },
    { src: "", label: "[Date or place 3]", caption: "[Caption on the back of photo 3]" },
    { src: "", label: "[Date or place 4]", caption: "[Caption on the back of photo 4]" },
    { src: "", label: "[Date or place 5]", caption: "[Caption on the back of photo 5]" },
    { src: "", label: "[Date or place 6]", caption: "[Caption on the back of photo 6]" },
    { src: "", label: "[Date or place 7]", caption: "[Caption on the back of photo 7]" },
    { src: "", label: "[Date or place 8]", caption: "[Caption on the back of photo 8]" },
    { src: "", label: "[Date or place 9]", caption: "[Caption on the back of photo 9]" },
    { src: "", label: "[Date or place 10]", caption: "[Caption on the back of photo 10]" },
  ],
  photosPerPage: 6,

  /* ---- 7. Quiz about {creator} (8 questions) ----
     answers = every answer you will accept (case, accents and small typos
               are forgiven). The first one is shown when revealing.
     joke    = shown after the second wrong try.                      */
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
    ],
    // Shown at the end; the first entry whose "min" score is reached wins.
    results: [
      { min: 8, text: "[Perfect score message]" },
      { min: 5, text: "[Pretty good score message]" },
      { min: 0, text: "[Low score message, e.g. We clearly need more video calls.]" },
    ],
  },

  /* ---- 8. Garden: one flower per note. type: "sunflower" or "gerbera";
     color (gerbera only): "pink" or "orange".                         */
  garden: {
    intro: "Tap a bud to make it bloom. Tap the soil to plant a new one.",
    flowers: [
      { type: "sunflower", note: "[Tiny note 1]" },
      { type: "gerbera", color: "pink", note: "[Tiny note 2]" },
      { type: "sunflower", note: "[Tiny note 3]" },
      { type: "gerbera", color: "orange", note: "[Tiny note 4]" },
      { type: "gerbera", color: "pink", note: "[Tiny note 5]" },
    ],
    // Random notes for flowers she plants herself.
    plantedNotes: ["[Planted note 1]", "[Planted note 2]", "[Planted note 3]", "[Planted note 4]"],
    doneMessage: "[All bloomed message, e.g. You make everything grow.]",
  },

  /* ---- 9. Reason jar (52 is a nice number, any amount works) ---- */
  jar: {
    reasons: [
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

  /* ---- 10. Spicy corner (18+) ---- */
  spicy: {
    warning: "18+ only. For your eyes only, {nickname}.",
    notes: [
      "[Flirty note 1]",
      "[Flirty note 2]",
      "[Flirty note 3]",
      "[Flirty note 4]",
    ],
    coupons: [
      { title: "[Coupon 1]", detail: "[Fine print 1]" },
      { title: "[Coupon 2]", detail: "[Fine print 2]" },
      { title: "[Coupon 3]", detail: "[Fine print 3]" },
      { title: "[Coupon 4]", detail: "[Fine print 4]" },
    ],
    truths: ["[Truth 1]", "[Truth 2]", "[Truth 3]", "[Truth 4]", "[Truth 5]"],
    dares: ["[Dare 1]", "[Dare 2]", "[Dare 3]", "[Dare 4]", "[Dare 5]"],
  },

  /* ---- 11. The letter ---- */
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
