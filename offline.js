// Saves every recording on this device. On iPhone the home screen app has its own storage,
// separate from Safari, so saving is only offered inside the installed app there.
if ('serviceWorker' in navigator && 'caches' in window) {
  const box = document.getElementById('off'), AUDIO = 'audio-1';
  const files = [...new Set(SESSIONS.map(s => s.file)), ...['rain','ocean','stream','fire','brown','drone'].map(n => `amb-${n}.mp3`)].map(f => 'audio/' + f);
  const app = matchMedia('(display-mode: standalone)').matches || navigator.standalone === true, phone = /iPhone|iPad|iPod|Android/.test(navigator.userAgent) || navigator.maxTouchPoints > 1;
  const show = h => { box.innerHTML = h; box.hidden = !h; };
  const missing = async () => { const c = await caches.open(AUDIO), out = []; for (const f of files) if (!await c.match(f)) out.push(f); return out; };
  let busy = false;
  async function saveAll() {
    if (busy) return; busy = true;
    try {
      try { await navigator.storage?.persist?.(); } catch {}
      const c = await caches.open(AUDIO), todo = await missing(), n = files.length; let ok = n - todo.length;
      show(`<h3>Saving to this phone</h3><p>Keep Lowlight open. <span id="cnt"></span></p><progress max="${n}" value="${ok}" aria-label="Saved"></progress>`);
      const tick = () => { box.querySelector('progress').value = ok; document.getElementById('cnt').textContent = `${ok} of ${n} saved.`; }; tick();
      for (const f of todo) {
        const r = await fetch(f, { cache: 'no-store' }); if (!r.ok) throw Error(r.status);
        const b = await r.blob(), want = +r.headers.get('content-length'); if (!b.size || want && !r.headers.get('content-encoding') && b.size !== want) throw Error('incomplete');
        await c.put(f, new Response(b, { headers: { 'Content-Type': 'audio/mpeg', 'Content-Length': b.size } })); ok++; tick();
      }
      show('<h3>Ready for tonight</h3><p>Every session now works without internet. You can switch on airplane mode.</p>');
    } catch (e) {
      offer(e.name === 'QuotaExceededError' ? 'There is not enough free space on this phone. Free up about 200 MB and try again.' : 'The connection dropped. What was saved stays saved.', 'Continue saving');
    }
    busy = false;
  }
  function offer(text, label) { show(`<h3>Use Lowlight without internet</h3><p>${text}</p><button class="big">${label}</button>`); box.querySelector('button').onclick = saveAll; }
  (async () => {
    try { await navigator.serviceWorker.register('sw.js'); await navigator.serviceWorker.ready; } catch { return; }
    if (!app && phone) return show('<h3>Put Lowlight on your home screen</h3><p>In Safari, tap Share, then Add to Home Screen. Open it from its icon and save the sessions there.</p>');
    const m = await missing();
    if (m.length) offer(m.length < files.length ? `${files.length - m.length} of ${files.length} recordings are saved.` : 'Save all sessions and sounds on this device, about 95 MB. Wi-Fi is best.', m.length < files.length ? 'Continue saving' : 'Save everything');
  })();
}
