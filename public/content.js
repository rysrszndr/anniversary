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
  nickname: "Rheyaaaa",

  /* Sound effects (taps, chimes, pops). There is also a speaker button in
     the top bar so she can turn them off. true = on, false = off.        */
  soundEffects: true,

  /* ---- SCREEN 1: Passcode -------------------------------------------- */
  /* The day you first met, as MMDDYY. Example: 14 March 2024 = "031424"  */
  passcode: "060225",
  /* Shown after a wrong try when she taps the ? key */
  passcodeHint: "Think back to our very first chats. Month, day, year.",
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
    songs:  { emoji: "🎶", title: "Our Songs",    text: "Songs that make me think of you. Tap a cover to read why it's ours, and ▶ to play it." },
    photos: { emoji: "📸", title: "Photos",   text: "Some of my favourite moments of you. They come one by one (tap a photo to read the back), and at the end you'll see them all together." },
    quiz:   { emoji: "💭", title: "The Quiz",     text: "How well do you know me? A few questions about our story. No pressure…" },
    garden: { emoji: "🌷", title: "Our Garden",   text: "A little garden that grows with us. Make the buds bloom and plant new ones" },
    jar:    { emoji: "🫙", title: "Things-I-Love Jar",   text: "A jar full of things I love about you. Pull one out, then another, as many as you like." },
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
    { title: "Iris", artist: "Goo Goo Dolls", reason: "Because I'd give anything just to finally hold you, not just hear you through a screen.", src: "audio/iris.mp3", cover: "covers/iris.jpg", link: "" },
    { title: "Mundo", artist: "IV of Spades", reason: "Because somewhere between all our calls, you quietly became my whole world.", src: "audio/mundo.mp3", cover: "covers/mundo.jpg", link: "" },
    { title: "Panaginip", artist: "Iluna", reason: "Because loving you feels like a dream I never want to wake up from.", src: "audio/panaginip.mp3", cover: "covers/panaginip.jpg", link: "" },
    { title: "Bawat Daan", artist: "Ebe Dancel", reason: "Because whatever road I take, every single one leads me back to you.", src: "audio/bawatdaan.mp3", cover: "covers/bawatdaan.jpg", link: "" },
    { title: "Captivated", artist: "IV of Spades", reason: "Because from that first chat, I've been completely captivated by you. Still am.", src: "audio/captivated.mp3", cover: "covers/captivated.jpg", link: "" },
    { title: "Kalapastangan", artist: "fitterkarma", reason: "Because loving someone this much almost feels like it should be against the rules.", src: "audio/kalapastangan.mp3", cover: "covers/kalapastangan.jpg", link: "" },
    { title: "Mahal Magmahal", artist: "Esremborak", reason: "Because they say loving is expensive. With you, it's always worth it.", src: "audio/mahal.mp3", cover: "covers/mahal.jpg", link: "" },
    { title: "Last Christmas", artist: "WHAM!", reason: "Because the song is about giving your heart to the wrong person. I gave mine to the right one.", src: "audio/lastchristmas.mp3", cover: "covers/lastchristmas.jpg", link: "" },
    { title: "Grow Old With You", artist: "Daniel Padilla", reason: "Because this is exactly what I want: you, me, and a lot of years together.", src: "audio/growold.mp3", cover: "covers/growold.jpg", link: "" },
    { title: "Hey There Delilah", artist: "Plain White T's", reason: "Because it's a song about loving someone far away, and counting down the days until you're together.", src: "audio/heythere.mp3", cover: "covers/heythere.jpg", link: "" }
  ],

  /* ---- SCREEN 6: Photos (8 to 12) -------------------------------------
     src     = a file in public/photos/, e.g. "photos/beach.jpg"
               (leave it "" to show a plain coloured square)
     label   = short text under the photo on the front (optional)
     caption = what she reads when she flips the photo over             */
  photos: [
    { src: "photos/litmatch.png", label: "the post that led me to you.", caption: "The post that stopped my scrolling. I had no idea it would lead me to you." },
    { src: "photos/firstpic.png", label: "first photo you ever sent", caption: "The first photo you ever sent me. I stared at it way longer than I'd admit." },
    { src: "photos/sleepcall.png", label: "our first sleep call", caption: "First time we called and see each other on screen." },
    { src: "photos/xmas.png", label: "\"mame, si rhea\"", caption: "One of the pics I showed to my mother when I introduced her to you." },
    { src: "photos/maria.png", label: "dalagang filipina", caption: "My Maria Clara, IDK why, but you're more beautiful when you where something formal/traditional." },
    { src: "photos/heart.png", label: "hair can talk??", caption: "Made this my first wallpaper of you. Even your hair knows how to say \"I love you\". Three times, at that." },
    { src: "photos/animallover.png", label: "You and your baby", caption: "Arf-- Ayy. You and your dog. My favourite animal lover, and the softest heart I know." },
    { src: "photos/funny.png", label: "filters made you even funnier", caption: "The face I'll never let you forget. Legit, nakakatawa siya HWHAHAHHAA" },
    { src: "photos/cutesy.png", label: "cutie patootie pookie wookie bear", caption: "No story here. You were just being cute, as usual."},
    { src: "photos/sleepy.png", label: "sleepyhead, still my favorite view", caption: "My sleepy bebi. I wish I could be there to tuck you in. You really look cute when you're sleepy." },
    { src: "photos/smile.png", label: "first smile you ever sent me", caption: "The first photo you sent where you were smiling. I've been chasing that smile ever since. You should smile more often." },
    { src: "photos/bathrobe.png", label: "sama moko sa pagligo", caption: "How teasing of you, yet still look cute in that towel." },
    { src: "photos/unif.png", label: "ugh 🥵🤤", caption: "One, if not, your hottest pic. Didn't thought you'd actually do it. Ugh my fetishness." },
  ],

  /* ---- SCREEN 7: Quiz about {creator} (10 questions; any number works) -
     answers = every answer you accept. Case, accents and small typos are
               forgiven. The FIRST one is shown when the answer is revealed.
     hint    = shown after the first wrong try
     joke    = shown after the second wrong try, with the answer          */
  quiz: {
    intro: "How well do you know me? Type your answers. Two tries each.",
    questions: [
      { q: "What is my full name? (with middle initials)", answers: ["Ariszander Christian Garcia Reyes"], hint: "Why would you need a hint?", joke: "Tehhh, pangalan ko, dimo alam?" },
      { q: "Who is my favorite cat?", answers: ["Ashong"], hint: "Lagi kong bitbit", joke: "Meow meow" },
      { q: "What did I used to call you before calling you \"bebi\"/\"mahal\"?", answers: ["Madam Rheya/Madam", "madam rheya", "madam"], hint: "Teacher!?", joke: "" },
      { q: "What was my nickname on Litmatch when we met?", answers: ["Zen"], hint: "Meaning is \"peace\"", joke: "Yahh, iba ata ang kinausap" },
      { q: "How long is my 🫢 ?", answers: ["5 inches", "5", "5 inch", "5 in"], hint: "👉👈", joke: "Wait? You thought it was longer?!" },
      { q: "What was the lowest score I got on my card?", answers: ["72"], hint: "It's not that low, I guess?", joke: "WHHAHAHAHA" },
      { q: "At what time did I asked you to be my partner?", answers: ["12:13 AM", "12:13AM"], hint: "Its past midnight", joke: "Late night talks to becoming official" },
      { q: "Whats my favorite flavor (in general)?", answers: ["Ube/Taro", "ube", "taro"], hint: "Purple", joke: "" },
      { q: "What instrument do I play?", answers: ["Bass Guitar", "Bass"], hint: "Has strings", joke: "bru?" },
      { q: "Which family member did I tell about us first?", answers: ["My sister", "Sister", "Ate", "Ate Ara"], hint: "Mataray siya", joke: "" },
    ],
    /* Shown at random after a correct answer */
    praise: ["Correct!", "Yes!!", "Tamaaa!", "Obvious naman", "You know me!", "Wowwww, alam"],
    /* End screen message: the first entry whose "min" score is reached wins */
    results: [
      { min: 10, text: "You know me so well! 🥰" },
      { min: 6, text: "Hmm, pwede na! Labyuu 💋" },
      { min: 0, text: "Who are you!? 🤨" },
    ],
  },

  /* ---- SCREEN 8: Garden ------------------------------------------------
     One tappable flower per note (5 is ideal, up to 7).
     type:  "sunflower" or "gerbera"
     color: for gerberas only: "pink" or "orange"                        */
  garden: {
    intro: "Tap a bud to make it bloom. Tap the soil to plant a new one. Tap the sky for a breeze.",
    flowers: [
      { type: "sunflower", note: "You turn my cloudy days into bright ones, even through a screen" },
      { type: "gerbera", color: "pink", note: "Whatever kind of day I'm having, your messages make me smile" },
      { type: "gerbera", color: "orange", note: "Our love didn't start with a perfect moment. It grew slowly, from small chats and late-night calls to this garden of memories. I'm glad we got to grow together" },
      { type: "gerbera", color: "pink", note: "You stayed through 566 days of distance, and you never stopped turning toward me. Thank you for being so loyal" },
      { type: "sunflower", note: "I want to plant more flowers with you, more memories, more trips and more years. Mahal kita, and this garden is only the beginning" },
    ],
    /* Random notes for flowers   she plants herself */
    plantedNotes: ["Mahal na mahal kita, mahal!", "My one and only!", "You make distance feel so short", "You're  my everything", "I love you more than anything", "You make me feel so happy", "You make me feel so lucky"],
    /* Shown when every bud has bloomed */
    doneMessage: "Day by day, we grow together.",
  },

  /* ---- SCREEN 9: Things-I-Love Jar (52 is a nice number, any amount works) -- */
  jar: {
    things: [
      "how you look when you smile", "how kind you are to others", "the way you laugh", "how witty you are", "how gorgeous you are",
      "the way you say my name", "how your dimples show", "how your voice sounds, especially in the morning", "the height difference we have", "how your eyes sparkle when you're happy",
      "how you look when you just woke up", "how cute your hands are", "how you style your long hair and bangs", "the way you love me", "our inside jokes",
      "how long you've waited for this moment", "how you always put filters when we video call", "our late-night chats", "how you stay strong kahit mahirap",
      "how honest you are with me", "how really cute you are", "how you love cats as much as you love me", "how you cook", "how you care for me, kahit sa maliliit na bagay",
      "how you stayed with me through everything", "how you support me in my dreams", "how you make me feel special, even when I doubt myself",   "how you're proud of me even for small wins", "the way you look when you're sleepy/asleep",
      "how you always chinichika me", "how big your 🫢 are", "how you always let me look at your 🫢", "how you moan my name", "how you 🫢 yourself",
      "how you look when watching me 🫢", "that you always make me happy", "how you make me feel loved", "that you're such a good girl",
      "that you're my first girlfriend", "that you're such mommy material", "being your boyfriend", "how diverse your music taste is, just like mine", "how you always watch me play games even if you don't understand them",
      "how you tell me you're gonna \"diet\"", "how much you like eating, as much as I do", "how you call me \"daddy\"", "when you're 🫢 for me",
      "how your lips look", "how you dress and style yourself", "how generous you are", "how loyal you are to me", "how you accepted me despite my flaws",
      "how you always make me feel appreciated", "how you always make me feel special and important", "how you always make me feel like the luckiest guy in the world", "how you always remember the little things about me", "how you worry about me",
      "how you tease me when you're 🫢", "how you keep going kahit pagod", "how safe I feel with you", "how you make my bad days lighter", "how you make me laugh",
      "how you make me miss you in the best and worst way", "when we do nothing together", "when we say nothing together in video calls", "that you waited 566 days for this moment", "that you choose us every day",
      "the future we're building", "who you are and who you're becoming", "you on your best days", "you even more on your hardest days", "you, simply because you are you",
      "how you say good morning and good night to me every day", "how you get shy/kilig when I compliment you", "how you fall asleep while we're chatting", "how warm your hugs feel",
      "how you hold my hand", "how you sing when you think no one is listening", "how you get excited about little things", "how you laugh at my corny jokes", "how you call me \"mahal\" and \"bebi\"",
      "how you believe in me when I don't", "how you make even quiet moments feel full", "how you say \"I miss you\"", "how you fix things after we argue", "how you never let me feel alone", 
      "how you always find a way to make me smile", "how you're my favorite person to talk to", "how you rest your head on my shoulder", "how you tell me to take care of myself", "how you love your family", "that after 566 days, you're finally here",
      "how cute your cheeks are", "how you look just the way you are", "that I love you exactly as you are", "how hot and sexy your body is", "that i can trust you with my heart", 
      
      "how you always make me smile before bed", "when you telling me what you've dreamt about", "how you're the complete opposite of me, maingay and talkative", "how long we've been together", "when you tell me there's another handaan in your place",
      "your witty and random jokes", "sharing songs with you, even if you don't know them", "how soft you are, which is okay", "how much you love me", "when you keep sending me cute selfies of yourself",
      "when you send me a bunch of reels every day", "when you send me a funny cat GIFs and stickers", "when you tell me you're hungry", "your height and how it makes me feel like a giant",
      "how you're always by my side, even when we're apart", "when you compliment me and tell me I'm handsome", "how you always make time for me, even when you're busy", "how you know me so well, even better than I know myself",
      "the way you comfort me when I'm feeling down", "how you make me want to be a better man", "how you remind me to eat and rest", "how you cheer me on during my exams", "how you stay up with me when I'm busy with school",
      "how you see the best in me", "how you make waiting feel worth it", "how you forgive me when I mess up", "that you're my person, now and always", "that you're my best friend, my girl bestfriend, and girlfriend",
      "how you're my favorite part of every day", "how I still get butterflies when you compliment me", "the quiet things and efforts you do that nobody else sees", "how you listen like you actually care, and I never take that for granted",
      "how you're willing to learn from mistakes", "how you don't play with my feelings", "how you know how to apologize", "how you restored my faith in love", "how you try to be better for us", "how you're sincere with your words",
      "how you don't invalidate my emotions", "the way you give me reassurance", "how you respect my past", "how you're patient and don't rush love", "how you feel like a blessing to me", "how you understand my feelings, silence, and fears", 
      "that you're my comfort person", "how loving you feels right"

    ]
  },

  /* ---- SCREEN 10: The letter ------------------------------------------
     Each paragraph is typed out one after another.                      */
  letter: {
    greeting: "Dear Bebi,",
    paragraphs: [
      "hi heloo bebiiiii",
      "if youre reading this, that means nagkita na tayo at magkatabi na (or binabasa molang ulet). for so long, nagkita narin tayo, after 566 days, we've finally made it",
      "first of all, i wanna thank you. thank you for staying, for choosing me every single day kahit ang layo natin sa isa't isa. thank you for all the late night calls, for every “good morning” and “goodnight,” at para sa lahat ng times na pinili mong intindihin ako kahit mahirap. hindi joke ang 566 days na puro chat, calls at screen lang..",
      "ngl, mahirap ang sitwasyon natin, itong long-distance.. some couple even breakup in these.. may mga araw na sobrang miss na miss kita na parang ang bigat sa dibdib. may mga gabing gusto lang kitang yakapin pero hanggang screen lang tayo. and may mga araw na pagod tayo, may mga tampuhan at misunderstandings..",
      "pero kahit kailan, hindi ko naisip na sumuko. kasi bawat “goodnight” mo, bawat pag-aalala mo sakin, and bawat picture na sinesend mo, sapat na para para sakin na malamang worth it lahat ng paghihintay",
      "and ngayon na magkasama na tayo, ang dami kong gustong gawin kasama ka.. gusto kong hawakan ang kamay mo nang matagal.. gusto kitang yakapin nang mahigpit, yung yakap na bawi sa lahat ng 566 days.. pwes, gusto ko rin ikaw kantu-- houuyy WBHAHAHQHA horny aside, gusto kong kumain tayo ng ube kahit saan. gusto kitang tugtugan ng bass, kahit isang kanta lang.. at gusto ko lang talagang tingnan ka nang personal, hindi na through a screen.",
      "gusto ko ring mag-sorry.. sorry sa mga panahong nakulitan ka sa akin, sa mga late replies, sa mga araw na nasaktan kita kahit hindi ko sinasadya.. hindi ako perfect, alam mo yan. pero araw-araw, sinusubukan kong maging mas mabuting partner para sayo, kasi deserve mo yung pinakamagandang version ko.. ",
      "kaya eto ang mga pangako ko sayo.. pipiliin pa rin kita araw-araw, kahit magulo, kahit mahirap. makikinig ako, kahit sa mga pinakamaliit mong kwento. pag nag-away tayo, hindi ko hahayaang matulog tayong galit sa isa't isa. at kahit magkalayo man ulit tayo sa susunod, babalik at babalik ako sayo. bawat daan, sayo pa rin ang uwi ko...",
      "excited ako sa lahat ng susunod pa (ket kakameet-up lang natin) sa ikalawang anniversary natin, sa pangatlo, sa pang-sampu. sa first Christmas na magkasama tayo nang personal. sa mga lugar na pupuntahan natin, sa mga pagkaing titikman natin, sa mga kalokohang gagawin natin.. gusto kong tumanda kasama ka, bebi.",
      "isang taon na tayo. isang taon ng tawanan, iyakan, kilig, at walang katapusang paghihintay. at kung tatanungin mo ako kung uulitin ko ba lahat ng yun? syempre, oo. paulit-ulit. kasi ikaw ang dulo ng lahat ng paghihintay ko",
      "mahal na mahal kita, bebi. dati sa chat ko lang toh nasasabi, tapos sa call. pero ngayon, pwede ko nang sabihin habang nakatingin sa mga mata mo.. kaya pagkatapos mong basahin toh, tingnan mo ako, kasi sasabihin ko ulit..",
    ],
    signoff: "Forever yours,",
    signature: "Ariz ♥",
    finale: "Happy 1st anniversary!",
  },
};
