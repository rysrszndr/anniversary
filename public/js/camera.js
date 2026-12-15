/* ==========================================================================
   camera.js: SCREEN 2 (face check joke) and SCREEN 3 (match found).
   --------------------------------------------------------------------------
   The camera only opens after she taps "Allow camera and scan". It takes
   ONE photo, shows it on the match card, and (if uploadPhoto is true in
   content.js) sends it to /api/photo, which saves it privately on Netlify.
   You view saved photos at /api/photos?key=YOUR_ADMIN_KEY (see README).
   If the camera is blocked or missing, she can still continue.

   ✏️ Texts: content.js → face (title, subtitle, scanLines) and
      match (status, savedText, uploadPhoto). Other messages are below.
   ========================================================================== */
(function (A) {
  'use strict';
  const { C, $, fill, wait, reducedMotion, replay, burstAt } = A.util;

  const UPLOAD_URL = '/api/photo';

  /* ---------------- SCREEN 2: face check ---------------- */
  A.initFace = function ({ onDone }) {
    const video = $('#camVideo');
    const frame = $('#camFrame');
    const status = $('#camStatus');
    const btn = $('#camBtn');
    const skip = $('#camSkip');
    const scanLines = (C.face && C.face.scanLines && C.face.scanLines.length) ? C.face.scanLines : ['Scanning…'];
    let stream = null;    // the live camera feed
    let running = false;  // true while scanning

    // Small print under the button, so she knows about the photo BEFORE tapping
    $('#camFine').textContent = (C.match && C.match.uploadPhoto === false)
      ? 'Takes one photo. It stays on this screen only.'
      : fill('Takes one photo. It is saved privately and only {creator} can see it.');

    /** Switch the camera off. */
    function stop() {
      if (stream) stream.getTracks().forEach((t) => t.stop());
      stream = null;
      video.srcObject = null;
      frame.classList.remove('live', 'scanning');
    }

    /** Something went wrong: explain kindly and let her continue. */
    function fail(text) {
      stop();
      running = false;
      A.sfx.play('wrong');
      status.textContent = text;
      btn.textContent = 'Try again';
      btn.disabled = false;
      skip.textContent = 'Continue without the scan';
      skip.classList.add('emph');
    }

    /** Open the camera, run the joke "scan", take one photo. */
    async function scan() {
      if (running) return;
      if (!window.isSecureContext || !navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        fail('This browser cannot open the camera here. No worries, I would know you anywhere.');
        return;
      }
      running = true;
      btn.disabled = true;
      status.textContent = 'Opening camera…';
      try {
        stream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: 'user', width: { ideal: 1280 }, height: { ideal: 1280 } },
          audio: false,
        });
      } catch (err) {
        const denied = err && (err.name === 'NotAllowedError' || err.name === 'SecurityError');
        fail(denied
          ? 'Camera shy? That is okay. I would recognise you anywhere.'
          : 'The camera did not want to cooperate. You can still go in.');
        return;
      }
      try {
        video.srcObject = stream;
        await video.play();
        frame.classList.add('live', 'scanning');
        A.sfx.play('rise');
        for (const line of scanLines) {               // the funny scan messages
          status.textContent = fill(line);
          replay(status, 'fade-swap');
          await wait(reducedMotion() ? 500 : 850);
        }
        const shot = await capture();
        A.sfx.play('shutter');
        frame.classList.add('flash');
        await wait(350);
        frame.classList.remove('flash');
        stop();
        running = false;
        btn.disabled = false;
        status.textContent = '';
        const upload = (C.match && C.match.uploadPhoto === false) ? null : uploadPhoto(shot.blob);
        onDone({ photo: shot.url, upload });
      } catch (e) {
        fail('Something went wrong with the photo. You can still go in.');
      }
    }

    /** Grab a square, mirrored frame from the video as a JPEG. */
    async function capture() {
      const w = video.videoWidth || 640;
      const hgt = video.videoHeight || 640;
      const side = Math.min(w, hgt);
      const out = Math.min(side, 800);                  // max 800×800 px
      const canvas = document.createElement('canvas');
      canvas.width = canvas.height = out;
      const ctx = canvas.getContext('2d');
      ctx.translate(out, 0);
      ctx.scale(-1, 1);                                 // mirror, like the preview
      ctx.drawImage(video, (w - side) / 2, (hgt - side) / 2, side, side, 0, 0, out, out);
      const blob = await new Promise((r) => canvas.toBlob(r, 'image/jpeg', 0.86));
      return { blob, url: canvas.toDataURL('image/jpeg', 0.86) };
    }

    btn.addEventListener('click', scan);
    skip.addEventListener('click', () => { stop(); running = false; onDone({ photo: null, upload: null }); });

    return {
      /** Reset the screen each time it is shown (e.g. after "Retake"). */
      show() {
        stop();
        running = false;
        btn.disabled = false;
        btn.textContent = 'Allow camera and scan';
        skip.textContent = 'Skip the scan';
        skip.classList.remove('emph');
        status.textContent = '';
      },
      hide: stop,
    };
  };

  /** Send the photo to the private Netlify function. Resolves true/false. */
  async function uploadPhoto(blob) {
    if (!blob) return false;
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), 20000);
    try {
      const res = await fetch(UPLOAD_URL, { method: 'POST', headers: { 'Content-Type': 'image/jpeg' }, body: blob, signal: ctrl.signal });
      return res.ok;
    } catch (e) {
      return false; // offline, opened as a file, or no Netlify function
    } finally {
      clearTimeout(timer);
    }
  }

  /* ---------------- SCREEN 3: match found ---------------- */
  A.initMatch = function ({ onEnter, onRetake }) {
    let result = null;  // { photo, upload } from the face check
    const img = $('#matchImg');
    const note = $('#savedNote');
    const pct = $('#matchPct');
    const stamp = $('#matchStamp');

    $('#enterBtn').addEventListener('click', onEnter);
    $('#retakeBtn').addEventListener('click', onRetake);

    return {
      ready: () => result !== null,
      setResult(r) { result = r; },
      show() {
        const has = !!(result && result.photo);
        img.hidden = !has;
        if (has) img.src = result.photo;
        $('#matchPhoto').classList.toggle('empty', !has);
        $('#retakeBtn').textContent = has ? 'Retake photo' : 'Try the camera';

        // The "saved privately" line under the card
        note.className = 'saved-note';
        if (!has) {
          note.textContent = 'No photo taken. Identity confirmed by vibes alone.';
        } else if (!result.upload) {
          note.textContent = 'This photo stays on your screen only.';
        } else {
          note.textContent = 'Saving privately…';
          const r = result;
          r.upload.then((ok) => {
            if (r !== result) return; // a newer photo replaced this one
            note.textContent = ok
              ? '🔒 ' + fill((C.match && C.match.savedText) || 'Photo saved privately. Only {creator} can see it.')
              : 'Could not save the photo, but that is fine. You still look great.';
            note.classList.toggle('ok', ok);
          });
        }

        // Count the match percentage up, then thump the "100% MATCH" stamp on
        stamp.classList.remove('stamped');
        if (reducedMotion()) { pct.textContent = '100'; stamp.classList.add('stamped'); return; }
        let n = 0;
        pct.textContent = '0';
        const id = setInterval(() => {
          n = Math.min(100, n + Math.ceil((100 - n) / 6));
          pct.textContent = String(n);
          if (n % 3 === 0) A.sfx.play('type');
          if (n >= 100) {
            clearInterval(id);
            stamp.classList.add('stamped');
            A.sfx.play('thud');
            setTimeout(() => { A.sfx.play('sparkle'); burstAt(stamp, { count: 12 }); }, 250);
          }
        }, 45);
      },
    };
  };
})(window.Anniv = window.Anniv || {});
