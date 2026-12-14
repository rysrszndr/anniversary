import { C, $, fill, wait, reducedMotion } from './util.js';

const UPLOAD_URL = '/api/photo';
const SCAN_LINES = ['Scanning face…', 'Measuring cuteness…', 'Checking that smile…', 'Cross-checking with {creator}’s memory…'];

/* ---------------- Screen 2: face check ---------------- */
export function initFace({ onDone }) {
  const video = $('#camVideo');
  const frame = $('#camFrame');
  const status = $('#camStatus');
  const btn = $('#camBtn');
  const skip = $('#camSkip');
  let stream = null;
  let running = false;

  $('#camFine').textContent = C.match?.uploadPhoto === false
    ? 'Takes one photo. It stays on this screen only.'
    : fill('Takes one photo. It is saved privately and only {creator} can see it.');

  function stop() {
    stream?.getTracks().forEach((t) => t.stop());
    stream = null;
    video.srcObject = null;
    frame.classList.remove('live', 'scanning');
  }

  function fail(text) {
    stop();
    running = false;
    status.textContent = text;
    btn.textContent = 'Try again';
    btn.disabled = false;
    skip.textContent = 'Continue without the scan';
    skip.classList.add('emph');
  }

  async function scan() {
    if (running) return;
    if (!window.isSecureContext || !navigator.mediaDevices?.getUserMedia) {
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
      for (const line of SCAN_LINES) { status.textContent = fill(line); await wait(reducedMotion() ? 500 : 800); }
      const blobAndUrl = await capture();
      frame.classList.add('flash');
      setTimeout(() => frame.classList.remove('flash'), 400);
      stop();
      running = false;
      btn.disabled = false;
      status.textContent = '';
      const upload = C.match?.uploadPhoto === false ? null : uploadPhoto(blobAndUrl.blob);
      onDone({ photo: blobAndUrl.url, upload });
    } catch {
      fail('Something went wrong with the photo. You can still go in.');
    }
  }

  async function capture() {
    const w = video.videoWidth || 640;
    const hgt = video.videoHeight || 640;
    const side = Math.min(w, hgt);
    const out = Math.min(side, 800);
    const canvas = document.createElement('canvas');
    canvas.width = canvas.height = out;
    const ctx = canvas.getContext('2d');
    ctx.translate(out, 0);
    ctx.scale(-1, 1); // mirror, like the preview
    ctx.drawImage(video, (w - side) / 2, (hgt - side) / 2, side, side, 0, 0, out, out);
    const blob = await new Promise((r) => canvas.toBlob(r, 'image/jpeg', 0.86));
    return { blob, url: canvas.toDataURL('image/jpeg', 0.86) };
  }

  btn.addEventListener('click', scan);
  skip.addEventListener('click', () => { stop(); running = false; onDone({ photo: null, upload: null }); });

  return {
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
}

async function uploadPhoto(blob) {
  if (!blob) return false;
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), 20000);
  try {
    const res = await fetch(UPLOAD_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'image/jpeg' },
      body: blob,
      signal: ctrl.signal,
    });
    return res.ok;
  } catch {
    return false;
  } finally {
    clearTimeout(timer);
  }
}

/* ---------------- Screen 3: match found ---------------- */
export function initMatch({ onEnter, onRetake }) {
  let result = null;
  const img = $('#matchImg');
  const note = $('#savedNote');
  const pct = $('#matchPct');

  $('#enterBtn').addEventListener('click', onEnter);
  $('#retakeBtn').addEventListener('click', onRetake);

  return {
    ready: () => result !== null,
    setResult(r) { result = r; },
    show() {
      const has = !!result?.photo;
      img.hidden = !has;
      if (has) img.src = result.photo;
      $('#matchPhoto').classList.toggle('empty', !has);
      $('#retakeBtn').textContent = has ? 'Retake photo' : 'Try the camera';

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
            ? '🔒 ' + fill(C.match?.savedText || 'Photo saved privately. Only {creator} can see it.')
            : 'Could not save the photo, but that is fine. You still look great.';
          note.classList.toggle('ok', ok);
        });
      }

      // Count the match percentage up for drama
      if (reducedMotion()) { pct.textContent = '100'; return; }
      let n = 0;
      pct.textContent = '0';
      const id = setInterval(() => {
        n = Math.min(100, n + Math.ceil((100 - n) / 6));
        pct.textContent = String(n);
        if (n >= 100) clearInterval(id);
      }, 45);
    },
  };
}
