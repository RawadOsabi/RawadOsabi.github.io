/* Builds project.html from PORTFOLIO (js/data.js): the project named in ?p=<slug>. */
(() => {
  const P = PORTFOLIO;
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;

  const slug = new URLSearchParams(location.search).get("p");
  const i = P.projects.findIndex((p) => p.slug === slug);
  if (i < 0) { location.replace("index.html#work"); return; } // unknown project: back to the list
  const p = P.projects[i];
  const labels = Object.fromEntries(P.filters);

  /* ---------- Shared bits: name, CV link, year ---------- */
  document.title = `${p.title} | ${P.name}`;
  $('meta[name="description"]').setAttribute("content", p.summary);
  $$("[data-bind]").forEach((el) => (el.textContent = P[el.dataset.bind] ?? ""));
  $$("[data-href]").forEach((el) => { const v = P[el.dataset.href]; if (v) el.href = v; else el.hidden = true; });
  $("#year").textContent = new Date().getFullYear();
  document.body.style.setProperty("--pc", p.color || "#E3241B");

  /* ---------- Header ---------- */
  $("#pp-chips").innerHTML = [p.tags.map((t) => labels[t]).join(" & "), p.year, p.status]
    .filter(Boolean).map((s, k) => `<li${k === 0 ? ' class="on"' : ""}>${esc(s)}</li>`).join("");
  $("#pp-title").textContent = p.title;
  $("#pp-sum").textContent = p.summary;
  const actions = [
    p.demo && `<a class="pp-btn pp-btn-main" href="${esc(p.demo)}" target="_blank" rel="noopener">Open the live site</a>`,
    p.code && `<a class="pp-btn" href="${esc(p.code)}" target="_blank" rel="noopener">View the code</a>`,
  ].filter(Boolean);
  $("#pp-actions").innerHTML = actions.join("");
  $("#pp-actions").hidden = !actions.length;

  /* ---------- Cover: the card picture, or the cover drawn in code ---------- */
  const cover = $("#pp-cover");
  if (p.image) cover.innerHTML = `<img src="${esc(p.image)}" alt="${esc(p.title)}, main screen">`;
  else {
    cover.innerHTML = `<canvas aria-hidden="true"></canvas>`;
    const paint = () => window.drawCover($("canvas", cover), p);
    document.fonts.ready.then(paint); addEventListener("resize", paint);
  }

  /* ---------- Problem, approach, result, and what it's built with ---------- */
  const blocks = [["The problem", p.problem], ["What we built", p.approach], ["The result", p.result]].filter(([, v]) => v);
  $("#pp-story").innerHTML = `
    <div class="pp-blocks">${blocks.map(([h, v]) => `<article class="pp-block"><h2>${h}</h2><p>${esc(v)}</p></article>`).join("")}</div>
    <div class="pp-built"><h2>Built with</h2><ul>${p.stack.map((s) => `<li>${esc(s)}</li>`).join("")}</ul></div>`;

  /* ---------- Demo video ---------- */
  if (p.video) {
    const v = document.createElement("section");
    v.className = "wrap pp-video";
    v.setAttribute("aria-label", "Demo video");
    const versions = p.video.versions || [p.video];
    const langs = versions.length > 1
      ? `<div class="pp-video-langs" role="group" aria-label="Video language">${versions.map((x, i) =>
          `<button type="button" lang="${esc(x.lang || "")}" aria-pressed="${i === 0}" data-i="${i}">${esc(x.label)}</button>`).join("")}</div>`
      : "";
    v.innerHTML = `<h2 class="big-title">Watch the demo</h2>${langs}
      <video controls preload="metadata" playsinline poster="${esc(versions[0].poster || "")}" src="${esc(versions[0].src)}"></video>
      <p>${esc(versions[0].caption || "")}</p>`;
    const player = v.querySelector("video"), cap = v.querySelector("p");
    v.querySelectorAll(".pp-video-langs button").forEach((b) => b.addEventListener("click", () => {
      const x = versions[+b.dataset.i];
      v.querySelectorAll(".pp-video-langs button").forEach((o) => o.setAttribute("aria-pressed", String(o === b)));
      player.pause(); player.poster = x.poster || ""; player.src = x.src;
      cap.textContent = x.caption || ""; cap.lang = x.lang || ""; cap.dir = x.lang === "ar" ? "rtl" : "ltr";
    }));
    $("#pp-gallery-wrap").before(v);
  }

  /* ---------- Gallery and full-size viewer ---------- */
  const shots = p.gallery || [];
  if (shots.length) {
    $("#pp-gallery-wrap").hidden = false;
    $("#pp-gallery").innerHTML = shots.map((s, k) => `
      <figure class="pp-shot${s.tall ? " tall" : ""}">
        <button type="button" data-k="${k}" aria-label="View full size: ${esc(s.caption)}"><img src="${esc(s.src)}" alt="${esc(s.caption)}" loading="lazy"></button>
        <figcaption>${esc(s.caption)}</figcaption>
      </figure>`).join("");
    const lb = $("#pp-lightbox"), lbCap = $("#pp-lb-cap");
    const lbImg = document.createElement("img"); $("#pp-lb-stage").append(lbImg);
    let cur = 0;
    const show = (k) => { cur = (k + shots.length) % shots.length; lbImg.src = shots[cur].src; lbImg.alt = shots[cur].caption; lbCap.textContent = `${cur + 1} / ${shots.length}  ${shots[cur].caption}`; lb.classList.toggle("tall", !!shots[cur].tall); };
    $("#pp-gallery").addEventListener("click", (e) => { const b = e.target.closest("button[data-k]"); if (!b) return; show(+b.dataset.k); lb.showModal(); });
    $$(".pp-lb-nav", lb).forEach((b) => b.addEventListener("click", () => show(cur + +b.dataset.step)));
    $(".pp-lb-close", lb).addEventListener("click", () => lb.close());
    lb.addEventListener("click", (e) => { if (e.target === lb) lb.close(); });
    lb.addEventListener("keydown", (e) => { if (e.key === "ArrowRight") show(cur + 1); if (e.key === "ArrowLeft") show(cur - 1); });
  }

  /* ---------- Next project ---------- */
  const next = P.projects[(i + 1) % P.projects.length];
  if (next === p) $("#pp-next").hidden = true;
  else {
    $("#pp-next").href = `project.html?p=${encodeURIComponent(next.slug)}`;
    $("#pp-next").style.setProperty("--nc", next.color || "#E3241B");
    $("#pp-next-title").textContent = next.title;
  }

  /* ---------- Motion: the cover lies back in 3D and straightens as you scroll ---------- */
  if (!reduceMotion) {
    cover.classList.add("live");
    const frame = () => {
      const r = cover.getBoundingClientRect(), vh = innerHeight;
      const t = clamp((vh - r.top) / (vh * 0.9), 0, 1), e = 1 - (1 - t) ** 3;
      cover.style.transform = `perspective(1400px) rotateX(${((1 - e) * 24).toFixed(2)}deg) scale(${(0.92 + 0.08 * e).toFixed(3)})`;
      requestAnimationFrame(frame);
    };
    frame();
    const io = new IntersectionObserver((es) => es.forEach((en) => { if (en.isIntersecting) { en.target.classList.add("in"); io.unobserve(en.target); } }), { threshold: 0.15 });
    $$(".pp-shot, .pp-block").forEach((el) => { el.classList.add("rise"); io.observe(el); });
  }
})();
