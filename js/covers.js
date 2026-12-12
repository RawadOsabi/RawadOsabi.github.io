/* Draws each project's cover art in its own colour. Shared by index.html and project.html. */
(() => {
  const P = PORTFOLIO;
  const DPR = Math.min(2, window.devicePixelRatio || 1);
  function rng(seed) {
    let h = 1779033703 ^ seed.length;
    for (let i = 0; i < seed.length; i++) { h = Math.imul(h ^ seed.charCodeAt(i), 3432918353); h = (h << 13) | (h >>> 19); }
    return () => { h = Math.imul(h ^ (h >>> 16), 2246822507); h = Math.imul(h ^ (h >>> 13), 3266489909); return ((h ^= h >>> 16) >>> 0) / 4294967296; };
  }
  /* ---------- Project covers (drawn per project type, each in the project's own colour) ---------- */
  const hexRGB = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
  const mixC = (rgb, to, k) => rgb.map((v) => Math.round(v + (to - v) * k)); // k toward white (255) or black (0)
  const css = (rgb, a = 1) => `rgba(${rgb[0]},${rgb[1]},${rgb[2]},${a})`;
  function drawCover(canvas, p) {
    const r = canvas.getBoundingClientRect();
    const W = r.width || 800, H = r.height || 500;
    canvas.width = W * DPR; canvas.height = H * DPR;
    const ctx = canvas.getContext("2d"); ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
    const R = rng(p.title), kind = p.cover || p.tags[0];
    const A = hexRGB(p.color || "#E3241B"), LT = mixC(A, 255, 0.45);
    ctx.fillStyle = "#0A0A0A"; ctx.fillRect(0, 0, W, H);
    const glow = ctx.createRadialGradient(W * 0.85, H * 0.05, 0, W * 0.85, H * 0.05, Math.max(W, H) * 0.95);
    glow.addColorStop(0, css(A, 0.34)); glow.addColorStop(1, css(A, 0.02));
    ctx.fillStyle = glow; ctx.fillRect(0, 0, W, H);
    const cream = (a) => `rgba(243,239,231,${a})`;

    if (kind === "ai") { // crowd counts as bars, then a forecast with its uncertainty band
      const n = 56, split = 40, pad = W * 0.06, base = H * 0.78, amp = H * 0.42;
      const val = (i) => 0.42 + 0.3 * Math.sin(i / 3.4) * (0.6 + 0.4 * Math.sin(i / 12)) + 0.05 * (R() - 0.5) + i * 0.004;
      const pts = Array.from({ length: n }, (_, i) => [pad + (W - 2 * pad) * (i / (n - 1)), base - val(i) * amp]);
      const bw = (W - 2 * pad) / n - 2;
      pts.forEach(([x, y], i) => { ctx.fillStyle = css(mixC(A, 0, 0.55 - 0.45 * (i / n)), i < split ? 0.9 : 0.4); ctx.fillRect(x - bw / 2, y + 10, bw, base + 10 - y); });
      ctx.beginPath();
      for (let i = split - 1; i < n; i++) ctx.lineTo(pts[i][0], pts[i][1] - (i - split + 2) * 2.4);
      for (let i = n - 1; i >= split - 1; i--) ctx.lineTo(pts[i][0], pts[i][1] + (i - split + 2) * 2.4);
      ctx.closePath(); ctx.fillStyle = css(LT, 0.2); ctx.fill();
      ctx.lineWidth = 3; ctx.strokeStyle = "#F3EFE7"; ctx.beginPath();
      pts.slice(0, split).forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y))); ctx.stroke();
      ctx.strokeStyle = css(LT); ctx.setLineDash([8, 6]); ctx.beginPath();
      pts.slice(split - 1).forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y))); ctx.stroke(); ctx.setLineDash([]);
      ctx.strokeStyle = cream(0.35); ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(pts[split - 1][0], H * 0.1); ctx.lineTo(pts[split - 1][0], H * 0.92); ctx.stroke();
      ctx.font = '600 13px "Inter Tight", sans-serif'; ctx.fillStyle = cream(0.75);
      ctx.fillText("Observed", pad, H * 0.12); ctx.fillText("Forecast", pts[split][0] + 8, H * 0.12);
    } else if (kind === "water") { // a city pipe network: sensors, a found leak, and one spoofed sensor
      const cols = 7, rows = 4, x0 = W * 0.1, y0 = H * 0.18, dx = (W * 0.72) / (cols - 1), dy = (H * 0.62) / (rows - 1);
      const node = (c, rr) => [x0 + c * dx + (rr % 2 ? dx * 0.18 : 0), y0 + rr * dy];
      ctx.lineCap = "round";
      for (let rr = 0; rr < rows; rr++) for (let c = 0; c < cols; c++) {
        const [x, y] = node(c, rr);
        if (c < cols - 1) { const [x2, y2] = node(c + 1, rr); ctx.strokeStyle = css(A, 0.45); ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x2, y2); ctx.stroke(); }
        if (rr < rows - 1 && (c + rr) % 2 === 0) { const [x2, y2] = node(c, rr + 1); ctx.strokeStyle = css(A, 0.3); ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x2, y2); ctx.stroke(); }
      }
      const leak = node(4, 1), fake = node(1, 2);
      for (let rr = 0; rr < rows; rr++) for (let c = 0; c < cols; c++) {
        const [x, y] = node(c, rr);
        ctx.fillStyle = "#0A0A0A"; ctx.beginPath(); ctx.arc(x, y, 9, 0, 6.28); ctx.fill();
        ctx.strokeStyle = css(LT); ctx.lineWidth = 2.5; ctx.beginPath(); ctx.arc(x, y, 9, 0, 6.28); ctx.stroke();
      }
      [52, 36, 22].forEach((rad, k) => { ctx.strokeStyle = css(LT, 0.18 + k * 0.22); ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(leak[0], leak[1], rad, 0, 6.28); ctx.stroke(); });
      ctx.fillStyle = css(LT); ctx.beginPath(); ctx.arc(leak[0], leak[1], 11, 0, 6.28); ctx.fill();
      ctx.strokeStyle = "#FF6A5E"; ctx.lineWidth = 2.5; ctx.setLineDash([5, 5]); ctx.beginPath(); ctx.arc(fake[0], fake[1], 22, 0, 6.28); ctx.stroke(); ctx.setLineDash([]);
      ctx.font = '600 13px "Inter Tight", sans-serif';
      ctx.fillStyle = cream(0.85); ctx.fillText("Likely leak  p = 0.87", leak[0] - 62, leak[1] - 62);
      ctx.fillStyle = "#FF6A5E"; ctx.fillText("Spoofed reading", fake[0] - 52, fake[1] + 44);
    } else if (kind === "booking") { // a month calendar with booked days, and time slots for the chosen day
      const pad = W * 0.07, calW = W * 0.52, top = H * 0.14, cell = Math.min(calW / 7, (H * 0.72) / 6) - 6;
      ctx.fillStyle = cream(0.06); ctx.beginPath(); ctx.roundRect(pad - 12, top - 12, cell * 7 + 6 * 6 + 24, cell * 6 + 6 * 5 + 24, 14); ctx.fill();
      for (let c = 0; c < 7; c++) { ctx.fillStyle = cream(0.3); ctx.fillRect(pad + c * (cell + 6) + cell * 0.25, top + cell * 0.4, cell * 0.5, 5); }
      for (let rr = 1; rr < 6; rr++) for (let c = 0; c < 7; c++) {
        const x = pad + c * (cell + 6), y = top + rr * (cell + 6), pick = rr === 3 && c === 3, booked = R() < 0.32;
        ctx.fillStyle = pick ? css(A) : booked ? css(A, 0.35) : cream(0.07);
        ctx.beginPath(); ctx.roundRect(x, y, cell, cell, 7); ctx.fill();
      }
      const sx = W * 0.66, sw = W * 0.27;
      ["09:00", "10:30", "12:00", "14:30", "16:00"].forEach((t, i) => {
        const y = top + i * (H * 0.12), on = i === 2;
        ctx.fillStyle = on ? css(A) : cream(0.07); ctx.beginPath(); ctx.roundRect(sx, y, sw, H * 0.09, H * 0.045); ctx.fill();
        ctx.fillStyle = on ? "#fff" : cream(0.6); ctx.font = `600 ${Math.max(12, H * 0.04)}px "Inter Tight", sans-serif`;
        ctx.fillText(t, sx + 18, y + H * 0.06);
      });
      ctx.fillStyle = "#F3EFE7"; ctx.beginPath(); ctx.roundRect(sx, top + 5 * H * 0.12 + 6, sw, H * 0.1, H * 0.05); ctx.fill();
      ctx.fillStyle = "#0A0A0A"; ctx.font = `700 ${Math.max(12, H * 0.04)}px "Inter Tight", sans-serif`;
      ctx.fillText("Book visit", sx + 18, top + 5 * H * 0.12 + 6 + H * 0.065);
    } else if (kind === "market") { // listings with prices, verified badges and a search bar
      const pad = W * 0.07;
      ctx.fillStyle = cream(0.08); ctx.beginPath(); ctx.roundRect(pad, H * 0.1, W - 2 * pad, H * 0.11, H * 0.055); ctx.fill();
      ctx.strokeStyle = cream(0.45); ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(pad + H * 0.055, H * 0.155, H * 0.022, 0, 6.28); ctx.stroke();
      ctx.fillStyle = cream(0.2); ctx.fillRect(pad + H * 0.1, H * 0.148, W * 0.3, 7);
      const cols = 3, gap = 14, cw = (W - 2 * pad - gap * (cols - 1)) / cols, ch = H * 0.6, top = H * 0.28;
      for (let c = 0; c < cols; c++) {
        const x = pad + c * (cw + gap);
        ctx.fillStyle = cream(0.06); ctx.beginPath(); ctx.roundRect(x, top, cw, ch, 12); ctx.fill();
        ctx.fillStyle = css(mixC(A, c === 1 ? 255 : 0, 0.15 + 0.12 * c)); ctx.beginPath(); ctx.roundRect(x + 10, top + 10, cw - 20, ch * 0.5, 8); ctx.fill();
        ctx.fillStyle = cream(0.3); ctx.fillRect(x + 12, top + ch * 0.62, cw * 0.6, 7);
        ctx.fillStyle = css(LT); ctx.font = `400 ${Math.max(14, ch * 0.11)}px Anton, Impact, sans-serif`;
        ctx.fillText(`${[450, 1200, 85][c]} SAR`, x + 12, top + ch * 0.86);
        const bx = x + cw - 26, by = top + ch * 0.82; // verified badge
        ctx.fillStyle = css(A); ctx.beginPath(); ctx.arc(bx, by, 11, 0, 6.28); ctx.fill();
        ctx.strokeStyle = "#fff"; ctx.lineWidth = 2.4; ctx.beginPath(); ctx.moveTo(bx - 5, by); ctx.lineTo(bx - 1, by + 4); ctx.lineTo(bx + 5, by - 4); ctx.stroke();
      }
    } else if (kind === "product") { // storefront tiles and a cart
      const cols = 4, gap = 14, tw = (W * 0.6 - gap * (cols - 1)) / cols, ox = W * 0.07, oy = H * 0.14;
      for (let rr = 0; rr < 2; rr++) for (let c = 0; c < cols; c++) {
        const x = ox + c * (tw + gap), y = oy + rr * (tw * 1.25 + gap);
        ctx.fillStyle = cream(0.06); ctx.beginPath(); ctx.roundRect(x, y, tw, tw * 1.25, 10); ctx.fill();
        ctx.fillStyle = css(mixC(A, R() < 0.5 ? 255 : 0, R() * 0.5)); ctx.beginPath(); ctx.arc(x + tw / 2, y + tw * 0.5, tw * 0.27, 0, 6.28); ctx.fill();
        ctx.fillStyle = cream(0.22); ctx.fillRect(x + tw * 0.15, y + tw * 0.98, tw * 0.7, 5);
      }
      const cx = W * 0.75, cw = W * 0.19;
      ctx.fillStyle = cream(0.08); ctx.beginPath(); ctx.roundRect(cx, H * 0.18, cw, H * 0.64, 12); ctx.fill();
      ctx.fillStyle = cream(0.25); for (let i = 0; i < 3; i++) ctx.fillRect(cx + 16, H * 0.27 + i * 20, cw * (0.7 - i * 0.12), 6);
      ctx.fillStyle = css(A); ctx.beginPath(); ctx.roundRect(cx + 16, H * 0.66, cw - 32, 26, 13); ctx.fill();
    } else { // web: browser wireframe
      const bx = W * 0.09, by = H * 0.13, bw = W * 0.82, bh = H * 0.74;
      ctx.fillStyle = cream(0.05); ctx.strokeStyle = cream(0.25);
      ctx.beginPath(); ctx.roundRect(bx, by, bw, bh, 12); ctx.fill(); ctx.stroke();
      [css(A), css(LT), "#F3EFE7"].forEach((c, i) => { ctx.fillStyle = c; ctx.beginPath(); ctx.arc(bx + 18 + i * 15, by + 16, 4.5, 0, 6.28); ctx.fill(); });
      ctx.fillStyle = css(A); ctx.fillRect(bx + 22, by + 46, bw - 44, bh * 0.34);
      ctx.fillStyle = "rgba(255,246,238,.92)"; ctx.font = `400 ${bh * 0.2}px Anton, Impact, sans-serif`; ctx.fillText(P.name.toUpperCase(), bx + 34, by + 46 + bh * 0.27, bw - 68);
      ctx.fillStyle = cream(0.08); for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.roundRect(bx + 22 + i * (bw - 44) / 3, by + bh * 0.6, (bw - 44) / 3 - 12, bh * 0.3, 8); ctx.fill(); }
    }
    const v = ctx.createLinearGradient(0, H * 0.6, 0, H);
    v.addColorStop(0, "rgba(10,10,10,0)"); v.addColorStop(1, "rgba(10,10,10,.5)");
    ctx.fillStyle = v; ctx.fillRect(0, 0, W, H);
  }

  window.drawCover = drawCover;
})();
