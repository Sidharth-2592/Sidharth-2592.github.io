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

  /* ---------------------------------------------------------- image loading helper (CORS for live processing) */
  const load = (src) => new Promise((ok, bad) => { const im = new Image(); im.crossOrigin = "anonymous"; im.onload = () => ok(im); im.onerror = bad; im.src = src; });
  const I = S.images || {};
  const srcLink = (i) => `<a class="src mono" href="${esc(i.page)}" target="_blank" rel="noopener">Image source: ${esc(i.credit)} ↗</a>`;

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

  /* ---------------------------------------------------------- hardware gallery: own PCBs first, then open-licence boards */
  (() => {
    const g = $("#hw-gallery"); if (!g) return;
    const own = (S.pcbs || []).map((p) => ({ ...p, own: true }));
    const open = ["openbci", "eegcap", "headset", "ekg"].filter((k) => I[k]).map((k) => ({ src: I[k].src, t: I[k].credit.split(" · ")[0], img: I[k] }));
    g.innerHTML = [...own, ...open].map((p) => `<figure class="panel ${p.own ? "own" : ""}"><div class="stage"><img src="${esc(p.src)}" alt="${esc(p.t)}" loading="lazy"></div><figcaption class="mono"><b style="color:var(--ink)">${esc(p.t)}</b>${p.note ? " · " + esc(p.note) : ""}</figcaption>${p.img ? srcLink(p.img) : ""}</figure>`).join("");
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

  /* ---------------------------------------------------------- CT volume viewer: slice, window, level */
  (async () => {
    const c = $("#ctc"), S2 = I.ctseries; if (!c || !S2) return;
    const x = c.getContext("2d"), N = S2.slices.length, cache = new Map();
    const hc = $("#ct-hist"), hx = hc.getContext("2d");
    const el = { s: $("#ct-slice"), w: $("#ct-w"), l: $("#ct-l"), n: $("#ct-n"), play: $("#ct-play") };
    c.width = c.height = 512;
    const getSlice = (k) => {
      if (!cache.has(k)) cache.set(k, load(S2.slices[k - 1]).then((im) => {
        const t = document.createElement("canvas"); t.width = t.height = 512; const tx = t.getContext("2d"); tx.drawImage(im, 0, 0, 512, 512);
        const d = tx.getImageData(0, 0, 512, 512); const g = new Uint8Array(512 * 512); for (let i = 0; i < g.length; i++) g[i] = d.data[i * 4];
        return g;
      }).catch(() => null));
      return cache.get(k);
    };
    let token = 0;
    const draw = async () => {
      const k = +el.s.value, W = +el.w.value, L = +el.l.value, my = ++token;
      el.n.textContent = `slice ${k} / ${N}`;
      const g = await getSlice(k); if (!g || my !== token) return;
      const out = x.createImageData(512, 512), lo = L - W / 2, hist = new Uint32Array(256);
      for (let i = 0; i < g.length; i++) { const v = g[i]; hist[v]++; const o = Math.max(0, Math.min(255, ((v - lo) / W) * 255)); out.data[i * 4] = out.data[i * 4 + 1] = out.data[i * 4 + 2] = o; out.data[i * 4 + 3] = 255; }
      x.putImageData(out, 0, 0);
      // histogram (log scale, background spike ignored)
      const HW = hc.width = hc.clientWidth * devicePixelRatio, HH = hc.height = 90 * devicePixelRatio; hx.clearRect(0, 0, HW, HH);
      let mx = 1; for (let v = 6; v < 256; v++) mx = Math.max(mx, Math.log1p(hist[v]));
      hx.fillStyle = "rgba(46,230,200,.16)"; hx.fillRect((lo / 255) * HW, 0, (W / 255) * HW, HH);
      hx.fillStyle = "#7aa7ff"; for (let v = 6; v < 256; v++) { const h = (Math.log1p(hist[v]) / mx) * HH; hx.fillRect((v / 256) * HW, HH - h, Math.ceil(HW / 256), h); }
      for (const d of [-2, -1, 1, 2]) if (k + d >= 1 && k + d <= N) getSlice(k + d); // prefetch neighbours
    };
    const setPreset = (b) => { const [w, l] = b.dataset.wl.split(",").map(Number); el.w.value = w; el.l.value = l; $$("[data-wl]").forEach((q) => q.setAttribute("aria-pressed", q === b)); draw(); };
    $$("[data-wl]").forEach((b) => (b.onclick = () => setPreset(b)));
    [el.s, el.w, el.l].forEach((r) => (r.oninput = () => { if (r !== el.s) $$("[data-wl]").forEach((q) => q.setAttribute("aria-pressed", false)); draw(); }));
    let timer = null;
    el.play.onclick = () => {
      if (timer) { clearInterval(timer); timer = null; el.play.textContent = "play"; el.play.setAttribute("aria-pressed", false); return; }
      el.play.textContent = "pause"; el.play.setAttribute("aria-pressed", true);
      timer = setInterval(() => { el.s.value = (+el.s.value % N) + 1; draw(); }, 140);
    };
    const io = new IntersectionObserver((es) => { if (es[0].isIntersecting) { io.disconnect(); draw(); } }); io.observe(c);
  })();

  /* ---------------------------------------------------------- MRI: Sobel edges */
  (async () => {
    const c = $("#mric"); if (!c || !I.mri) return;
    let im; try { im = await load(I.mri.src); } catch { return; }
    const W = 640, H = Math.round(W * im.naturalHeight / im.naturalWidth); c.width = W; c.height = H;
    const x = c.getContext("2d"); x.drawImage(im, 0, 0, W, H);
    const raw = x.getImageData(0, 0, W, H); let edges = null;
    try {
      const g = new Float32Array(W * H); for (let i = 0; i < g.length; i++) g[i] = (raw.data[i * 4] + raw.data[i * 4 + 1] + raw.data[i * 4 + 2]) / 3;
      const s = blur(g, W, H, 1), m = new Float32Array(W * H); let hi = 0;
      for (let y = 1; y < H - 1; y++) for (let xx = 1; xx < W - 1; xx++) {
        const i = y * W + xx, a = (o) => s[i + o];
        const gx = a(-W + 1) + 2 * a(1) + a(W + 1) - a(-W - 1) - 2 * a(-1) - a(W - 1);
        const gy = a(W - 1) + 2 * a(W) + a(W + 1) - a(-W - 1) - 2 * a(-W) - a(-W + 1);
        m[i] = Math.hypot(gx, gy); if (m[i] > hi) hi = m[i];
      }
      edges = new ImageData(W, H);
      for (let i = 0; i < W * H; i++) { const v = Math.min(1, (m[i] / (hi * .35)) ** .8), b = raw.data[i * 4] * .45;
        edges.data.set([b * (1 - v) + 46 * v, b * (1 - v) + 230 * v, b * (1 - v) + 200 * v, 255], i * 4); }
    } catch {}
    const show = (k) => { x.putImageData(k === "edges" && edges ? edges : raw, 0, 0); $$("[data-mv]").forEach((b) => b.setAttribute("aria-pressed", b.dataset.mv === k)); };
    $$("[data-mv]").forEach((b) => (b.onclick = () => show(b.dataset.mv)));
    show("edges");
  })();

  /* ---------------------------------------------------------- X-ray: tile-based adaptive histogram equalisation */
  (async () => {
    const c = $("#xrc"); if (!c || !I.xray) return;
    let im; try { im = await load(I.xray.src); } catch { return; }
    const W = 640, H = Math.round(W * im.naturalHeight / im.naturalWidth); c.width = W; c.height = H;
    const x = c.getContext("2d"); x.drawImage(im, 0, 0, W, H);
    const raw = x.getImageData(0, 0, W, H); let eq = null;
    try {
      const T = 8, tw = W / T, th = H / T, g = new Uint8Array(W * H);
      for (let i = 0; i < g.length; i++) g[i] = raw.data[i * 4];
      const maps = [];
      for (let ty = 0; ty < T; ty++) for (let tx = 0; tx < T; tx++) {
        const h = new Float32Array(256); let n = 0;
        for (let y = Math.floor(ty * th); y < Math.floor((ty + 1) * th); y++) for (let xx = Math.floor(tx * tw); xx < Math.floor((tx + 1) * tw); xx++) { h[g[y * W + xx]]++; n++; }
        const clip = (n / 256) * 3; let ex = 0; for (let v = 0; v < 256; v++) if (h[v] > clip) { ex += h[v] - clip; h[v] = clip; }
        const add = ex / 256; const m = new Uint8Array(256); let cum = 0;
        for (let v = 0; v < 256; v++) { cum += h[v] + add; m[v] = Math.min(255, Math.round((cum / n) * 255)); }
        maps.push(m);
      }
      eq = new ImageData(W, H);
      for (let y = 0; y < H; y++) {
        const fy = Math.max(0, Math.min(T - 1.001, y / th - .5)), y0 = Math.floor(fy), y1 = Math.min(T - 1, y0 + 1), ay = fy - y0;
        for (let xx = 0; xx < W; xx++) {
          const fx = Math.max(0, Math.min(T - 1.001, xx / tw - .5)), x0 = Math.floor(fx), x1 = Math.min(T - 1, x0 + 1), ax = fx - x0, v = g[y * W + xx];
          const o = (1 - ay) * ((1 - ax) * maps[y0 * T + x0][v] + ax * maps[y0 * T + x1][v]) + ay * ((1 - ax) * maps[y1 * T + x0][v] + ax * maps[y1 * T + x1][v]);
          eq.data.set([o, o, o, 255], (y * W + xx) * 4);
        }
      }
    } catch {}
    const show = (k) => { x.putImageData(k === "eq" && eq ? eq : raw, 0, 0); $$("[data-xv]").forEach((b) => b.setAttribute("aria-pressed", b.dataset.xv === k)); };
    $$("[data-xv]").forEach((b) => (b.onclick = () => show(b.dataset.xv)));
    show("eq");
  })();

  /* ---------------------------------------------------------- Signal lab: ECG (Pan–Tompkins), EMG (RMS + onset), EEG (band power) */
  (() => {
    const c = $("#sig"); if (!c) return;
    const x = c.getContext("2d"), bc = $("#sig-bars"), bx = bc.getContext("2d");
    const FS = 250, SPAN = 6 * FS; // 6 s window
    let mode = "ecg", t = 0, buf = [], peaks = [], hrHist = [];
    const rnd = () => Math.random() * 2 - 1;
    const gauss = (u, m, s) => Math.exp(-((u - m) ** 2) / (2 * s * s));
    let beat = 0, rr = .82;
    const ecgAt = (n) => { // simulated ECG with RR variability and noise
      const s = n / FS; while (s > beat + rr) { beat += rr; rr = .78 + .1 * Math.sin(beat * .7) + .03 * rnd(); }
      const u = s - beat;
      return 1.1 * gauss(u, .30, .012) - .18 * gauss(u, .28, .01) - .25 * gauss(u, .32, .012) + .14 * gauss(u, .14, .03) + .3 * gauss(u, .55, .05) + .04 * Math.sin(2 * Math.PI * .3 * s) + .025 * rnd();
    };
    const emgAt = (n) => { const s = n / FS, on = (s % 3.2) > 1.1 && (s % 3.2) < 2.4, env = on ? .9 * Math.sin(Math.PI * ((s % 3.2) - 1.1) / 1.3) + .1 : .06; return env * rnd(); };
    let alphaGain = 1;
    const eegAt = (n) => { const s = n / FS; alphaGain = .55 + .45 * Math.sin(s * .5); return alphaGain * .6 * Math.sin(2 * Math.PI * 10 * s) + .25 * Math.sin(2 * Math.PI * 20 * s + 1) + .35 * Math.sin(2 * Math.PI * 6 * s + 2) + .2 * Math.sin(2 * Math.PI * 2 * s) + .25 * rnd(); };
    const gen = { ecg: ecgAt, emg: emgAt, eeg: eegAt };
    const info = {
      ecg: ["Pan–Tompkins QRS detection", "Band-pass, derivative, squaring and moving-window integration, then an adaptive threshold marks each R-peak. Heart rate comes from the R-R intervals.", "heart rate", "R-peaks in view"],
      emg: ["EMG envelope and onset detection", "Rectification and a 100 ms moving RMS give the muscle activation envelope. A threshold above baseline marks when the contraction starts and stops.", "activation", "contractions in view"],
      eeg: ["EEG band power (FFT)", "A Hann-windowed FFT over the last 2 s splits power into delta, theta, alpha and beta bands, the features behind relaxation and motor-imagery BCIs.", "dominant band", "alpha / beta ratio"],
    };
    const setMode = (m) => { mode = m; buf = []; t = 0; beat = 0; peaks = []; hrHist = [];
      $$("[data-sig]").forEach((b) => b.setAttribute("aria-pressed", b.dataset.sig === m));
      for (let i = 0; i < SPAN; i++) buf.push(gen[m](t++));
      const [a, b2, k1, k2] = info[m]; $("#sig-title").textContent = a; $("#sig-desc").textContent = b2; $("#sig-k1").textContent = k1; $("#sig-k2").textContent = k2; };
    $$("[data-sig]").forEach((b) => (b.onclick = () => setMode(b.dataset.sig)));
    setMode("ecg");

    const fft = (re) => { const n = re.length, im = new Float64Array(n); for (let i = 1, j = 0; i < n; i++) { let bit = n >> 1; for (; j & bit; bit >>= 1) j ^= bit; j ^= bit; if (i < j) { [re[i], re[j]] = [re[j], re[i]]; } }
      for (let len = 2; len <= n; len <<= 1) { const a = -2 * Math.PI / len; for (let i = 0; i < n; i += len) for (let k = 0; k < len / 2; k++) { const wr = Math.cos(a * k), wi = Math.sin(a * k), ur = re[i + k], ui = im[i + k], vr = re[i + k + len / 2] * wr - im[i + k + len / 2] * wi, vi = re[i + k + len / 2] * wi + im[i + k + len / 2] * wr; re[i + k] = ur + vr; im[i + k] = ui + vi; re[i + k + len / 2] = ur - vr; im[i + k + len / 2] = ui - vi; } }
      return Array.from({ length: n / 2 }, (_, k) => re[k] * re[k] + im[k] * im[k]); };

    const bars = (items) => { const W = bc.width = bc.clientWidth * devicePixelRatio, H = bc.height = 110 * devicePixelRatio; bx.clearRect(0, 0, W, H);
      const mx = Math.max(...items.map((i) => i.v), 1e-9), bw = W / items.length;
      items.forEach((it, k) => { const h = (it.v / mx) * (H - 22 * devicePixelRatio); bx.fillStyle = it.c; bx.beginPath(); bx.roundRect(k * bw + bw * .18, H - 18 * devicePixelRatio - h, bw * .64, h, 4 * devicePixelRatio); bx.fill();
        bx.fillStyle = "#a9b4cc"; bx.font = `${11 * devicePixelRatio}px JetBrains Mono, monospace`; bx.textAlign = "center"; bx.fillText(it.k, k * bw + bw / 2, H - 4 * devicePixelRatio); }); };

    let visible = false; new IntersectionObserver((es) => (visible = es[0].isIntersecting)).observe(c);
    let last = performance.now();
    const loop = (now) => {
      requestAnimationFrame(loop);
      if (!visible) { last = now; return; }
      const add = Math.min(60, Math.round(((now - last) / 1000) * FS)); last = now;
      for (let i = 0; i < add; i++) buf.push(gen[mode](t++));
      if (buf.length > SPAN) buf.splice(0, buf.length - SPAN);
      const W = c.width = c.clientWidth * devicePixelRatio, H = c.height = c.clientHeight * devicePixelRatio, n = buf.length;
      x.clearRect(0, 0, W, H);
      x.strokeStyle = "rgba(255,255,255,.05)"; x.lineWidth = 1;
      for (let s = 0; s <= 6; s++) { const gx = (s / 6) * W; x.beginPath(); x.moveTo(gx, 0); x.lineTo(gx, H); x.stroke(); }
      const X = (i, len = n) => (len === n ? ((i + SPAN - n) / SPAN) * W : (i / (len - 1)) * W);
      const plot = (arr, col, y0, amp, lw = 1.6, fill = false) => {
        x.beginPath(); arr.forEach((v, i) => (i ? x.lineTo(X(i, arr.length), y0 - v * amp) : x.moveTo(X(i, arr.length), y0 - v * amp)));
        if (fill) { const g = x.createLinearGradient(0, y0 - amp, 0, y0 + amp * .3); g.addColorStop(0, col + "55"); g.addColorStop(1, col + "00"); x.save(); x.lineTo(X(arr.length - 1, arr.length), y0 + amp * .3); x.lineTo(X(0, arr.length), y0 + amp * .3); x.closePath(); x.fillStyle = g; x.fill(); x.restore();
          x.beginPath(); arr.forEach((v, i) => (i ? x.lineTo(X(i, arr.length), y0 - v * amp) : x.moveTo(X(i, arr.length), y0 - v * amp))); }
        x.strokeStyle = col; x.lineWidth = lw * devicePixelRatio; x.shadowColor = col; x.shadowBlur = 10 * devicePixelRatio; x.stroke(); x.shadowBlur = 0; };
      // time axis
      x.fillStyle = "rgba(169,180,204,.55)"; x.font = `${10 * devicePixelRatio}px JetBrains Mono, monospace`;
      { const sp = mode === "eeg" ? 2 : 6; for (let s2 = 0; s2 <= sp; s2++) x.fillText(`${s2 - sp} s`, (s2 / sp) * W + 4 * devicePixelRatio, H - 6 * devicePixelRatio); }
      // sweep cursor
      x.fillStyle = "rgba(46,230,200,.9)"; x.fillRect(W - 2 * devicePixelRatio, 0, 2 * devicePixelRatio, H);
      if (n < 20) return;
      if (mode === "ecg") {
        // Pan–Tompkins: derivative → square → 150 ms moving window integration → adaptive threshold
        const d = buf.map((v, i) => (i < 2 || i > n - 3 ? 0 : (2 * buf[i + 1] + buf[i + 2] - buf[i - 2] - 2 * buf[i - 1]) / 8));
        const sq = d.map((v) => v * v), win = Math.round(.15 * FS), mwi = new Float32Array(n); let acc = 0;
        for (let i = 0; i < n; i++) { acc += sq[i] - (i >= win ? sq[i - win] : 0); mwi[i] = acc / win; }
        const thr = .35 * Math.max(...mwi); const pk = []; let i = 0;
        while (i < n) { if (mwi[i] > thr) { let j = i; while (j < n && mwi[j] > thr) j++; let best = Math.max(0, i - win), bv = -1e9; for (let k = Math.max(0, i - win); k < j; k++) if (buf[k] > bv) { bv = buf[k]; best = k; } if (j < n) pk.push(best); i = j + Math.round(.2 * FS); } else i++; }
        plot(buf, "#ff7a9a", H * .55, H * .38, 1.8, true);
        const mw = Math.max(...mwi) || 1; x.globalAlpha = .45; plot(Array.from(mwi, (v) => v / mw), "#7aa7ff", H * .98, H * .2, 1.2); x.globalAlpha = 1;
        x.fillStyle = "#f2c86b"; pk.forEach((k) => { x.beginPath(); x.arc(X(k), H * .55 - buf[k] * H * .38 - 8 * devicePixelRatio, 4 * devicePixelRatio, 0, 7); x.fill(); });
        const rrs = pk.slice(1).map((k, j) => (k - pk[j]) / FS), hr = rrs.length ? 60 / (rrs.reduce((a, b) => a + b, 0) / rrs.length) : 0;
        $("#sig-v1").textContent = hr ? `${hr.toFixed(0)} bpm` : "--"; $("#sig-v2").textContent = pk.length;
        bars(rrs.slice(-6).map((r, j) => ({ k: `RR${j + 1}`, v: r, c: "#ff7a9a" })));
      } else if (mode === "emg") {
        const win = Math.round(.1 * FS), rms = new Float32Array(n); let acc = 0;
        for (let i = 0; i < n; i++) { acc += buf[i] * buf[i] - (i >= win ? buf[i - win] ** 2 : 0); rms[i] = Math.sqrt(Math.max(0, acc) / win); }
        const base = .06, thr = base * 3.2;
        x.fillStyle = "rgba(46,230,200,.08)"; let on = -1, count = 0;
        for (let i = 0; i <= n; i++) { const a = i < n && rms[i] > thr; if (a && on < 0) on = i; if (!a && on >= 0) { x.fillRect(X(on), 0, X(i) - X(on), H); count++; on = -1; } }
        plot(buf, "#2ee6c8", H * .5, H * .42, 1.1);
        plot(Array.from(rms), "#f2c86b", H * .5, H * .42 * 1.3, 2.2);
        const cur = rms[n - 1]; $("#sig-v1").textContent = cur > thr ? "ACTIVE" : "rest"; $("#sig-v2").textContent = count;
        const seg = (a, b) => { let s = 0; for (let i = a; i < b; i++) s += Math.abs(buf[i]); return s / (b - a); };
        const q = Math.floor(n / 6); bars(Array.from({ length: 6 }, (_, k) => ({ k: `${k + 1}s`, v: seg(k * q, (k + 1) * q), c: "#2ee6c8" })));
      } else {
        const eeg2 = buf.slice(-2 * FS); plot(eeg2, "#b28cff", H * .4, H * .16, 1.5, true);
        // alpha-band component (8-13 Hz) shown below, extracted by a simple resonator filter
        { const f0 = 10 / FS, r = .97, a1 = 2 * r * Math.cos(2 * Math.PI * f0), a2 = -r * r; let y1 = 0, y2 = 0; const alAll = buf.map((v) => { const y = (1 - r) * v + a1 * y1 + a2 * y2; y2 = y1; y1 = y; return y; }); const al = alAll.slice(-2 * FS), am = Math.max(...al.map(Math.abs)) || 1; al.forEach((v, i) => (al[i] = v / am));
          plot(al, "#2ee6c8", H * .8, H * .11, 1.6); x.fillStyle = "#2ee6c8"; x.font = `${10 * devicePixelRatio}px JetBrains Mono, monospace`; x.fillText("α band (8-13 Hz)", 8 * devicePixelRatio, H * .7); }
        const L = 512, seg = buf.slice(-L); if (seg.length === L) {
          const w = seg.map((v, i) => v * (.5 - .5 * Math.cos((2 * Math.PI * i) / (L - 1))));
          const P = fft(Float64Array.from(w)), hz = (k) => (k * FS) / L, band = (a, b) => P.reduce((s, p, k) => (hz(k) >= a && hz(k) < b ? s + p : s), 0);
          const B = [{ k: "δ 1-4", v: band(1, 4), c: "#7aa7ff" }, { k: "θ 4-8", v: band(4, 8), c: "#2ee6c8" }, { k: "α 8-13", v: band(8, 13), c: "#b28cff" }, { k: "β 13-30", v: band(13, 30), c: "#ff7a9a" }];
          bars(B); const top = B.reduce((a, b) => (b.v > a.v ? b : a)); $("#sig-v1").textContent = top.k.split(" ")[0] + " " + top.k.split(" ")[1] + " Hz"; $("#sig-v2").textContent = (B[2].v / B[3].v).toFixed(2);
        }
      }
    };
    requestAnimationFrame(loop);
  })();

  /* ---------------------------------------------------------- VLM explainer: image → patches → tokens → attention → prompt → report */
  (async () => {
    const c = $("#vx"); if (!c || !I.fundus) return;
    const x = c.getContext("2d"), N = 560, G = 14, P = N / G; // 14×14 = 196 patches (ViT 224 px / 16 px)
    let im; try { im = await load(I.fundus.src); } catch { return; }
    const base = document.createElement("canvas"); base.width = base.height = N; const bx = base.getContext("2d"); bx.drawImage(im, 0, 0, N, N);
    // real per-patch features: mean RGB, darkness (vessels), edge energy → normalised vector
    let feats = [], thumbs = [];
    try {
      const d = bx.getImageData(0, 0, N, N).data;
      for (let gy = 0; gy < G; gy++) for (let gx = 0; gx < G; gx++) {
        let r = 0, g = 0, b = 0, e = 0, n = 0;
        for (let y = gy * P; y < (gy + 1) * P; y += 2) for (let xx = gx * P; xx < (gx + 1) * P; xx += 2) {
          const i = (y * N + xx) * 4; r += d[i]; g += d[i + 1]; b += d[i + 2]; n++;
          if (xx + 2 < N) e += Math.abs(d[i + 1] - d[i + 9]);
        }
        const v = [r / n / 255, g / n / 255, b / n / 255, e / n / 40];
        const m = Math.hypot(...v) || 1; feats.push(v.map((q) => q / m));
        const t = document.createElement("canvas"); t.width = t.height = 20; t.getContext("2d").drawImage(base, gx * P, gy * P, P, P, 0, 0, 20, 20); thumbs.push(t.toDataURL());
      }
    } catch { feats = []; }
    const inside = (k) => { const gx = k % G, gy = (k / G) | 0, cx = (gx + .5) * P - N / 2, cy = (gy + .5) * P - N / 2; return Math.hypot(cx, cy) < N * .45; };
    const live = [...Array(G * G).keys()].filter(inside);
    const cos = (a, b) => a.reduce((s, v, i) => s + v * b[i], 0);
    let step = 0, focus = live[Math.floor(live.length * .42)], t0 = performance.now(), auto = true, raf = 0;
    const STEPS = [
      ["1 · The image", "A fundus photograph goes in. A vision transformer first resizes it to a fixed size, here 224 × 224 pixels.", "input: 3 × 224 × 224 (RGB)"],
      ["2 · Cut into patches", "The image is cut into a 14 × 14 grid of 16 × 16 pixel patches: the 'chunks' the model actually sees.", "224 / 16 = 14  →  14 × 14 = 196 patches\neach patch: 16 × 16 × 3 = 768 numbers"],
      ["3 · Patches become tokens", "Each patch is flattened and multiplied by a learned matrix, giving one token vector. A position embedding tells the model where the patch came from.", "token_i = W_e · flatten(patch_i) + pos_i\n196 tokens × 768 dims  (+1 [CLS])"],
      ["4 · Self-attention", "Every token looks at every other token. Hover or tap a patch: brighter patches are the ones it attends to most. Here similarity is computed live from the real pixels.", "attn = softmax(Q · Kᵀ / √d) · V\n196 × 196 attention map per head"],
      ["5 · Join the clinical prompt", "A projector maps image tokens into the language model's space. They are placed in front of the text tokens of the question.", "[img × 196] + [text tokens]  →  LLM\nLoRA adapters: only ~0.5 % of weights trained"],
      ["6 · The report, token by token", "The fine-tuned LLM writes the answer one token at a time, each new token attending to the image tokens and everything written so far.", "p(word_t | image, prompt, words < t)"],
    ];
    const PROMPT = ["<s>", "Describe", "the", "findings", "in", "this", "fundus", "image", "."];
    const REPORT = ["Findings:", "optic", "disc", "well", "defined,", "cup-to-disc", "≈", "0.3;", "retinal", "vessels", "normal", "calibre;", "macula", "clear.", "Impression:", "no", "diabetic", "retinopathy.", "</s>"];
    const strip = $("#vx-strip");
    const setStep = (k) => {
      step = (k + STEPS.length) % STEPS.length; t0 = performance.now();
      const [a, b, m] = STEPS[step]; $("#vx-title").textContent = a; $("#vx-text").textContent = b; $("#vx-math").textContent = m;
      $$("[data-vx]").forEach((q) => q.setAttribute("aria-selected", +q.dataset.vx === step));
      strip.innerHTML = "";
      if (step === 2 || step === 3) strip.innerHTML = live.slice(0, 48).map((q, i) => `<span class="tk img" style="background-image:url(${thumbs[q] || ""});animation-delay:${i * 18}ms"></span>`).join("") + `<span class="tk sys">… ${live.length} tokens</span>`;
      if (step === 4) strip.innerHTML = `<span class="tk img" style="background-image:url(${thumbs[focus] || ""})"></span><span class="tk sys">× 196</span>` + PROMPT.map((w, i) => `<span class="tk txt" style="animation-delay:${i * 60}ms">${esc(w)}</span>`).join("");
    };
    $$("[data-vx]").forEach((q) => (q.onclick = () => { auto = false; $("#vx-play").setAttribute("aria-pressed", false); setStep(+q.dataset.vx); }));
    $("#vx-next").onclick = () => { auto = false; $("#vx-play").setAttribute("aria-pressed", false); setStep(step + 1); };
    $("#vx-prev").onclick = () => { auto = false; $("#vx-play").setAttribute("aria-pressed", false); setStep(step - 1); };
    $("#vx-play").onclick = (e) => { auto = !auto; e.currentTarget.setAttribute("aria-pressed", auto); t0 = performance.now(); };
    const pick = (ev) => { const r = c.getBoundingClientRect(), px = ((ev.clientX - r.left) / r.width) * N, py = ((ev.clientY - r.top) / r.height) * N; const k = Math.floor(py / P) * G + Math.floor(px / P); if (inside(k)) { focus = k; if (step !== 3) setStep(3); auto = false; $("#vx-play").setAttribute("aria-pressed", false); } };
    c.addEventListener("pointermove", (e) => step === 3 && pick(e)); c.addEventListener("click", pick);

    const grid = (alpha) => { x.strokeStyle = `rgba(46,230,200,${alpha})`; x.lineWidth = 1; for (let i = 1; i < G; i++) { x.beginPath(); x.moveTo(i * P, 0); x.lineTo(i * P, N); x.stroke(); x.beginPath(); x.moveTo(0, i * P); x.lineTo(N, i * P); x.stroke(); } };
    const draw = (now) => {
      raf = requestAnimationFrame(draw);
      const e = (now - t0) / 1000;
      if (auto && e > 6.5) setStep(step + 1);
      x.clearRect(0, 0, N, N); x.fillStyle = "#000"; x.fillRect(0, 0, N, N);
      if (step === 0) { x.globalAlpha = Math.min(1, e / .6); x.drawImage(base, 0, 0); x.globalAlpha = 1; x.strokeStyle = "#2ee6c8"; x.lineWidth = 3; x.strokeRect(1.5, 1.5, N - 3, N - 3);
        x.fillStyle = "rgba(5,8,15,.8)"; x.fillRect(14, 14, 132, 30); x.fillStyle = "#2ee6c8"; x.font = "15px JetBrains Mono, monospace"; x.fillText("224 × 224 px", 24, 35); }
      if (step === 1) { x.drawImage(base, 0, 0); const k = Math.min(G, Math.floor(e * 6)); x.strokeStyle = "rgba(46,230,200,.9)"; x.lineWidth = 1.2;
        for (let i = 1; i < G; i++) { if (i <= k) { x.beginPath(); x.moveTo(i * P, 0); x.lineTo(i * P, N); x.stroke(); x.beginPath(); x.moveTo(0, i * P); x.lineTo(N, i * P); x.stroke(); } }
        const hl = live[Math.floor(e * 4) % live.length]; x.strokeStyle = "#f2c86b"; x.lineWidth = 3; x.strokeRect((hl % G) * P, ((hl / G) | 0) * P, P, P); }
      if (step === 2) { // patches lift out and fly into a sequence
        const pr = Math.min(1, e / 2.4);
        x.globalAlpha = .25; x.drawImage(base, 0, 0); x.globalAlpha = 1; grid(.25);
        live.forEach((k, i) => { const gx = k % G, gy = (k / G) | 0, sx = gx * P, sy = gy * P;
          const cols = 12, tx = 20 + (i % cols) * 44, ty = 20 + Math.floor(i / cols) * 44, q = Math.max(0, Math.min(1, pr * 1.6 - (i / live.length) * .6)), ez = q * q * (3 - 2 * q);
          const X = sx + (tx - sx) * ez, Y = sy + (ty - sy) * ez, S = P + (34 - P) * ez;
          x.drawImage(base, sx, sy, P, P, X, Y, S, S); if (ez > .98) { x.strokeStyle = "rgba(46,230,200,.7)"; x.lineWidth = 1; x.strokeRect(X, Y, S, S); } });
      }
      if (step === 3) { x.drawImage(base, 0, 0);
        if (feats.length) { const f = feats[focus], sims = live.map((k) => [k, Math.exp(cos(f, feats[k]) * 14)]), z = sims.reduce((s, q) => s + q[1], 0), mx = Math.max(...sims.map((q) => q[1]));
          x.fillStyle = "rgba(0,0,0,.85)"; x.fillRect(0, 0, N, N);
          const mn = Math.min(...sims.map((q) => q[1])); for (const [k, w] of sims) { const a = ((w - mn) / (mx - mn || 1)) ** 2.2; x.globalAlpha = .08 + .92 * a; x.drawImage(base, (k % G) * P, ((k / G) | 0) * P, P, P, (k % G) * P, ((k / G) | 0) * P, P, P); }
          x.globalAlpha = 1; const fx = (focus % G + .5) * P, fy = (((focus / G) | 0) + .5) * P;
          const top = [...sims].sort((a, b) => b[1] - a[1]).slice(1, 9);
          for (const [k, w] of top) { const tx = (k % G + .5) * P, ty = (((k / G) | 0) + .5) * P; x.strokeStyle = `rgba(242,200,107,${.25 + .6 * w / mx})`; x.lineWidth = 1 + 2.5 * w / mx; x.beginPath(); x.moveTo(fx, fy); x.quadraticCurveTo((fx + tx) / 2, Math.min(fy, ty) - 40, tx, ty); x.stroke(); }
          x.strokeStyle = "#2ee6c8"; x.lineWidth = 3; x.strokeRect((focus % G) * P, ((focus / G) | 0) * P, P, P);
          x.fillStyle = "rgba(5,8,15,.8)"; x.fillRect(14, N - 44, 270, 30); x.fillStyle = "#e9eef8"; x.font = "13px JetBrains Mono, monospace"; x.fillText(`query patch ${focus} · top weight ${(top[0][1] / z * 100).toFixed(1)} %`, 24, N - 24); }
      }
      if (step === 4) { x.globalAlpha = .35; x.drawImage(base, 0, 0); x.globalAlpha = 1; grid(.2);
        const pr = Math.min(1, e / 1.5); x.fillStyle = "rgba(46,230,200,.18)"; x.fillRect(0, 0, N, N * pr * .5);
        x.fillStyle = "#e9eef8"; x.font = "500 20px Inter, sans-serif"; x.fillText("image tokens  →  projector  →  LLM", 70, N / 2 + 6); x.fillStyle = "#b28cff"; x.font = "15px JetBrains Mono, monospace"; x.fillText("+ \"Describe the findings in this fundus image.\"", 40, N / 2 + 40); }
      if (step === 5) { x.globalAlpha = .55; x.drawImage(base, 0, 0); x.globalAlpha = 1;
        const n = Math.min(REPORT.length, Math.floor(e * 3.2)); if (strip.children.length !== n) strip.innerHTML = REPORT.slice(0, n).map((w) => `<span class="tk out">${esc(w)}</span>`).join("");
        const k = live[(n * 37) % live.length]; x.strokeStyle = "#f2c86b"; x.lineWidth = 3; x.strokeRect((k % G) * P, ((k / G) | 0) * P, P, P);
        x.fillStyle = "rgba(5,8,15,.82)"; x.fillRect(14, N - 44, 300, 30); x.fillStyle = "#ffe2a3"; x.font = "13px JetBrains Mono, monospace"; x.fillText(`generating token ${n} / ${REPORT.length}`, 24, N - 24); }
    };
    setStep(0);
    new IntersectionObserver((es) => { cancelAnimationFrame(raf); if (es[0].isIntersecting) { t0 = performance.now(); raf = requestAnimationFrame(draw); } }).observe(c);
  })();

  /* ---------------------------------------------------------- hero: live AI scanner across modalities */
  (() => {
    const c = $("#scan"); if (!c) return;
    const x = c.getContext("2d"), N = 720;
    const MODS = [
      { src: () => I.ctseries && I.ctseries.slices[16], name: "CT · head", task: "structure map", word: "a CT volume", tint: [122, 167, 255] },
      { src: () => I.mri && I.mri.src, name: "MRI · brain", task: "edge & tissue map", word: "the brain on MRI", tint: [178, 140, 255] },
      { src: () => I.xray && I.xray.src, name: "X-ray · chest", task: "anatomy map", word: "a chest X-ray", tint: [242, 200, 107] },
      { src: () => I.oct && I.oct.src, name: "OCT · retina", task: "layer segmentation", word: "the retina", tint: [46, 230, 200] },
      { src: () => I.fundus && I.fundus.src, name: "Fundus · eye", task: "vessel tracing", word: "the eye's vessels", tint: [46, 230, 200] },
    ];
    const ready = MODS.map(() => null);
    const prep = async (k) => {
      if (ready[k]) return ready[k];
      const url = MODS[k].src(); if (!url) return null;
      let im; try { im = await load(url); } catch { return null; }
      const raw = document.createElement("canvas"); raw.width = raw.height = N; const rx = raw.getContext("2d");
      rx.fillStyle = "#000"; rx.fillRect(0, 0, N, N);
      const sc = Math.min(N / im.naturalWidth, N / im.naturalHeight), w = im.naturalWidth * sc, h = im.naturalHeight * sc;
      rx.drawImage(im, (N - w) / 2, (N - h) / 2, w, h);
      const ai = document.createElement("canvas"); ai.width = ai.height = N; const ax = ai.getContext("2d");
      try {
        const d = rx.getImageData(0, 0, N, N), g = new Float32Array(N * N);
        for (let i = 0; i < N * N; i++) g[i] = (d.data[i * 4] + d.data[i * 4 + 1] * 1.4 + d.data[i * 4 + 2] * .6) / 3;
        const s = blur(g, N, N, k === 1 ? 2 : 1), m = new Float32Array(N * N); let hi = 0;
        for (let y = 1; y < N - 1; y++) for (let xx = 1; xx < N - 1; xx++) { const i = y * N + xx;
          const gx = s[i - N + 1] + 2 * s[i + 1] + s[i + N + 1] - s[i - N - 1] - 2 * s[i - 1] - s[i + N - 1];
          const gy = s[i + N - 1] + 2 * s[i + N] + s[i + N + 1] - s[i - N - 1] - 2 * s[i - N] - s[i - N + 1];
          m[i] = Math.hypot(gx, gy); if (m[i] > hi) hi = m[i]; }
        const o = ax.createImageData(N, N), [tr, tg, tb] = MODS[k].tint;
        for (let i = 0; i < N * N; i++) { const v = Math.min(1, (m[i] / (hi * .3)) ** .85), b = g[i] * .22;
          o.data[i * 4] = b + tr * v; o.data[i * 4 + 1] = b + tg * v; o.data[i * 4 + 2] = b + tb * v; o.data[i * 4 + 3] = 255; }
        ax.putImageData(o, 0, 0);
      } catch { ax.drawImage(raw, 0, 0); }
      return (ready[k] = { raw, ai });
    };
    let cur = 0, t0 = performance.now(), auto = true, beat = 0;
    const rot = $("#rot");
    const setMod = (k) => {
      cur = (k + MODS.length) % MODS.length; t0 = performance.now();
      $("#sc-mod").textContent = MODS[cur].name; $("#sc-task").textContent = MODS[cur].task;
      $$("[data-sc]").forEach((b) => b.setAttribute("aria-selected", +b.dataset.sc === cur));
      if (rot) { rot.classList.add("out"); setTimeout(() => { rot.textContent = MODS[cur].word; rot.classList.remove("out"); }, 300); }
      prep(cur); prep((cur + 1) % MODS.length);
    };
    $$("[data-sc]").forEach((b) => (b.onclick = () => { auto = false; setMod(+b.dataset.sc); }));
    c.addEventListener("pointermove", (e) => { const r = c.getBoundingClientRect(); c._mx = (e.clientX - r.left) / r.width; });
    c.addEventListener("pointerleave", () => (c._mx = null));
    const ecg = (u) => { const q = u % 1; return 1.0 * Math.exp(-((q - .3) ** 2) / .00018) - .2 * Math.exp(-((q - .27) ** 2) / .0001) + .12 * Math.exp(-((q - .12) ** 2) / .0012) + .25 * Math.exp(-((q - .55) ** 2) / .003); };
    let visible = true; new IntersectionObserver((es) => (visible = es[0].isIntersecting)).observe(c);
    prep(0).then(() => prep(1));
    const draw = (now) => {
      requestAnimationFrame(draw); if (!visible) return;
      const e = (now - t0) / 1000, R = ready[cur];
      if (auto && e > 5.2) setMod(cur + 1);
      x.fillStyle = "#000"; x.fillRect(0, 0, N, N);
      if (!R) { x.fillStyle = "#6f7c99"; x.font = "16px JetBrains Mono, monospace"; x.fillText("loading " + MODS[cur].name + " …", 30, N / 2); }
      else {
        // beam position: sweeps with time, or follows the pointer
        const ph = c._mx != null ? c._mx : .5 - .5 * Math.cos(Math.min(1, e / 4.2) * Math.PI);
        const bx = ph * N;
        x.drawImage(R.raw, 0, 0);
        x.save(); x.beginPath(); x.rect(0, 0, bx, N); x.clip(); x.drawImage(R.ai, 0, 0); x.restore();
        const [tr, tg, tb] = MODS[cur].tint, col = `rgb(${tr},${tg},${tb})`;
        const gr = x.createLinearGradient(bx - 60, 0, bx + 4, 0); gr.addColorStop(0, `rgba(${tr},${tg},${tb},0)`); gr.addColorStop(1, `rgba(${tr},${tg},${tb},.35)`);
        x.fillStyle = gr; x.fillRect(bx - 60, 0, 64, N);
        x.fillStyle = col; x.shadowColor = col; x.shadowBlur = 24; x.fillRect(bx - 1.5, 0, 3, N); x.shadowBlur = 0;
        // corner brackets + labels
        x.strokeStyle = "rgba(233,238,248,.35)"; x.lineWidth = 2; const L = 26;
        for (const [px, py, sx, sy] of [[14, 14, 1, 1], [N - 14, 14, -1, 1], [14, N - 14, 1, -1], [N - 14, N - 14, -1, -1]]) { x.beginPath(); x.moveTo(px, py + sy * L); x.lineTo(px, py); x.lineTo(px + sx * L, py); x.stroke(); }
        x.font = "15px JetBrains Mono, monospace"; x.fillStyle = "rgba(5,8,15,.75)"; x.fillRect(24, 26, 86, 26); x.fillRect(N - 112, 26, 88, 26);
        x.fillStyle = col; x.fillText("AI view", 34, 44); x.fillStyle = "#e9eef8"; x.fillText("raw", N - 92, 44);
      }
      // live ECG strip along the bottom
      beat += 1 / 60;
      x.fillStyle = "rgba(3,6,12,.72)"; x.fillRect(0, N - 92, N, 92);
      x.strokeStyle = "#ff7a9a"; x.lineWidth = 2.2; x.shadowColor = "#ff7a9a"; x.shadowBlur = 10; x.beginPath();
      for (let px = 0; px <= N; px += 2) { const v = ecg(beat * 1.2 - (N - px) / 300); const py = N - 30 - v * 46; px ? x.lineTo(px, py) : x.moveTo(px, py); }
      x.stroke(); x.shadowBlur = 0;
      x.fillStyle = "#ff7a9a"; x.font = "13px JetBrains Mono, monospace"; x.fillText("ECG · II", 16, N - 72); x.fillStyle = "#a9b4cc"; x.fillText(`${(72 + 2 * Math.sin(beat * .3)).toFixed(0)} bpm`, N - 82, N - 72);
    };
    requestAnimationFrame(draw);
  })();

  /* ---------------------------------------------------------- source link under every image */
  $$("figure[data-img]").forEach((f) => { const i = I[f.dataset.img]; if (i) f.insertAdjacentHTML("beforeend", srcLink(i)); });

  /* ---------------------------------------------------------- credits */
  $("#credits").innerHTML = Object.values(I).map((i) => `<li class="mono small"><a href="${esc(i.page)}" target="_blank" rel="noopener">${esc(i.credit)}</a></li>`).join("");
})();
