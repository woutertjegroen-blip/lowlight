// iPhones ignore audio.volume, and scripts sleep once the screen locks. So volume, trimming,
// looping and the final fade are written into the MP3 frames before playback starts.
const MP3 = {
  frames(b) {
    let i = 0; const out = [];
    if (b[0] === 73 && b[1] === 68 && b[2] === 51) i = 10 + ((b[6] & 127) << 21 | (b[7] & 127) << 14 | (b[8] & 127) << 7 | b[9] & 127);
    const R1 = [0,32,40,48,56,64,80,96,112,128,160,192,224,256,320], R2 = [0,8,16,24,32,40,48,56,64,80,96,112,128,144,160];
    while (i < b.length - 4) {
      const ver = b[i+1] >> 3 & 3, br = b[i+2] >> 4, s = b[i+2] >> 2 & 3;
      if (b[i] !== 255 || (b[i+1] & 0xE6) !== 0xE2 || ver === 1 || s === 3 || !br || br === 15) { i++; continue; }
      const one = ver === 3, rate = [44100,48000,32000][s] / (one ? 1 : ver === 2 ? 2 : 4);
      const n = Math.floor((one ? 144 : 72) * (one ? R1 : R2)[br] * 1000 / rate) + (b[i+2] >> 1 & 1);
      if (i + n > b.length) break;
      const mono = b[i+3] >> 6 === 3;
      out.push({ at: i, n, one, mono, crc: !(b[i+1] & 1), dur: (one ? 1152 : 576) / rate });
      i += n;
    }
    // the first frame can be a Xing/Info header without sound
    if (out.length) { const f = out[0], o = f.at + 4 + (f.one ? (f.mono ? 17 : 32) : (f.mono ? 9 : 17)); const t = String.fromCharCode(...b.subarray(o, o + 4)); if (t === 'Info' || t === 'Xing') out.shift(); }
    return out;
  },
  // copy frames a..z; steps(i) is a loudness change in steps of 1.5 dB
  cut(b, fr, a, z, steps) {
    const from = fr[a].at, out = b.slice(from, fr[z-1].at + fr[z-1].n);
    for (let k = a; k < z; k++) {
      const d = Math.round(steps(k - a)); if (!d) continue;
      const f = fr[k], o = f.at - from, ch = f.mono ? 1 : 2, gr = f.one ? 2 : 1;
      let bit = (o + 4 + (f.crc ? 2 : 0)) * 8 + (f.one ? 9 + (f.mono ? 5 : 3) + 4 * ch : 8 + (f.mono ? 1 : 2));
      for (let g = 0; g < gr * ch; g++) {
        const p = bit + 21, y = p >> 3, r = p & 7, w = out[y] << 8 | out[y+1], sh = 8 - r;
        const v = Math.max(0, Math.min(255, (w >> sh & 255) + d)), nw = w & ~(255 << sh) | v << sh;
        out[y] = nw >> 8; out[y+1] = nw & 255; bit += f.one ? 59 : 63;
      }
      if (f.crc) this.crc(out, o, f);
    }
    return out;
  },
  crc(b, o, f) {
    let c = 0xFFFF; const n = f.one ? (f.mono ? 17 : 32) : (f.mono ? 9 : 17);
    const eat = v => { for (let i = 7; i >= 0; i--) { const x = (c >> 15 ^ v >> i) & 1; c = c << 1 & 0xFFFF; if (x) c ^= 0x8005; } };
    eat(b[o+2]); eat(b[o+3]); for (let i = 0; i < n; i++) eat(b[o+6+i]);
    b[o+4] = c >> 8; b[o+5] = c & 255;
  },
  fade(left, len) { return left >= len ? 0 : -40 * Math.pow(1 - left / len, 1.6); },
  // one recording, from start to stop seconds
  clip(b, start, stop, gain, out) {
    const fr = this.frames(b), d = fr[0].dur, a = Math.min(fr.length - 2, Math.floor((start || 0) / d)), z = stop ? Math.min(fr.length, Math.ceil(stop / d)) : fr.length;
    const n = z - a, cutIn = start ? 1.2 : 0, fo = stop ? out : 0;
    const p = this.cut(b, fr, a, z, i => gain + (cutIn ? this.fade(i * d, cutIn) : 0) + (fo ? this.fade((n - i) * d, fo) : 0));
    return { blob: new Blob([this.xing(b, fr, a, z), p], { type: 'audio/mpeg' }), dur: n * d };
  },
  // a silent header frame with the length and a seek table, so variable-bitrate files seek correctly
  xing(b, fr, a, z) {
    const f = fr[a], o = f.at, h = b.slice(o, o + 4); h[1] |= 1; h[2] = (f.one ? 9 : 8) << 4 | h[2] & 12;
    const x = new Uint8Array(this.size(h)), v = new DataView(x.buffer), p = 4 + (f.one ? (f.mono ? 17 : 32) : (f.mono ? 9 : 17)), n = z - a, all = fr[z-1].at + fr[z-1].n - o;
    x.set(h); x.set([88, 105, 110, 103], p); v.setUint32(p + 4, 7); v.setUint32(p + 8, n); v.setUint32(p + 12, all + x.length);
    for (let i = 0; i < 100; i++) x[p + 16 + i] = Math.min(255, Math.floor((fr[a + Math.floor(n * i / 100)].at - o + x.length) / (all + x.length) * 256));
    return x;
  },
  size(h) { const one = (h[1] >> 3 & 3) === 3, r = [44100,48000,32000][h[2] >> 2 & 3] / (one ? 1 : 2); return Math.floor((one ? 144 * 128000 : 72 * 64000) / r); },
  // a seamless loop repeated to an exact length, with the fade at the very end
  loop(b, sec, gain, fo) {
    const fr = this.frames(b), d = fr[0].dur, L = fr.length, N = Math.ceil(sec / d), F = Math.min(N, Math.ceil(fo / d)), body = N - F;
    const g = this.cut(b, fr, 0, L, () => gain), parts = [], at = k => fr[k].at - fr[0].at;
    for (let i = 0; i < Math.floor(body / L); i++) parts.push(g);
    let k = body % L; if (k) parts.push(g.subarray(0, at(k)));
    for (let done = 0; done < F;) { const m = Math.min(L - k, F - done), o = done; parts.push(this.cut(b, fr, k, k + m, i => gain + this.fade((F - o - i) * d, fo))); done += m; k = 0; }
    return { blob: new Blob(parts, { type: 'audio/mpeg' }), dur: N * d };
  }
};
