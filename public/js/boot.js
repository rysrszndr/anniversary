// Loads content.js (private) or falls back to content.example.js, then starts the app.
if (!window.CONTENT) {
  await new Promise((resolve) => {
    const s = document.createElement('script');
    s.src = 'content.example.js';
    s.onload = s.onerror = resolve;
    document.head.appendChild(s);
  });
}
await import('./app.js');
