/* Renders the page from PORTFOLIO (js/data.js) and runs all motion and 3D. */
(() => {
  const P = PORTFOLIO;
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const finePointer = matchMedia("(pointer: fine)").matches;
  const DPR = Math.min(2, window.devicePixelRatio || 1);
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const lerp = (a, b, t) => a + (b - a) * t;

  /* ---------- Inferno colormap (black → purple → red → amber → cream) ---------- */
  const INFERNO = [[0, 0, 4], [66, 10, 104], [147, 38, 103], [221, 81, 58], [252, 165, 10], [252, 255, 164]];
  function inferno(t) {
    t = clamp(t, 0, 1) * (INFERNO.length - 1);
    const i = Math.min(INFERNO.length - 2, Math.floor(t)), f = t - i;
    return INFERNO[i].map((c, k) => Math.round(c + (INFERNO[i + 1][k] - c) * f));
  }
  const rgba = (c, a) => `rgba(${c[0]},${c[1]},${c[2]},${a})`;
  const lum = ([r, g, b]) => (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255;
  function rng(seed) {
    let h = 1779033703 ^ seed.length;
    for (let i = 0; i < seed.length; i++) { h = Math.imul(h ^ seed.charCodeAt(i), 3432918353); h = (h << 13) | (h >>> 19); }
    return () => { h = Math.imul(h ^ (h >>> 16), 2246822507); h = Math.imul(h ^ (h >>> 13), 3266489909); return ((h ^= h >>> 16) >>> 0) / 4294967296; };
  }

  /* ---------- Bindings ---------- */
  document.title = `${P.name} | ${P.role}`;
  $$("[data-bind]").forEach((el) => (el.textContent = P[el.dataset.bind] ?? ""));
  const hrefs = { cv: P.cv, cvArabic: P.cvArabic, github: P.github, linkedin: P.linkedin, mailto: P.email && `mailto:${P.email}`, tel: P.phone && `tel:${P.phone}`, whatsapp: P.phone && `https://wa.me/${P.phone.replace(/\D/g, "")}` };
  $$("[data-href]").forEach((a) => {
    const url = hrefs[a.dataset.href];
    if (!url) { (a.closest("li") || a).hidden = true; return; }
    a.href = url;
    if (/^https?:/.test(url)) { a.target = "_blank"; a.rel = "noopener"; }
  });
  $("#year").textContent = new Date().getFullYear();
  const initials = P.name.split(/\s+/).map((w) => w[0]).join("").slice(0, 2).toUpperCase();
  $("#initials").textContent = initials;
  const photo = $("#photo");
  photo.alt = `Portrait of ${P.name}`;
  const showPhoto = () => { if (photo.naturalWidth) photo.hidden = false; };
  photo.addEventListener("load", showPhoto);
  if (photo.complete) showPhoto();

  /* ---------- Preloader: counter 000 → 100, then the curtain lifts ---------- */
  const loader = $("#loader"), countEl = $("#count"), bar = $("#loader-bar");

  // "LOADING" appears one letter at a time as the counter climbs
  const wordEl = $("#loader-word"), WORD = "LOADING";
  wordEl.innerHTML = [...WORD].map((ch) => `<span>${ch}</span>`).join("");
  const letters = $$("#loader-word span");
  const showLetters = (e) => {
    const n = Math.min(WORD.length, Math.floor(e * (WORD.length + 0.6)));
    letters.forEach((l, i) => l.classList.toggle("on", i < n));
    if (n === WORD.length) wordEl.classList.add("full");
  };

  // The sky: red glows drifting over black, with glowing streaks falling through it
  const sky = (() => {
    const cv = $("#loader-sky"), ctx = cv.getContext("2d");
    let W = 0, H = 0, raf = 0, last = performance.now();
    const blobs = [
      { c: [227, 36, 27], x: 0.2, y: 0.1, r: 0.5, sx: 0.07, sy: 0.05, ph: 0 },
      { c: [158, 17, 9], x: 0.75, y: 0.45, r: 0.45, sx: 0.09, sy: 0.06, ph: 2 },
      { c: [120, 10, 6], x: 0.92, y: 0.8, r: 0.6, sx: 0.06, sy: 0.08, ph: 4 },
      { c: [60, 4, 2], x: 0.25, y: 0.95, r: 0.5, sx: 0.08, sy: 0.05, ph: 1 },
    ];
    const hues = [[227, 36, 27], [255, 80, 60], [255, 120, 90], [243, 239, 231]];
    let streaks = [];
    const spawn = (anyY) => ({
      x: Math.random() * W, y: anyY ? Math.random() * H : -Math.random() * H * 0.3,
      len: 30 + Math.random() * 120, w: 1 + Math.random() * 2.4, v: 180 + Math.random() * 420,
      c: hues[(Math.random() * hues.length) | 0], a: 0.35 + Math.random() * 0.55,
    });
    function size() {
      W = cv.clientWidth; H = cv.clientHeight;
      cv.width = W * DPR; cv.height = H * DPR; ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
      streaks = Array.from({ length: Math.round(W / 9) }, () => spawn(true));
    }
    function frame(now) {
      const dt = Math.min(0.05, (now - last) / 1000), t = now / 1000; last = now;
      ctx.globalCompositeOperation = "source-over";
      ctx.fillStyle = "#0A0A0A"; ctx.fillRect(0, 0, W, H);
      ctx.globalCompositeOperation = "lighter";
      for (const b of blobs) { // each colour wanders slowly, so the whole sky keeps shifting
        const x = (b.x + Math.sin(t * 0.6 + b.ph) * b.sx) * W, y = (b.y + Math.cos(t * 0.5 + b.ph) * b.sy) * H, r = b.r * Math.max(W, H);
        const g = ctx.createRadialGradient(x, y, 0, x, y, r);
        g.addColorStop(0, `rgba(${b.c},.5)`); g.addColorStop(1, `rgba(${b.c},0)`);
        ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
      }
      for (const s of streaks) { // glowing streaks: a soft glow and a bright core, brightest at the leading end
        s.y += s.v * dt; if (s.y - s.len > H) Object.assign(s, spawn(false));
        const g = ctx.createLinearGradient(0, s.y - s.len, 0, s.y);
        g.addColorStop(0, `rgba(${s.c},0)`); g.addColorStop(1, `rgba(${s.c},${s.a})`);
        ctx.fillStyle = g; ctx.fillRect(s.x - s.w * 1.8, s.y - s.len, s.w * 3.6, s.len);
        ctx.fillRect(s.x - s.w / 2, s.y - s.len, s.w, s.len);
      }
      raf = requestAnimationFrame(frame);
    }
    return {
      start() { size(); addEventListener("resize", size); raf = requestAnimationFrame(frame); },
      stop() { cancelAnimationFrame(raf); removeEventListener("resize", size); },
    };
  })();
  // The loading screen plays once per visit: coming back from a project page skips it.
  const seenLoader = (() => { try { return sessionStorage.getItem("loaderSeen") === "1"; } catch { return false; } })();
  if (!reduceMotion && !seenLoader) sky.start();

  function finishLoading() {
    try { sessionStorage.setItem("loaderSeen", "1"); } catch {}
    loader.classList.add("done");
    document.body.classList.remove("is-loading");
    document.body.classList.add("ready");
    window.scrollTo(0, 0); // a fresh visit always starts at the top, under the name
    hero.intro();
    setTimeout(() => { sky.stop(); loader.remove(); }, 1100);
  }
  if (seenLoader) {
    loader.remove(); document.body.classList.remove("is-loading"); document.body.classList.add("ready");
    setTimeout(() => {
      hero.intro();
      // Coming back from a project page ("Back to all projects") lands on that section once it is drawn.
      const target = location.hash && document.querySelector(location.hash);
      if (target) target.scrollIntoView();
    }, 0);
  }
  else if (reduceMotion) { countEl.textContent = "100"; showLetters(1); setTimeout(finishLoading, 50); }
  else {
    const t0 = performance.now(), minDur = 2400;
    let fontsReady = false;
    document.fonts.ready.then(() => (fontsReady = true));
    (function tick(now) {
      const t = clamp((now - t0) / minDur, 0, fontsReady ? 1 : 0.9);
      const e = 1 - Math.pow(1 - t, 3);
      countEl.textContent = String(Math.round(e * 100)).padStart(3, "0");
      bar.style.transform = `scaleX(${e})`;
      showLetters(t);
      if (t < 1) requestAnimationFrame(tick); else setTimeout(finishLoading, 700);
    })(t0);
  }

  /* ---------- Hero: the name rendered on a red field that ripples and melts ---------- */
  const hero = (() => {
    const cv = $("#melt"), ctx = cv.getContext("2d");
    const off = document.createElement("canvas"), octx = off.getContext("2d");
    let W = 0, H = 0, meltY = 0, mouse = { x: -1, y: -1, on: 0 }, hover = 0, introT = reduceMotion ? 1 : 0, introStart = 0;
    const drips = Array.from({ length: 9 }, (_, i) => ({ x: (i + 0.5) / 9 + (Math.random() - 0.5) * 0.06, len: 0.3 + Math.random() * 0.7, sp: 0.3 + Math.random() * 0.6, w: 0.025 + Math.random() * 0.035 }));

    function layout() {
      const r = cv.getBoundingClientRect();
      W = r.width; H = r.height;
      cv.width = off.width = W * DPR; cv.height = off.height = H * DPR;
      ctx.setTransform(DPR, 0, 0, DPR, 0, 0); octx.setTransform(DPR, 0, 0, DPR, 0, 0);
      meltY = H * 0.86;
      // red field
      const g = octx.createLinearGradient(0, 0, 0, H);
      g.addColorStop(0, "#F0372B"); g.addColorStop(0.55, "#E3241B"); g.addColorStop(1, "#8E0E07");
      octx.fillStyle = g; octx.fillRect(0, 0, W, H);
      // the name, fitted to the width (two lines on narrow screens)
      const name = P.name.toUpperCase();
      const lines = W < 760 ? name.split(/\s+/) : [name];
      let size = 200;
      octx.font = `400 ${size}px Anton, Impact, sans-serif`;
      const widest = Math.max(...lines.map((l) => octx.measureText(l).width));
      size = size * (W * 0.94) / widest;
      size = Math.min(size, (H * 0.78) / (lines.length * 0.98));
      octx.font = `400 ${size}px Anton, Impact, sans-serif`;
      octx.textAlign = "center"; octx.textBaseline = "alphabetic";
      const lh = size * 0.98, total = lh * lines.length;
      const top = (H * 0.84 - total) / 2 + size * 0.86 + H * 0.06;
      const tg = octx.createLinearGradient(0, top - size, 0, top + total);
      tg.addColorStop(0, "#FFF6EE"); tg.addColorStop(0.7, "#FFD9CF"); tg.addColorStop(1, "#FF9C8A");
      octx.fillStyle = tg;
      lines.forEach((l, i) => octx.fillText(l, W / 2, top + i * lh));
    }

    function frame(time) {
      const t = time / 1000;
      if (introT < 1 && introStart) introT = clamp((time - introStart) / 1400, 0, 1);
      const ie = 1 - Math.pow(1 - introT, 4);
      hover = lerp(hover, mouse.on, 0.06);
      ctx.fillStyle = "#E3241B"; ctx.fillRect(0, 0, W, H);
      // draw the field in thin strips, each pushed sideways by a wave that is strongest near the cursor
      const strip = 2, rise = (1 - ie) * H * 0.35;
      for (let y = 0; y < H; y += strip) {
        const near = mouse.y >= 0 ? Math.exp(-((y - mouse.y) ** 2) / (2 * 70 * 70)) : 0;
        const amp = (reduceMotion ? 0 : 1.6) + 46 * near * hover + 30 * (1 - ie);
        const dx = Math.sin(y * 0.045 + t * 2.4) * amp + Math.sin(y * 0.013 - t * 1.1) * amp * 0.4;
        ctx.drawImage(off, 0, y * DPR, W * DPR, strip * DPR, dx, y + rise, W, strip);
      }
      // melting edge: a wavy black shape with slow drips eats the bottom of the red field
      ctx.fillStyle = "#0A0A0A";
      ctx.beginPath(); ctx.moveTo(0, H);
      for (let x = 0; x <= W; x += 6) {
        const u = x / W;
        let y = meltY + Math.sin(u * 9 + t * 0.8) * 10 + Math.sin(u * 23 - t * 1.3) * 5;
        for (const d of drips) {
          const k = Math.exp(-((u - d.x) ** 2) / (2 * d.w * d.w));
          y += k * H * 0.09 * d.len * (0.6 + 0.4 * Math.sin(t * d.sp + d.x * 10));
        }
        ctx.lineTo(x, Math.min(H, y - (1 - ie) * H));
      }
      ctx.lineTo(W, H); ctx.closePath(); ctx.fill();
      // soft shadow above the melt line
      const sh = ctx.createLinearGradient(0, meltY - 60, 0, meltY + 30);
      sh.addColorStop(0, "rgba(10,10,10,0)"); sh.addColorStop(1, "rgba(10,10,10,.35)");
      ctx.fillStyle = sh; ctx.fillRect(0, meltY - 60, W, 90);
    }

    let running = false, raf;
    const loop = (t) => { frame(t); if (running) raf = requestAnimationFrame(loop); };
    new IntersectionObserver(([en]) => {
      if (en.isIntersecting) { if (!running) { running = true; raf = requestAnimationFrame(loop); } }
      else { running = false; cancelAnimationFrame(raf); }
    }).observe(cv);
    document.fonts.ready.then(() => { layout(); frame(performance.now()); });
    layout();
    addEventListener("resize", () => { layout(); frame(performance.now()); });
    cv.addEventListener("pointermove", (e) => { const r = cv.getBoundingClientRect(); mouse = { x: e.clientX - r.left, y: e.clientY - r.top, on: 1 }; });
    cv.addEventListener("pointerleave", () => (mouse.on = 0));
    return { intro() { introStart = performance.now(); if (reduceMotion) introT = 1; } };
  })();

  /* ---------- Nav ---------- */
  const navEl = $(".nav");
  addEventListener("scroll", () => navEl.classList.toggle("scrolled", scrollY > innerHeight * 0.6), { passive: true });
  const menuBtn = $(".menu-btn"), menu = $("#mobile-menu");
  const setMenu = (open) => { menuBtn.setAttribute("aria-expanded", open); menuBtn.textContent = open ? "Close" : "Menu"; menu.hidden = !open; };
  menuBtn.addEventListener("click", () => setMenu(menu.hidden));
  menu.addEventListener("click", (e) => { if (e.target.closest("a")) setMenu(false); });

  const drawCover = window.drawCover; // from js/covers.js

  /* ---------- Projects ---------- */
  const labels = Object.fromEntries(P.filters);
  $("#projects").innerHTML = P.projects.map((p, i) => `
    <li data-tags="${p.tags.join(" ")}" style="--pc:${p.color || "#E3241B"}"${i === 0 ? ' class="featured"' : ""}>
      <a class="project" href="project.html?p=${encodeURIComponent(p.slug)}" data-i="${i}">
        <div class="p-frame">${p.image ? `<img class="p-cover p-img" src="${esc(p.image)}" alt="Screenshot of ${esc(p.title)}" loading="lazy">` : `<canvas class="p-cover" data-i="${i}" aria-hidden="true"></canvas>`}<span class="p-view" aria-hidden="true">Open</span></div>
        <div class="p-info">
          <h3 class="p-title">${esc(p.title)}</h3><span class="p-year">${esc(p.year)}</span>
          <p class="p-sum">${esc(p.summary)}</p>
          <span class="p-tags">${[labels[p.tags[0]], ...p.stack].filter(Boolean).map((s) => `<span>${esc(s)}</span>`).join("")}</span>
        </div>
      </a>
    </li>`).join("");
  const paintCovers = () => $$("canvas.p-cover").forEach((c) => drawCover(c, P.projects[c.dataset.i]));
  document.fonts.ready.then(paintCovers);
  addEventListener("resize", paintCovers);

  const filtersEl = $("#filters");
  filtersEl.innerHTML = P.filters.map(([k, label], i) => `<button type="button" data-f="${k}" aria-pressed="${i === 0}">${esc(label)}</button>`).join("");
  filtersEl.addEventListener("click", (e) => {
    const b = e.target.closest("button"); if (!b) return;
    $$("button", filtersEl).forEach((x) => x.setAttribute("aria-pressed", x === b));
    $$("#projects > li").forEach((li) => (li.hidden = b.dataset.f !== "all" && !li.dataset.tags.split(" ").includes(b.dataset.f)));
    paintCovers();
  });

  // 3D: cards lie back as they enter, straighten as you scroll, bend with scroll speed, and tilt toward the cursor
  const cards = $$(".project");
  const tilt = new Map(cards.map((c) => [c, { x: 0, y: 0, tx: 0, ty: 0 }]));
  if (finePointer) cards.forEach((c) => {
    c.addEventListener("pointermove", (e) => { const r = c.getBoundingClientRect(); const s = tilt.get(c); s.tx = (e.clientX - r.left) / r.width - 0.5; s.ty = (e.clientY - r.top) / r.height - 0.5; });
    c.addEventListener("pointerleave", () => { const s = tilt.get(c); s.tx = 0; s.ty = 0; });
  });
  let lastY = scrollY, vel = 0;
  function cardsFrame() {
    const vh = innerHeight;
    vel = lerp(vel, scrollY - lastY, 0.15); lastY = scrollY;
    const bend = clamp(vel * 0.12, -7, 7);
    for (const c of cards) {
      if (c.parentElement.hidden) continue;
      const r = c.getBoundingClientRect();
      if (r.bottom < -100 || r.top > vh + 100) continue;
      const p = clamp((vh - r.top) / (vh * 0.75), 0, 1);
      const enter = 1 - (1 - p) ** 3;
      const s = tilt.get(c); s.x = lerp(s.x, s.tx, 0.1); s.y = lerp(s.y, s.ty, 0.1);
      const rx = (1 - enter) * 32 + bend - s.y * 8, ry = s.x * 10;
      c.style.transform = `translateY(${(1 - enter) * 80}px) rotateX(${rx.toFixed(2)}deg) rotateY(${ry.toFixed(2)}deg) scale(${(0.9 + 0.1 * enter).toFixed(3)})`;
      c.style.opacity = (0.3 + 0.7 * enter).toFixed(3);
    }
  }
  if (!reduceMotion) { cards.forEach((c) => c.classList.add("live")); (function loop() { cardsFrame(); requestAnimationFrame(loop); })(); }

  /* ---------- Tool band ---------- */
  const strip = P.stack.map((t) => `<li>${esc(t)}</li>`).join("");
  $("#marquee").innerHTML = strip + strip.replace(/<li>/g, '<li aria-hidden="true">');

  /* ---------- About: statement words light up as you scroll ---------- */
  const statementText = P.about[0];
  const statement = $("#statement");
  statement.innerHTML = statementText.split(" ").map((w) => `<span class="w">${esc(w)}</span>`).join(" ");
  const words = $$(".w", statement);
  function statementFrame() {
    const r = statement.getBoundingClientRect(), vh = innerHeight;
    const p = clamp((vh * 0.85 - r.top) / (r.height + vh * 0.35), 0, 1);
    const n = Math.round(p * words.length);
    words.forEach((w, i) => w.classList.toggle("on", i < n));
  }
  if (reduceMotion) words.forEach((w) => w.classList.add("on"));
  else addEventListener("scroll", statementFrame, { passive: true });
  $("#about-text").innerHTML = P.about.slice(1).map((p) => `<p>${esc(p)}</p>`).join("");

  const toolCount = P.skills.reduce((n, s) => n + s.items.length, 0);
  $("#numbers").innerHTML = [[P.projects.length, "Projects"], [toolCount, "Tools & skills"], [P.skills.length, "Focus areas"]]
    .map(([n, l]) => `<div><dt>${l}</dt><dd data-to="${n}">${reduceMotion ? n : 0}</dd></div>`).join("");

  /* ---------- Skills ---------- */
  const LEVELS = ["", "Learning", "Comfortable", "Solid", "Strong", "Use daily"];
  $("#skills-grid").innerHTML = P.skills.map((g) => `
    <div class="sg"><h3>${esc(g.area)}</h3><ul>${g.items.map(([n, l]) => {
      const c = inferno(0.3 + 0.14 * l);
      return `<li><span class="chip" tabindex="0" style="--c:rgb(${c});--on:${lum(c) > 0.5 ? "#141210" : "#FFFFFF"};--w:${l * 20}%">${esc(n)}
        <span class="lvl">${LEVELS[l]}</span><span class="meter" aria-hidden="true"><i></i></span></span></li>`;
    }).join("")}</ul></div>`).join("");

  /* ---------- Certificates (hidden, with its menu links, until data.js lists one) ---------- */
  const certs = P.certificates || [];
  $("#certificates").hidden = !certs.length;
  $$('[data-needs="certificates"]').forEach((li) => (li.hidden = !certs.length));
  const certLimit = P.certificatesShown || certs.length;
  $("#cert-grid").innerHTML = certs.map((c, k) => {
    const pic = c.image ? `<img src="${esc(c.image)}" alt="${esc(c.title)} certificate" loading="lazy">` : `<span class="cert-mark" aria-hidden="true">${esc((c.issuer || c.title).slice(0, 1))}</span>`;
    const open = c.link || c.image;
    return `<li class="cert"${k >= certLimit ? " hidden" : ""}>
      ${open ? `<a class="cert-pic" href="${esc(open)}" target="_blank" rel="noopener" aria-label="Open the ${esc(c.title)} certificate">${pic}</a>` : `<div class="cert-pic">${pic}</div>`}
      <div class="cert-info">
        <h3>${esc(c.title)}</h3>
        <p>${[c.issuer, c.date].filter(Boolean).map(esc).join(", ")}</p>
        ${c.link ? `<a class="cert-link" href="${esc(c.link)}" target="_blank" rel="noopener">Verify certificate</a>` : ""}
      </div></li>`;
  }).join("");
  $("#cert-count").textContent = `${certs.length} verified certificates from universities and companies on Coursera, including the University of Michigan and IBM.`;
  const moreBtn = $("#cert-more");
  moreBtn.hidden = certs.length <= certLimit;
  moreBtn.textContent = `Show all ${certs.length} certificates`;
  moreBtn.addEventListener("click", () => {
    const open = moreBtn.getAttribute("aria-expanded") === "true";
    $$("#cert-grid .cert").forEach((li, k) => (li.hidden = open && k >= certLimit));
    moreBtn.setAttribute("aria-expanded", String(!open));
    moreBtn.textContent = open ? `Show all ${certs.length} certificates` : "Show fewer";
    if (open) $("#certificates").scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth" });
  });

  /* ---------- 3D network globe (drag to spin) ---------- */
  (() => {
    const cv = $("#globe"), ctx = cv.getContext("2d");
    const N = 240, pts = [];
    for (let i = 0; i < N; i++) { // Fibonacci sphere
      const y = 1 - (i / (N - 1)) * 2, rad = Math.sqrt(1 - y * y), th = i * 2.399963;
      pts.push([Math.cos(th) * rad, y, Math.sin(th) * rad]);
    }
    const edges = [];
    pts.forEach((a, i) => {
      pts.map((b, j) => [j, (a[0] - b[0]) ** 2 + (a[1] - b[1]) ** 2 + (a[2] - b[2]) ** 2])
        .filter(([j]) => j > i).sort((x, y) => x[1] - y[1]).slice(0, 3).forEach(([j]) => edges.push([i, j]));
    });
    const pulses = [];
    let W, H, rotY = 0, rotX = -0.35, velY = 0.004, drag = null, mouse = null;
    function size() { const r = cv.getBoundingClientRect(); W = r.width; H = r.height; cv.width = W * DPR; cv.height = H * DPR; ctx.setTransform(DPR, 0, 0, DPR, 0, 0); }
    function project([x, y, z]) {
      const cy = Math.cos(rotY), sy = Math.sin(rotY), cx = Math.cos(rotX), sx = Math.sin(rotX);
      let X = x * cy - z * sy, Z = x * sy + z * cy;
      let Y = y * cx - Z * sx; Z = y * sx + Z * cx;
      const R = Math.min(W, H) * 0.4, f = 2.6, s = f / (f + Z);
      return [W / 2 + X * R * s, H / 2 + Y * R * s, Z, s];
    }
    function frame() {
      if (!drag) { rotY += velY; velY = lerp(velY, 0.004, 0.02); }
      ctx.clearRect(0, 0, W, H);
      const P2 = pts.map(project);
      for (const [a, b] of edges) {
        const A = P2[a], B = P2[b], d = (A[2] + B[2]) / 2; // depth -1 (front) .. 1 (back)
        ctx.strokeStyle = rgba(inferno(0.55 - d * 0.3), 0.08 + (1 - d) * 0.22);
        ctx.lineWidth = 0.6 + (1 - d) * 0.5;
        ctx.beginPath(); ctx.moveTo(A[0], A[1]); ctx.lineTo(B[0], B[1]); ctx.stroke();
      }
      if (!reduceMotion && Math.random() < 0.12) pulses.push({ e: edges[Math.floor(Math.random() * edges.length)], t: 0 });
      for (let i = pulses.length - 1; i >= 0; i--) {
        const p = pulses[i]; p.t += 0.03; if (p.t >= 1) { pulses.splice(i, 1); continue; }
        const A = P2[p.e[0]], B = P2[p.e[1]], x = lerp(A[0], B[0], p.t), y = lerp(A[1], B[1], p.t);
        const g = ctx.createRadialGradient(x, y, 0, x, y, 9); g.addColorStop(0, "rgba(252,165,10,.95)"); g.addColorStop(1, "rgba(252,165,10,0)");
        ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, 9, 0, 6.28); ctx.fill();
      }
      P2.forEach(([x, y, z, s]) => {
        const near = mouse ? Math.exp(-((x - mouse[0]) ** 2 + (y - mouse[1]) ** 2) / 1800) : 0;
        const c = near > 0.3 ? [252, 165, 10] : inferno(0.62 - z * 0.25);
        ctx.fillStyle = rgba(c, 0.35 + (1 - z) * 0.35 + near * 0.3);
        ctx.beginPath(); ctx.arc(x, y, (1.4 + (1 - z) * 1.6 + near * 3) * s, 0, 6.28); ctx.fill();
      });
    }
    let running = false;
    const loop = () => { frame(); if (running) requestAnimationFrame(loop); };
    new IntersectionObserver(([en]) => { const was = running; running = en.isIntersecting && !reduceMotion; if (running && !was) requestAnimationFrame(loop); }).observe(cv);
    size(); frame(); addEventListener("resize", () => { size(); frame(); });
    cv.addEventListener("pointerdown", (e) => { drag = { x: e.clientX, y: e.clientY }; cv.setPointerCapture(e.pointerId); });
    cv.addEventListener("pointermove", (e) => {
      const r = cv.getBoundingClientRect(); mouse = [e.clientX - r.left, e.clientY - r.top];
      if (!drag) return;
      const dx = e.clientX - drag.x, dy = e.clientY - drag.y;
      rotY += dx * 0.008; rotX = clamp(rotX + dy * 0.006, -1.2, 1.2); velY = dx * 0.002;
      drag = { x: e.clientX, y: e.clientY };
      if (reduceMotion) frame();
    });
    const end = () => (drag = null);
    cv.addEventListener("pointerup", end); cv.addEventListener("pointercancel", end);
    cv.addEventListener("pointerleave", () => (mouse = null));
  })();

  /* ---------- Footer: giant name, letters flip up in 3D ---------- */
  const fw = $(".footer-word");
  fw.innerHTML = [...P.name.toUpperCase()].map((ch, i) => `<span style="transition-delay:${i * 45}ms">${ch === " " ? "&nbsp;" : esc(ch)}</span>`).join("");

  /* ---------- Ask: TF-IDF retrieval over this page ---------- */
  const docs = [
    ...P.about.map((t) => ({ text: t, src: "About" })),
    ...P.facts.map((t) => ({ text: t, src: "About" })),
    { text: `I study ${P.degree} at ${P.university} in ${P.location}. ${P.year}.`, src: "About" },
    { text: `${P.available} Reach me at ${P.email}${P.phone ? ` or call / WhatsApp ${P.phone}` : ""}.`, src: "Contact" },
    ...P.skills.map((s) => ({ text: `In ${s.area.toLowerCase()} I use ${s.items.map(([n, l]) => `${n} (${LEVELS[l].toLowerCase()})`).join(", ")}.`, src: "Skills" })),
    // each project becomes several short passages, so a long project doesn't dilute its own match score
    ...P.projects.flatMap((p) => {
      const extra = `${p.title} ${p.tags.map((t) => labels[t]).join(" ")} project work built`;
      return [`${p.title}: ${p.summary} Built with ${p.stack.join(", ")}.`, p.problem, p.approach, p.result]
        .filter(Boolean).map((text) => ({ text, extra, src: `Work: ${p.title}` }));
    }),
    ...certs.map((c) => ({ text: `I earned the ${c.title} certificate${c.issuer ? ` from ${c.issuer}` : ""}${c.date ? ` in ${c.date}` : ""}.`, extra: "certificate certification course qualified", src: "Certificates" })),
  ];
  const STOP = new Set("a an the and or of to in on for with is are was were i me my you your it its at by as be have has do does did what which who how about this that from can any some built build project work tell".split(" "));
  const SYN = { leak: "water", leaks: "water", pipe: "water", theft: "water", shop: "marketplace", sell: "marketplace", tool: "use", ml: "machine learning", job: "internship role", hire: "internship role open", contact: "email reach phone", email: "reach", phone: "call whatsapp reach", number: "phone call whatsapp", call: "phone", whatsapp: "phone" };
  const tokenize = (s) => s.toLowerCase().replace(/[^a-z0-9+#\s-]/g, " ").split(/\s+/)
    .flatMap((w) => [w, ...(SYN[w] ? SYN[w].split(" ") : [])])
    .map((w) => w.replace(/(ing|es|s)$/, "")).filter((w) => w.length > 1 && !STOP.has(w));
  const docTokens = docs.map((d) => tokenize(`${d.text} ${d.extra || ""} ${d.src}`));
  const df = {};
  docTokens.forEach((ts) => new Set(ts).forEach((t) => (df[t] = (df[t] || 0) + 1)));
  const idf = (t) => Math.log((docs.length + 1) / ((df[t] || 0) + 1)) + 1;
  const vec = (ts) => { const v = {}; ts.forEach((t) => (v[t] = (v[t] || 0) + 1)); for (const k in v) v[k] *= idf(k); return v; };
  const norm = (v) => Math.sqrt(Object.values(v).reduce((a, b) => a + b * b, 0)) || 1;
  const docVecs = docTokens.map(vec);
  const cosine = (a, b) => { let s = 0; for (const k in a) if (b[k]) s += a[k] * b[k]; return s / (norm(a) * norm(b)); };
  const answerEl = $("#answer");
  function ask(q) {
    const qv = vec(tokenize(q));
    if (!Object.keys(qv).length) { answerEl.innerHTML = `<p class="a-text">Type a few words, for example "forecasting" or "how to contact you".</p>`; return; }
    const wantsWork = /\b(project|projects|built|build|made|work)\b/i.test(q); // "project" questions should get a project back
    let ranked = docs.map((d, i) => ({ d, s: cosine(qv, docVecs[i]) })).sort((a, b) => b.s - a.s);
    if (wantsWork) { const w = ranked.filter((r) => r.d.src.startsWith("Work") && r.s > 0); if (w.length) ranked = w; } // project questions only get projects back
    if (ranked[0].s < 0.05) { answerEl.innerHTML = `<p class="a-text">Nothing on this page matches that closely. Try asking about projects, skills, experience, or how to reach me.</p>`; return; }
    answerEl.innerHTML = `<p class="a-text">${esc(ranked[0].d.text)}</p>
      <p class="a-src">Best match: ${ranked[0].d.src}, similarity ${ranked[0].s.toFixed(2)}</p>
      <div class="a-rank">${ranked.slice(0, 3).map((r) => `<div class="a-row"><span>${r.s.toFixed(2)}</span><span class="a-bar" style="width:${Math.max(4, r.s * 100)}%"></span></div>`).join("")}</div>`;
  }
  $("#ask-form").addEventListener("submit", (e) => { e.preventDefault(); ask($("#ask-input").value); });
  const sugg = ["What AI projects have you built?", "Are you open to internships?", "Which tools do you use?", "How can I contact you?"];
  $("#suggestions").innerHTML = sugg.map((s) => `<button type="button">${esc(s)}</button>`).join("");
  $("#suggestions").addEventListener("click", (e) => { const b = e.target.closest("button"); if (!b) return; $("#ask-input").value = b.textContent; ask(b.textContent); });

  /* ---------- Page tone, count-ups, footer flip, active nav ---------- */
  const lightSections = $$("[data-tone='light']");
  const toneIO = new IntersectionObserver(() => {
    const mid = innerHeight / 2;
    const light = lightSections.some((s) => { const r = s.getBoundingClientRect(); return r.top < mid && r.bottom > mid; });
    document.body.classList.toggle("tone-light", light);
  }, { threshold: [0, 0.25, 0.5, 0.75, 1] });
  lightSections.forEach((s) => toneIO.observe(s));
  addEventListener("scroll", () => {
    const mid = innerHeight / 2;
    document.body.classList.toggle("tone-light", lightSections.some((s) => { const r = s.getBoundingClientRect(); return r.top < mid && r.bottom > mid; }));
  }, { passive: true });

  const onceIO = new IntersectionObserver((ents) => ents.forEach((en) => {
    if (!en.isIntersecting) return;
    const el = en.target; onceIO.unobserve(el);
    if (el.classList.contains("footer-word")) { el.classList.add("in"); return; }
    const to = +el.dataset.to, t0 = performance.now();
    (function step(now) { const t = clamp((now - t0) / 1400, 0, 1); el.textContent = Math.round(to * (1 - (1 - t) ** 3)); if (t < 1) requestAnimationFrame(step); })(t0);
  }), { threshold: 0.4 });
  if (reduceMotion) fw.classList.add("in"); else { onceIO.observe(fw); $$("[data-to]").forEach((el) => onceIO.observe(el)); }

  const navLinks = $$(".nav-links a");
  const nio = new IntersectionObserver((ents) => ents.forEach((en) => {
    if (en.isIntersecting) navLinks.forEach((a) => a.setAttribute("aria-current", a.getAttribute("href") === `#${en.target.id}`));
  }), { rootMargin: "-45% 0px -50% 0px" });
  $$("main section[id]").forEach((s) => nio.observe(s));

  /* ---------- Magnetic buttons ---------- */
  if (finePointer && !reduceMotion) $$(".contact-links a, .nav-cta, .filters button").forEach((el) => {
    el.classList.add("magnetic");
    el.addEventListener("pointermove", (e) => { const r = el.getBoundingClientRect(); el.style.transform = `translate(${(e.clientX - r.left - r.width / 2) * 0.25}px, ${(e.clientY - r.top - r.height / 2) * 0.35}px)`; });
    el.addEventListener("pointerleave", () => (el.style.transform = ""));
  });
})();
