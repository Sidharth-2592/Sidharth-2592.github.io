/* Sidharth Pancholi — site scripts. No libraries; everything runs in the browser. */
(() => {
  const S = window.SITE || { publications: [], patents: [], talks: [], pcbs: [], images: {} };
  const $ = (q, el = document) => el.querySelector(q);
  const $$ = (q, el = document) => [...el.querySelectorAll(q)];
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const esc = (s) => String(s ?? "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
  $("#yr").textContent = new Date().getFullYear();

  /* ---------------------------------------------------------- background neural field */
  (() => {
    const c = $("#field"), x = c.getContext("2d");
    let w, h, pts;
    const init = () => {
      w = c.width = innerWidth * devicePixelRatio; h = c.height = innerHeight * devicePixelRatio;
      const n = Math.min(90, Math.round((innerWidth * innerHeight) / 18000));
      pts = Array.from({ length: n }, () => ({ x: Math.random() * w, y: Math.random() * h, vx: (Math.random() - .5) * .25, vy: (Math.random() - .5) * .25 }));
    };
    const step = () => {
      x.clearRect(0, 0, w, h);
      const d = 150 * devicePixelRatio;
      for (const p of pts) { p.x += p.vx; p.y += p.vy; if (p.x < 0 || p.x > w) p.vx *= -1; if (p.y < 0 || p.y > h) p.vy *= -1; }
      for (let i = 0; i < pts.length; i++) for (let j = i + 1; j < pts.length; j++) {
        const a = pts[i], b = pts[j], q = Math.hypot(a.x - b.x, a.y - b.y);
        if (q < d) { x.strokeStyle = `rgba(122,167,255,${(1 - q / d) * .18})`; x.lineWidth = devicePixelRatio; x.beginPath(); x.moveTo(a.x, a.y); x.lineTo(b.x, b.y); x.stroke(); }
      }
      x.fillStyle = "rgba(46,230,200,.55)";
      for (const p of pts) { x.beginPath(); x.arc(p.x, p.y, 1.4 * devicePixelRatio, 0, 7); x.fill(); }
      if (!reduce) requestAnimationFrame(step);
    };
    init(); addEventListener("resize", init); step();
  })();

  /* ---------------------------------------------------------- hero scope: synthetic EMG + EEG */
  (() => {
    const c = $("#scope"), x = c.getContext("2d");
    const intents = ["hand open", "power grip", "pinch", "wrist flexion", "rest"];
    let t = 0, k = 0;
    const size = () => { c.width = c.clientWidth * devicePixelRatio; c.height = c.clientHeight * devicePixelRatio; };
    size(); addEventListener("resize", size);
    const ch = [
      { col: "#2ee6c8", f: (t) => burst(t, 0) },
      { col: "#7aa7ff", f: (t) => burst(t, 1.3) },
      { col: "#b28cff", f: (t) => .5 * Math.sin(t * .06) + .3 * Math.sin(t * .23) + .15 * Math.sin(t * .9) },
      { col: "#ff7a9a", f: (t) => .45 * Math.sin(t * .05 + 1) + .35 * Math.sin(t * .31) + .12 * Math.sin(t * 1.3) },
      { col: "#f2c86b", f: (t) => .5 * Math.sin(t * .045 + 2) + .25 * Math.sin(t * .19) + .1 * Math.sin(t * 1.1) },
    ];
    function burst(t, ph) { const env = Math.max(0, Math.sin(t * .012 + ph)) ** 3; return (Math.random() * 2 - 1) * (0.08 + env * .95); }
    const hist = ch.map(() => []);
    const draw = () => {
      const W = c.width, H = c.height, n = Math.floor(W / (2 * devicePixelRatio));
      for (let i = 0; i < 3; i++) { t++; ch.forEach((cc, j) => { hist[j].push(cc.f(t)); if (hist[j].length > n) hist[j].shift(); }); }
      x.clearRect(0, 0, W, H);
      x.strokeStyle = "rgba(255,255,255,.05)"; x.lineWidth = 1;
      for (let gx = 0; gx < W; gx += 40 * devicePixelRatio) { x.beginPath(); x.moveTo(gx, 0); x.lineTo(gx, H); x.stroke(); }
      const lane = H / ch.length;
      ch.forEach((cc, j) => {
        const y0 = lane * (j + .5), amp = lane * .42;
        x.strokeStyle = cc.col; x.lineWidth = 1.4 * devicePixelRatio; x.shadowColor = cc.col; x.shadowBlur = 8;
        x.beginPath(); hist[j].forEach((v, i) => { const px = i * 2 * devicePixelRatio, py = y0 - v * amp; i ? x.lineTo(px, py) : x.moveTo(px, py); }); x.stroke();
      });
      x.shadowBlur = 0;
      if (t % 240 < 3) { k = (k + 1) % intents.length; $("#intent").textContent = intents[k]; $("#conf").textContent = (92 + Math.random() * 7.5).toFixed(1) + "%"; }
      if (!reduce) requestAnimationFrame(draw);
    };
    draw();
  })();

  /* ---------------------------------------------------------- count-up stats */
  const ieee = S.publications.filter((p) => /^IEEE (Trans|Sensors)/.test(p.v)).length;
  const years = new Set(S.publications.map((p) => p.y));
  $("#n-pubs").dataset.to = S.publications.length;
  $("#n-ieee").dataset.to = ieee;
  const minY = Math.min(...years), maxY = Math.max(...years);
  const yrs = $$(".stats .count")[2]; if (yrs && isFinite(minY)) yrs.dataset.to = maxY - minY;
  const counted = new IntersectionObserver((es) => es.forEach((e) => {
    if (!e.isIntersecting) return; counted.unobserve(e.target);
    const el = e.target, to = +el.dataset.to, t0 = performance.now();
    const f = (now) => { const p = Math.min(1, (now - t0) / 1400); el.textContent = Math.round(to * (1 - (1 - p) ** 3)); if (p < 1) requestAnimationFrame(f); };
    reduce ? (el.textContent = to) : requestAnimationFrame(f);
  }));
  $$(".count").forEach((el) => counted.observe(el));

  /* ---------------------------------------------------------- image loading helper (CORS for live processing) */
  const load = (src) => new Promise((ok, bad) => { const im = new Image(); im.crossOrigin = "anonymous"; im.onload = () => ok(im); im.onerror = bad; im.src = src; });
  const I = S.images || {};
  for (const id of ["ct", "mri", "xray"]) { const el = $("#" + id); if (el && I[id]) el.src = I[id].src; }

  /* box blur on a single-channel Float32Array (separable, radius r) */
  function blur(src, w, h, r) {
    const tmp = new Float32Array(src.length), out = new Float32Array(src.length), d = 2 * r + 1;
    for (let y = 0; y < h; y++) { let s = 0; for (let x = -r; x <= r; x++) s += src[y * w + Math.min(w - 1, Math.max(0, x))];
      for (let x = 0; x < w; x++) { tmp[y * w + x] = s / d; s += src[y * w + Math.min(w - 1, x + r + 1)] - src[y * w + Math.max(0, x - r)]; } }
    for (let x = 0; x < w; x++) { let s = 0; for (let y = -r; y <= r; y++) s += tmp[Math.min(h - 1, Math.max(0, y)) * w + x];
      for (let y = 0; y < h; y++) { out[y * w + x] = s / d; s += tmp[Math.min(h - 1, y + r + 1) * w + x] - tmp[Math.max(0, y - r) * w + x]; } }
    return out;
  }

  /* ---------------------------------------------------------- OCT: live ILM / RPE detection */
  (async () => {
    const c = $("#oct"); if (!c || !I.oct) return;
    let im; try { im = await load(I.oct.src); } catch { return; }
    // Trim bright borders or scale bars at the edges (columns that are mostly white).
    let w = im.naturalWidth; const h = im.naturalHeight;
    { const t = document.createElement("canvas"); t.width = w; t.height = h; const tx = t.getContext("2d"); tx.drawImage(im, 0, 0);
      try { const dd = tx.getImageData(0, 0, w, h).data; const colMean = (cx) => { let s = 0; for (let y = 0; y < h; y++) s += dd[(y * w + cx) * 4]; return s / h; };
        let r = w - 1; while (r > w * .8 && colMean(r) > 120) r--; w = r - 2; } catch {} }
    c.width = w; c.height = h;
    const x = c.getContext("2d"); x.drawImage(im, 0, 0);
    let ilm = [], rpe = [];
    try {
      const d = x.getImageData(0, 0, w, h).data, g = new Float32Array(w * h);
      for (let i = 0; i < w * h; i++) g[i] = (d[i * 4] + d[i * 4 + 1] + d[i * 4 + 2]) / 3;
      const s = blur(g, w, h, 2);
      for (let col = 0; col < w; col++) {
        // ILM: first strong dark→bright step from the top; RPE: brightest row below it.
        let best = 0, by = -1;
        for (let y = 4; y < h - 4; y++) { const gr = s[(y + 2) * w + col] - s[(y - 2) * w + col]; if (gr > best) { best = gr; by = y; } if (gr > 40) { by = y; break; } }
        ilm.push(by);
        let mx = -1, my = -1; for (let y = Math.max(0, by + 8); y < h - 2; y++) { const v = s[y * w + col]; if (v > mx) { mx = v; my = y; } }
        rpe.push(my);
      }
      const smooth = (a, r) => a.map((_, i) => { let t = 0, n = 0; for (let j = i - r; j <= i + r; j++) if (a[j] > 0) { t += a[j]; n++; } return n ? t / n : -1; });
      // median-ish clean-up: drop jumps, then smooth
      const clean = (a) => { const m = smooth(a, 25); return smooth(a.map((v, i) => (Math.abs(v - m[i]) > 18 ? m[i] : v)), 6); };
      ilm = clean(ilm); rpe = clean(rpe);
    } catch { /* canvas tainted: show image only */ }
    let on = true;
    const paint = () => {
      x.drawImage(im, 0, 0);
      if (!on || !ilm.length) return;
      const line = (a, col) => { x.strokeStyle = col; x.lineWidth = 2; x.shadowColor = col; x.shadowBlur = 6; x.beginPath(); a.forEach((v, i) => (i ? x.lineTo(i, v) : x.moveTo(i, v))); x.stroke(); x.shadowBlur = 0; };
      x.fillStyle = "rgba(46,230,200,.10)"; x.beginPath(); ilm.forEach((v, i) => (i ? x.lineTo(i, v) : x.moveTo(i, v))); for (let i = rpe.length - 1; i >= 0; i--) x.lineTo(i, rpe[i]); x.closePath(); x.fill();
      line(ilm, "#2ee6c8"); line(rpe, "#b28cff");
    };
    paint();
    const btn = $("#oct-toggle");
    btn.onclick = () => { on = !on; btn.setAttribute("aria-pressed", on); btn.textContent = on ? "overlay on" : "overlay off"; paint(); };
  })();

  /* ---------------------------------------------------------- Fundus: classical vessel enhancement */
  (async () => {
    const c = $("#fundus"); if (!c || !I.fundus) return;
    let im; try { im = await load(I.fundus.src); } catch { return; }
    const N = 640; c.width = N; c.height = N;
    const x = c.getContext("2d"); x.drawImage(im, 0, 0, N, N);
    const raw = x.getImageData(0, 0, N, N);
    let green, vessels;
    try {
      const d = raw.data, gch = new Float32Array(N * N), mask = new Uint8Array(N * N);
      for (let i = 0; i < N * N; i++) { gch[i] = d[i * 4 + 1]; mask[i] = d[i * 4] > 25 ? 1 : 0; }
      const bg = blur(gch, N, N, 12);
      const diff = new Float32Array(N * N); let lo = 1e9, hi = -1e9;
      for (let i = 0; i < N * N; i++) { diff[i] = mask[i] ? Math.max(0, bg[i] - gch[i]) : 0; if (mask[i]) { lo = Math.min(lo, diff[i]); hi = Math.max(hi, diff[i]); } }
      const sm = blur(diff, N, N, 1);
      green = new ImageData(N, N); vessels = new ImageData(N, N);
      for (let i = 0; i < N * N; i++) {
        const gv = gch[i]; green.data.set([gv * .25, gv, gv * .35, 255], i * 4);
        const v = Math.min(1, Math.pow(sm[i] / (hi * .35 || 1), .9));
        vessels.data.set(mask[i] ? [8 + v * 38, 12 + v * 218, 20 + v * 180, 255] : [0, 0, 0, 255], i * 4);
      }
    } catch { green = vessels = null; }
    const show = (k) => { if (k === "raw" || !green) x.putImageData(raw, 0, 0); else x.putImageData(k === "green" ? green : vessels, 0, 0);
      $$("[data-fv]").forEach((b) => b.setAttribute("aria-pressed", b.dataset.fv === k)); };
    $$("[data-fv]").forEach((b) => (b.onclick = () => show(b.dataset.fv)));
    show(green ? "vessels" : "raw");
  })();

  /* ---------------------------------------------------------- DR fundus: bright-lesion candidates */
  (async () => {
    const c = $("#drc"); if (!c || !I.dr) return;
    let im; try { im = await load(I.dr.src); } catch { return; }
    const H = 600, W = Math.round(H * im.naturalWidth / im.naturalHeight); c.width = H; c.height = H;
    const x = c.getContext("2d"); const ox = (H - W) / 2; x.drawImage(im, ox, 0, W, H);
    try {
      const d = x.getImageData(0, 0, H, H).data, n = H * H, g = new Float32Array(n), m = new Uint8Array(n);
      for (let i = 0; i < n; i++) { const r = d[i * 4], gg = d[i * 4 + 1], bb = d[i * 4 + 2]; g[i] = gg; m[i] = r > 40 && !(r > 225 && gg > 225 && bb > 225) ? 1 : 0; }
      // paint everything outside the field of view black (hides printed labels)
      { const img = x.getImageData(0, 0, H, H); for (let i = 0; i < n; i++) if (!m[i]) img.data.set([0, 0, 0, 255], i * 4); x.putImageData(img, 0, 0); }
      // stay well inside the field of view: an eroded mask (blurred mask ≈ 1)
      const core = blur(Float32Array.from(m), H, H, 22);
      const bg = blur(g, H, H, 18), th = new Float32Array(n);
      for (let i = 0; i < n; i++) th[i] = m[i] ? g[i] - bg[i] : 0;
      const sm = blur(th, H, H, 2);
      // optic disc = brightest large region: exclude a circle around the max of a heavy blur
      const big = blur(g.map((v, i) => (m[i] ? v : 0)), H, H, 30); let od = 0; for (let i = 1; i < n; i++) if (big[i] > big[od]) od = i;
      const odx = od % H, ody = (od / H) | 0;
      const cand = [];
      for (let y = 20; y < H - 20; y += 2) for (let xx = 20; xx < H - 20; xx += 2) {
        const i = y * H + xx, v = sm[i]; if (v < 10 || core[i] < .995 || Math.hypot(xx - odx, y - ody) < 70) continue;
        let isMax = true; for (let dy = -6; dy <= 6 && isMax; dy += 3) for (let dx = -6; dx <= 6; dx += 3) if (sm[(y + dy) * H + xx + dx] > v) { isMax = false; break; }
        if (isMax) cand.push({ x: xx, y, v });
      }
      cand.sort((a, b) => b.v - a.v);
      const keep = []; for (const p of cand) { if (keep.every((q) => Math.hypot(q.x - p.x, q.y - p.y) > 26)) keep.push(p); if (keep.length >= 10) break; }
      x.lineWidth = 2; x.strokeStyle = "#f2c86b"; x.shadowColor = "#f2c86b"; x.shadowBlur = 8;
      for (const p of keep) { x.strokeRect(p.x - 11, p.y - 11, 22, 22); }
      x.shadowBlur = 0; x.strokeStyle = "rgba(46,230,200,.8)"; x.setLineDash([6, 6]); x.beginPath(); x.arc(odx, ody, 60, 0, 7); x.stroke(); x.setLineDash([]);
      x.fillStyle = "rgba(5,8,15,.75)"; x.fillRect(12, H - 40, 250, 28); x.fillStyle = "#e9eef8"; x.font = "14px JetBrains Mono, monospace";
      x.fillText(`${keep.length} candidates · optic disc ◌`, 22, H - 21);
    } catch { /* image only */ }
  })();

  /* ---------------------------------------------------------- CT window / level */
  const wl = $("#wl"), ct = $("#ct");
  if (wl && ct) { const f = () => (ct.style.filter = `contrast(${wl.value / 100}) brightness(${1.25 - wl.value / 400})`); wl.oninput = f; f(); }

  /* ---------------------------------------------------------- hardware gallery: own PCBs first, then open-licence boards */
  (() => {
    const g = $("#hw-gallery"); if (!g) return;
    const own = (S.pcbs || []).map((p) => ({ ...p, own: true }));
    const open = ["openbci", "eegcap", "headset", "ekg"].filter((k) => I[k]).map((k) => ({ src: I[k].src, t: I[k].credit.split(" · ")[0], note: "open-licence reference" }));
    g.innerHTML = [...own, ...open].map((p) => `<figure class="panel ${p.own ? "own" : ""}"><div class="stage"><img src="${esc(p.src)}" alt="${esc(p.t)}" loading="lazy"></div><figcaption class="mono"><b style="color:var(--ink)">${esc(p.t)}</b>${p.note ? " · " + esc(p.note) : ""}</figcaption></figure>`).join("");
  })();

  /* ---------------------------------------------------------- publications, patents, talks */
  const pubs = [...S.publications].sort((a, b) => b.y - a.y);
  const list = $("#pubs");
  const row = (p) => `<li class="pub"><span class="y">${esc(p.y)}</span><span><span class="t ${p.star ? "star" : ""}">${esc(p.t)}</span>${p.a ? `<span class="a">${esc(p.a)}</span>` : ""}<span class="v">${esc(p.v)}</span></span>${p.doi ? `<a class="doi" href="https://doi.org/${esc(p.doi)}" target="_blank" rel="noopener">DOI ↗</a>` : "<span></span>"}</li>`;
  const render = (f) => { list.innerHTML = pubs.filter((p) => f === "all" || (f === "star" ? p.star : p.tags.includes(f))).map(row).join(""); };
  $$(".chip").forEach((b) => (b.onclick = () => { $$(".chip").forEach((x) => x.setAttribute("aria-pressed", x === b)); render(b.dataset.f); }));
  render("all");
  const fill = (sec, el, items, f) => { if (!items?.length) return; $(sec).hidden = false; $(el).innerHTML = items.map(f).join(""); };
  fill("#patents", "#patent-list", S.patents, (p) => `<li class="pub"><span class="y">${esc(p.y)}</span><span><span class="t">${esc(p.t)}</span><span class="v">${esc(p.no)}</span></span>${p.url ? `<a class="doi" href="${esc(p.url)}" target="_blank" rel="noopener">view ↗</a>` : "<span></span>"}</li>`);
  fill("#talks", "#talk-list", S.talks, (p) => `<li class="pub"><span class="y">${esc(p.y)}</span><span><span class="t">${esc(p.t)}</span><span class="v">${esc(p.where)}</span></span>${p.url ? `<a class="doi" href="${esc(p.url)}" target="_blank" rel="noopener">watch ↗</a>` : "<span></span>"}</li>`);

  /* ---------------------------------------------------------- credits */
  $("#credits").innerHTML = Object.values(I).map((i) => `<li class="mono small"><a href="${esc(i.page)}" target="_blank" rel="noopener">${esc(i.credit)}</a></li>`).join("");
})();
