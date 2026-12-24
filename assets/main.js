/* Sidharth Pancholi — site scripts. No libraries; everything runs in the browser. */
(() => {
  const S = window.SITE || { publications: [], patents: [], talks: [], pcbs: [], images: {} };
  const $ = (q, el = document) => el.querySelector(q);
  const $$ = (q, el = document) => [...el.querySelectorAll(q)];
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  try { if (sessionStorage.getItem("seen")) document.documentElement.classList.add("seen"); else sessionStorage.setItem("seen", "1"); } catch {}
  const esc = (s) => String(s ?? "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
  $("#yr").textContent = new Date().getFullYear();

  /* ---------------------------------------------------------- background: 3D particle field that becomes brain, eye, DNA, network, signal */
  (() => {
    const c = $("#field"), x = c.getContext("2d"), DPR = Math.min(2, devicePixelRatio || 1);
    const N = innerWidth < 700 ? 900 : 2200;
    const R = Math.random, TAU = Math.PI * 2;
    const sph = () => { const u = R() * 2 - 1, t = R() * TAU, s = Math.sqrt(1 - u * u); return [s * Math.cos(t), u, s * Math.sin(t)]; };
    const SH = {
      brain: () => Array.from({ length: N }, (_, i) => { let [a, b, d] = sph(); const side = a < 0 ? -1 : 1;
        const fold = 1 + .07 * Math.sin(9 * b + 6 * d) * Math.cos(7 * a + 5 * b); a = side * (.08 + Math.abs(a) * 1.05);
        return [a * fold, b * .78 * fold - (b < -.55 ? .1 : 0), d * 1.12 * fold]; }),
      eye: () => Array.from({ length: N }, (_, i) => { if (i % 3) { const p = sph(); return p.map((v) => v * .95); }
        const r = i % 9 === 0 ? R() * .16 : .2 + R() * .32, t = R() * TAU; return [r * Math.cos(t), r * Math.sin(t), .96 - r * r * .3]; }),
      dna: () => Array.from({ length: N }, (_, i) => { const t = (i / N) * 6 * TAU, y = (i / N) * 3 - 1.5;
        if (i % 4 === 3) { const f = R() * 2 - 1; return [Math.cos(t) * .45 * f, y, Math.sin(t) * .45 * f]; }
        const ph = i % 2 ? Math.PI : 0; return [Math.cos(t + ph) * .45, y, Math.sin(t + ph) * .45]; }),
      net: () => { const L = [6, 10, 10, 6]; return Array.from({ length: N }, (_, i) => { const l = i % L.length, k = (i >> 2) % L[l];
        const nx = l / (L.length - 1) * 2.4 - 1.2, ny = (k / (L[l] - 1)) * 1.9 - .95;
        if (i % 5 < 2) return [nx + (R() - .5) * .06, ny + (R() - .5) * .06, (R() - .5) * .06];
        const l2 = Math.min(L.length - 1, l + 1), k2 = (i * 7) % L[l2], f = R(), mx = l2 / (L.length - 1) * 2.4 - 1.2, my = (k2 / (L[l2] - 1)) * 1.9 - .95;
        return [nx + (mx - nx) * f, ny + (my - ny) * f, 0]; }); },
      wave: null,
    };
    const shapes = { brain: SH.brain(), eye: SH.eye(), dna: SH.dna(), net: SH.net() };
    const P = Array.from({ length: N }, () => { const p = sph(); return { p: p.map((v) => v * 1.8), s: R() }; });
    const SECT = { chronic: "eye", career: "dna", radiology: "brain", eye: "eye", ai: "net", neuro: "wave", hardware: "net", publications: "dna", contact: "brain" };
    let target = "brain", mx = 0, my = 0, w, h;
    const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) target = SECT[e.target.id] || "brain"; }), { rootMargin: "-45% 0px -45% 0px" });
    $$("section[id]").forEach((s) => io.observe(s)); const hero = $(".hero"); if (hero) new IntersectionObserver((es) => { if (es[0].isIntersecting) target = "brain"; }, { rootMargin: "-45% 0px -45% 0px" }).observe(hero);
    addEventListener("pointermove", (e) => { mx = e.clientX / innerWidth - .5; my = e.clientY / innerHeight - .5; }, { passive: true });
    const size = () => { w = c.width = innerWidth * DPR; h = c.height = innerHeight * DPR; }; size(); addEventListener("resize", size);
    let t = 0, ry = 0, visible = true; document.addEventListener("visibilitychange", () => (visible = !document.hidden));
    const frame = () => {
      if (!reduce) requestAnimationFrame(frame); if (!visible) return;
      t += 1 / 60; ry += .0025;
      const sc = Math.min(w, h) * (innerWidth < 900 ? .36 : .3), cx = w * (innerWidth < 900 ? .5 : .74), cy = h * .52;
      const ay = ry + mx * .6, ax = -.25 + my * .4, ca = Math.cos(ay), sa = Math.sin(ay), cb = Math.cos(ax), sb = Math.sin(ax);
      x.clearRect(0, 0, w, h); x.globalCompositeOperation = "lighter";
      const tg = shapes[target];
      for (let i = 0; i < N; i++) {
        const q = P[i]; let T;
        if (target === "wave") { const gx = (i % 50) / 49 * 2.6 - 1.3, gz = ((i / 50) | 0) / (N / 50) * 2.2 - 1.1;
          T = [gx, .28 * Math.sin(gx * 4 - t * 2.2) * Math.cos(gz * 2.5) + .12 * Math.sin(gx * 13 + t * 5) * Math.exp(-gz * gz * 3), gz]; }
        else T = tg[i];
        const k = .025 + q.s * .03; q.p[0] += (T[0] - q.p[0]) * k; q.p[1] += (T[1] - q.p[1]) * k; q.p[2] += (T[2] - q.p[2]) * k;
        const jit = .004 * Math.sin(t * 2 + i); const X = q.p[0] + jit, Y = q.p[1], Z = q.p[2];
        const x1 = X * ca + Z * sa, z1 = -X * sa + Z * ca, y1 = Y * cb - z1 * sb, z2 = Y * sb + z1 * cb;
        if (3 + z2 < .6) continue; const f = 3 / (3 + z2), px = cx + x1 * sc * f, py = cy + y1 * sc * f, depth = Math.max(0, Math.min(1, (1 - z2) / 2));
        const hue = (i % 7 === 0) ? "178,140,255" : depth > .55 ? "46,230,200" : "122,167,255";
        const r = (1.1 + depth * 1.6) * DPR * f;
        x.fillStyle = `rgba(${hue},${.2 + depth * .6})`; x.fillRect(px - r / 2, py - r / 2, r, r);
        if (i % 23 === 0) { x.fillStyle = `rgba(${hue},${.05 + depth * .08})`; x.beginPath(); x.arc(px, py, Math.max(.1, r * 4), 0, TAU); x.fill(); }
      }
      // a slow scan ring sweeping through the shape
      const ringY = cy + Math.sin(t * .6) * sc * .9; x.globalCompositeOperation = "source-over";
      const g = x.createLinearGradient(0, ringY - 30 * DPR, 0, ringY + 30 * DPR); g.addColorStop(0, "rgba(46,230,200,0)"); g.addColorStop(.5, "rgba(46,230,200,.07)"); g.addColorStop(1, "rgba(46,230,200,0)");
      x.fillStyle = g; x.fillRect(cx - sc * 1.5, ringY - 30 * DPR, sc * 3, 60 * DPR);
    };
    frame();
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
      document.dispatchEvent(new CustomEvent("oct-layers", { detail: { ilm, rpe, w, h } }));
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
      // optic disc = brightest spot of a heavily blurred green channel: the vessel tree grows out from there
      const bb = blur(gch, N, N, 18); let bi = 0; for (let i = 0; i < N * N; i++) if (mask[i] && bb[i] > bb[bi]) bi = i; var disc = [bi % N, (bi / N) | 0];
    } catch { green = vessels = null; }
    const vc = document.createElement("canvas"); vc.width = vc.height = N; if (vessels) vc.getContext("2d").putImageData(vessels, 0, 0);
    let anim = 0;
    const grow = () => { if (!vessels) return; const my = ++anim, t0 = performance.now(), D = 2400, [dx, dy] = disc;
      const f = (now) => { if (my !== anim) return; const p = Math.max(0, Math.min(1, (now - t0) / D)), r = Math.max(1, (1 - (1 - p) ** 3) * N * 1.1);
        x.fillStyle = "#000"; x.fillRect(0, 0, N, N); x.save(); x.beginPath(); x.arc(dx, dy, r, 0, 7); x.clip(); x.drawImage(vc, 0, 0); x.restore();
        if (p < 1) { x.strokeStyle = `rgba(46,230,200,${.7 * (1 - p)})`; x.lineWidth = 3; x.shadowColor = "#2ee6c8"; x.shadowBlur = 18; x.beginPath(); x.arc(dx, dy, r, 0, 7); x.stroke(); x.shadowBlur = 0;
          x.fillStyle = "#e9eef8"; x.font = "15px JetBrains Mono, monospace"; x.fillText("tracing vessels from the optic disc…", 20, N - 22); requestAnimationFrame(f); } };
      requestAnimationFrame(f); };
    const show = (k) => { anim++; if (k === "raw" || !green) x.putImageData(raw, 0, 0); else if (k === "green") x.putImageData(green, 0, 0); else grow();
      $$("[data-fv]").forEach((b) => b.setAttribute("aria-pressed", b.dataset.fv === k)); };
    $$("[data-fv]").forEach((b) => (b.onclick = () => show(b.dataset.fv)));
    if (green) { x.putImageData(vessels, 0, 0); $$("[data-fv]").forEach((b) => b.setAttribute("aria-pressed", b.dataset.fv === "vessels"));
      const io = new IntersectionObserver((es) => { if (es[0].isIntersecting) { io.disconnect(); grow(); } }, { threshold: .4 }); io.observe(c); }
    else show("raw");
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
    // drag on the image like a radiologist: up/down = slice, left/right = window width
    let dr = null; c.style.touchAction = "none"; c.style.cursor = "ns-resize";
    c.addEventListener("pointerdown", (e) => { dr = [e.clientY, e.clientX, +el.s.value, +el.w.value]; try { c.setPointerCapture(e.pointerId); } catch {} });
    c.addEventListener("pointermove", (e) => { if (!dr) return; const s = Math.max(1, Math.min(N, Math.round(dr[2] + (e.clientY - dr[0]) / 8))), w = Math.max(20, Math.min(255, Math.round(dr[3] + (e.clientX - dr[1]) / 2)));
      if (s !== +el.s.value || w !== +el.w.value) { el.s.value = s; if (Math.abs(e.clientX - dr[1]) > 12) { el.w.value = w; $$("[data-wl]").forEach((q) => q.setAttribute("aria-pressed", false)); } draw(); } });
    c.addEventListener("pointerup", () => (dr = null));
    // the 3D view's current-slice outline follows the slice
    el.s.addEventListener("input", () => document.dispatchEvent(new Event("ct-slice")));
    const io = new IntersectionObserver((es) => { if (es[0].isIntersecting) { io.disconnect(); draw(); } }); io.observe(c);
  })();

  /* ---------------------------------------------------------- MRI: Sobel edges */
  (async () => {
    const c = $("#mric"); if (!c || !I.mri) return;
    let im; try { im = await load(I.mri.src); } catch { return; }
    const W = 640, H = Math.round(W * im.naturalHeight / im.naturalWidth); c.width = W; c.height = H;
    const x = c.getContext("2d"); x.drawImage(im, 0, 0, W, H);
    const raw = x.getImageData(0, 0, W, H); let edges = null, km = null;
    try {
      const g = new Float32Array(W * H); for (let i = 0; i < g.length; i++) g[i] = (raw.data[i * 4] + raw.data[i * 4 + 1] + raw.data[i * 4 + 2]) / 3;
      // k-means (k = 4) on intensity of the non-background pixels: background / dark / mid / bright tissue clusters
      { const K = 4, cen = [20, 70, 130, 200], sm = blur(g, W, H, 1);
        for (let it = 0; it < 12; it++) { const sum = new Float64Array(K), n = new Float64Array(K);
          for (let i = 0; i < W * H; i += 3) { const v = sm[i]; let b = 0; for (let k = 1; k < K; k++) if (Math.abs(v - cen[k]) < Math.abs(v - cen[b])) b = k; sum[b] += v; n[b]++; }
          for (let k = 0; k < K; k++) if (n[k]) cen[k] = sum[k] / n[k]; }
        cen.sort((a, b) => a - b); const COL = [[0, 0, 0], [122, 167, 255], [178, 140, 255], [46, 230, 200]];
        km = new ImageData(W, H);
        for (let i = 0; i < W * H; i++) { const v = sm[i]; let b = 0; for (let k = 1; k < K; k++) if (Math.abs(v - cen[k]) < Math.abs(v - cen[b])) b = k;
          const r = raw.data[i * 4] * .35, a = b ? .78 : 0; km.data.set([r * (1 - a) + COL[b][0] * a, r * (1 - a) + COL[b][1] * a, r * (1 - a) + COL[b][2] * a, 255], i * 4); } }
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
    const show = (k) => { x.putImageData(k === "edges" && edges ? edges : k === "kmeans" && km ? km : raw, 0, 0); const cap = $("#mri-cap"); if (cap) cap.textContent = k === "kmeans" ? "k-means (k = 4) intensity clusters, computed live · colours are clusters, not a clinical segmentation" : k === "edges" ? "Sobel gradient magnitude, overlaid on the scan" : "original scan"; $$("[data-mv]").forEach((b) => b.setAttribute("aria-pressed", b.dataset.mv === k)); };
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
    // compare mode: drag the divider; left = original, right = enhanced
    const rc = document.createElement("canvas"), ec = document.createElement("canvas"); rc.width = ec.width = W; rc.height = ec.height = H;
    rc.getContext("2d").putImageData(raw, 0, 0); if (eq) ec.getContext("2d").putImageData(eq, 0, 0);
    let mode = "cmp", split = .5, drag = false;
    const paint = () => { if (mode !== "cmp" || !eq) return x.putImageData(mode === "eq" && eq ? eq : raw, 0, 0);
      const sx = Math.round(split * W); x.drawImage(rc, 0, 0); x.drawImage(ec, sx, 0, W - sx, H, sx, 0, W - sx, H);
      x.fillStyle = "#2ee6c8"; x.shadowColor = "#2ee6c8"; x.shadowBlur = 14; x.fillRect(sx - 1.5, 0, 3, H); x.shadowBlur = 0;
      x.beginPath(); x.arc(sx, H / 2, 18, 0, 7); x.fillStyle = "#05080fdd"; x.fill(); x.strokeStyle = "#2ee6c8"; x.lineWidth = 2; x.stroke();
      x.fillStyle = "#e9eef8"; x.font = "600 16px Inter, sans-serif"; x.textAlign = "center"; x.fillText("⟷", sx, H / 2 + 6);
      x.font = "13px JetBrains Mono, monospace"; x.fillStyle = "#05080fcc"; x.fillRect(12, H - 34, 74, 22); x.fillRect(W - 98, H - 34, 86, 22);
      x.fillStyle = "#a9b4cc"; x.fillText("original", 49, H - 18); x.fillStyle = "#2ee6c8"; x.fillText("enhanced", W - 55, H - 18); x.textAlign = "left"; };
    const at = (e) => { const r = c.getBoundingClientRect(); split = Math.max(.02, Math.min(.98, (e.clientX - r.left) / r.width)); paint(); };
    c.addEventListener("pointerdown", (e) => { if (mode !== "cmp") return; drag = true; c.setPointerCapture(e.pointerId); at(e); });
    c.addEventListener("pointermove", (e) => { if (drag) at(e); }); c.addEventListener("pointerup", () => (drag = false));
    c.style.touchAction = "pan-y"; c.style.cursor = "ew-resize";
    const show = (k) => { mode = k; c.style.cursor = k === "cmp" ? "ew-resize" : ""; paint(); $$("[data-xv]").forEach((b) => b.setAttribute("aria-pressed", b.dataset.xv === k)); };
    $$("[data-xv]").forEach((b) => (b.onclick = () => show(b.dataset.xv)));
    show("cmp");
    // a short hint sweep when it first comes into view
    const io = new IntersectionObserver((es) => { if (!es[0].isIntersecting) return; io.disconnect(); const t0 = performance.now();
      const f = (now) => { const p = (now - t0) / 1600; if (p > 1 || drag || mode !== "cmp") return; split = .5 + .28 * Math.sin(p * Math.PI * 2); paint(); requestAnimationFrame(f); }; requestAnimationFrame(f); }, { threshold: .5 }); io.observe(c);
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
      $("#sig-r3").hidden = mode !== "ecg";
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
        { const dd = rrs.slice(1).map((r, j) => (r - rrs[j]) * 1000), rm = dd.length ? Math.sqrt(dd.reduce((s, v) => s + v * v, 0) / dd.length) : 0; $("#sig-v3").textContent = rm ? `${rm.toFixed(0)} ms` : "--"; }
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
    const ready = MODS.map(() => null), BS = 8, BG = N / BS, TR = 1.4;
    const seedN = Array.from({ length: BG * BG }, (_, j) => [Math.sin(j * 12.9898) * 43758.5453 % 1, Math.sin(j * 78.233) * 12543.123 % 1].map(Math.abs));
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
        // pixel blocks for the dissolve transition
        const blocks = new Uint8ClampedArray(BG * BG * 3);
        for (let by = 0; by < BG; by++) for (let bx = 0; bx < BG; bx++) { let r = 0, gg = 0, b = 0;
          for (let yy = 0; yy < BS; yy += 2) for (let xx2 = 0; xx2 < BS; xx2 += 2) { const i = ((by * BS + yy) * N + bx * BS + xx2) * 4; r += d.data[i]; gg += d.data[i + 1]; b += d.data[i + 2]; }
          const q = (by * BG + bx) * 3, n = (BS / 2) ** 2; blocks[q] = r / n; blocks[q + 1] = gg / n; blocks[q + 2] = b / n; }
        // attention hotspots: the 4 most structured cells of an 8×8 grid (inside the anatomy)
        const C = 8, cs = N / C, cells = [];
        for (let cy = 1; cy < C - 1; cy++) for (let cx = 1; cx < C - 1; cx++) { let e = 0, br = 0;
          for (let yy = 0; yy < cs; yy += 3) for (let xx2 = 0; xx2 < cs; xx2 += 3) { const i = Math.floor(cy * cs + yy) * N + Math.floor(cx * cs + xx2); e += m[i]; br += g[i]; }
          cells.push({ cx, cy, e, br }); }
        const live = cells.filter((q) => q.br / ((cs / 3) ** 2) > 25).sort((a, b) => b.e - a.e);
        const pick = []; for (const q of live) { if (pick.every((p) => Math.abs(p.cx - q.cx) + Math.abs(p.cy - q.cy) > 2)) pick.push(q); if (pick.length === 4) break; }
        const emax = pick[0]?.e || 1, hot = pick.map((q) => ({ x: q.cx * cs, y: q.cy * cs, s: cs, v: .62 + .36 * q.e / emax }));
        const hist = new Float32Array(48); let ed = 0, nz = 0;
        for (let i = 0; i < N * N; i += 7) { if (g[i] > 8) { hist[Math.min(47, g[i] / 256 * 48 | 0)]++; nz++; if (m[i] > hi * .12) ed++; } }
        const hm = Math.max(...hist) || 1;
        return (ready[k] = { raw, ai, blocks, hot, hist: [...hist].map((v) => v / hm), dens: nz ? ed / nz : 0 });
      } catch { ax.drawImage(raw, 0, 0); }
      return (ready[k] = { raw, ai });
    };
    let cur = 0, t0 = performance.now(), auto = true, beat = 0, prev = null;
    const rot = $("#rot");
    const setMod = (k) => {
      prev = ready[cur]; cur = (k + MODS.length) % MODS.length; t0 = performance.now();
      $("#sc-mod").textContent = MODS[cur].name; $("#sc-task").textContent = MODS[cur].task;
      $$("[data-sc]").forEach((b) => b.setAttribute("aria-selected", +b.dataset.sc === cur));
      if (rot) { rot.classList.add("out"); setTimeout(() => { rot.textContent = MODS[cur].word; rot.classList.remove("out"); }, 300); }
      prep(cur); prep((cur + 1) % MODS.length);
    };
    $$("[data-sc]").forEach((b) => (b.onclick = () => { auto = false; setMod(+b.dataset.sc); }));
    // arrow keys on the tabs, swipe on the image
    $$("[data-sc]").forEach((b) => b.addEventListener("keydown", (e) => { if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return; e.preventDefault(); auto = false; setMod(cur + (e.key === "ArrowRight" ? 1 : -1)); $(`[data-sc="${cur}"]`).focus(); }));
    { let sx = null; c.addEventListener("touchstart", (e) => (sx = e.touches[0].clientX), { passive: true });
      c.addEventListener("touchend", (e) => { if (sx == null) return; const dx = e.changedTouches[0].clientX - sx; sx = null; if (Math.abs(dx) > 40) { auto = false; setMod(cur + (dx < 0 ? 1 : -1)); } }, { passive: true }); }
    c.addEventListener("pointermove", (e) => { const r = c.getBoundingClientRect(); c._mx = (e.clientX - r.left) / r.width; });
    c.addEventListener("pointerleave", () => (c._mx = null));
    const ecg = (u) => { const q = u % 1; return 1.0 * Math.exp(-((q - .3) ** 2) / .00018) - .2 * Math.exp(-((q - .27) ** 2) / .0001) + .12 * Math.exp(-((q - .12) ** 2) / .0012) + .25 * Math.exp(-((q - .55) ** 2) / .003); };
    let visible = true; new IntersectionObserver((es) => (visible = es[0].isIntersecting)).observe(c);
    prep(0).then(() => prep(1));
    const draw = (now) => {
      requestAnimationFrame(draw); if (!visible) return;
      const e0 = (now - t0) / 1000, R = ready[cur], inTr = prev && prev.blocks && R && R.blocks && e0 < TR, e = prev ? e0 - TR : e0;
      if (auto && e0 > 7) setMod(cur + 1);
      x.fillStyle = "#000"; x.fillRect(0, 0, N, N);
      const [tr, tg, tb] = MODS[cur].tint, col = `rgb(${tr},${tg},${tb})`;
      if (!R) { x.fillStyle = "#6f7c99"; x.font = "16px JetBrains Mono, monospace"; x.fillText("loading " + MODS[cur].name + " …", 30, N / 2); }
      else if (inTr) {
        // dissolve: every 8 px block of the old scan flies out in depth and lands as a block of the new scan
        const p = e0 / TR, ease = p < .5 ? 4 * p * p * p : 1 - (-2 * p + 2) ** 3 / 2, lift = Math.sin(Math.PI * p), A = prev.blocks, B = R.blocks;
        for (let j = 0; j < BG * BG; j++) { const q = j * 3, s = A[q] + A[q + 1] + A[q + 2] + B[q] + B[q + 1] + B[q + 2]; if (s < 30) continue;
          const bx = (j % BG) * BS, by = (j / BG | 0) * BS, [n1, n2] = seedN[j], dx = bx - N / 2, dy = by - N / 2;
          const z = lift * (0.4 + n1 * 1.6), ang = Math.atan2(dy, dx) + (n2 - .5) * 1.4, rad = lift * (40 + n1 * 160);
          const px = bx + Math.cos(ang) * rad + dx * z * .25, py = by + Math.sin(ang) * rad + dy * z * .25 - lift * 30 * n2, sz = BS * (1 + z * .9) - 1;
          const r = A[q] + (B[q] - A[q]) * ease, g2 = A[q + 1] + (B[q + 1] - A[q + 1]) * ease, b2 = A[q + 2] + (B[q + 2] - A[q + 2]) * ease;
          x.fillStyle = `rgb(${r | 0},${g2 | 0},${b2 | 0})`; x.fillRect(px, py, sz, sz);
          if (n1 > .93) { x.fillStyle = `rgba(${tr},${tg},${tb},${.6 * lift})`; x.fillRect(px - 1, py - 1, sz + 2, 2); } }
        x.fillStyle = `rgba(${tr},${tg},${tb},${.12 * lift})`; x.fillRect(0, 0, N, N);
      }
      else {
        // beam position: sweeps with time, or follows the pointer
        const ph = c._mx != null ? c._mx : .5 - .5 * Math.cos(Math.min(1, Math.max(0, e) / 4.2) * Math.PI);
        const bx = ph * N;
        x.drawImage(R.raw, 0, 0);
        x.save(); x.beginPath(); x.rect(0, 0, bx, N); x.clip(); x.drawImage(R.ai, 0, 0); x.restore();
        const gr = x.createLinearGradient(bx - 60, 0, bx + 4, 0); gr.addColorStop(0, `rgba(${tr},${tg},${tb},0)`); gr.addColorStop(1, `rgba(${tr},${tg},${tb},.35)`);
        x.fillStyle = gr; x.fillRect(bx - 60, 0, 64, N);
        x.fillStyle = col; x.shadowColor = col; x.shadowBlur = 24; x.fillRect(bx - 1.5, 0, 3, N); x.shadowBlur = 0;
        // attention hotspots lock on once the beam has passed them
        (R.hot || []).forEach((hs, k) => { if (bx < hs.x + hs.s * .5) return; const age = Math.min(1, (bx - hs.x - hs.s * .5) / 120), pad = (1 - age) * 30, X0 = hs.x - pad, Y0 = hs.y - pad, S2 = hs.s + pad * 2, L2 = 14;
          x.strokeStyle = col; x.globalAlpha = age; x.lineWidth = 2.5;
          for (const [qx, qy, sx, sy] of [[X0, Y0, 1, 1], [X0 + S2, Y0, -1, 1], [X0, Y0 + S2, 1, -1], [X0 + S2, Y0 + S2, -1, -1]]) { x.beginPath(); x.moveTo(qx, qy + sy * L2); x.lineTo(qx, qy); x.lineTo(qx + sx * L2, qy); x.stroke(); }
          x.fillStyle = `rgba(${tr},${tg},${tb},.08)`; x.fillRect(X0, Y0, S2, S2);
          x.font = "600 13px JetBrains Mono, monospace"; const tx = `attn ${hs.v.toFixed(2)}`, tw = x.measureText(tx).width + 12;
          x.fillStyle = "rgba(3,6,12,.85)"; x.fillRect(X0, Y0 - 24, tw, 20); x.fillStyle = col; x.fillText(tx, X0 + 6, Y0 - 9); x.globalAlpha = 1; });
        // HUD: rotating reticle
        const tt = now / 1000; x.save(); x.translate(N / 2, N / 2 - 40); x.rotate(tt * .25); x.strokeStyle = `rgba(${tr},${tg},${tb},.28)`; x.lineWidth = 1.5; x.setLineDash([3, 9]);
        x.beginPath(); x.arc(0, 0, N * .43, 0, Math.PI * 2); x.stroke(); x.setLineDash([]); x.lineWidth = 3; x.strokeStyle = `rgba(${tr},${tg},${tb},.6)`;
        x.beginPath(); x.arc(0, 0, N * .43, 0, .5); x.stroke(); x.beginPath(); x.arc(0, 0, N * .43, Math.PI, Math.PI + .5); x.stroke(); x.restore();
        // corner brackets + labels
        x.strokeStyle = "rgba(233,238,248,.35)"; x.lineWidth = 2; const L = 26;
        for (const [px, py, sx, sy] of [[14, 14, 1, 1], [N - 14, 14, -1, 1], [14, N - 14, 1, -1], [N - 14, N - 14, -1, -1]]) { x.beginPath(); x.moveTo(px, py + sy * L); x.lineTo(px, py); x.lineTo(px + sx * L, py); x.stroke(); }
        x.font = "15px JetBrains Mono, monospace"; x.fillStyle = "rgba(5,8,15,.75)"; x.fillRect(24, 26, 86, 26); x.fillRect(N - 112, 26, 88, 26);
        x.fillStyle = col; x.fillText("AI view", 34, 44); x.fillStyle = "#e9eef8"; x.fillText("raw", N - 92, 44);
        // live readouts: intensity histogram + structure density, computed from this image
        if (R.hist) { const hx0 = 30, hy0 = N - 186, hw = 150, hh = 48; x.fillStyle = "rgba(3,6,12,.78)"; x.fillRect(hx0 - 8, hy0 - 6, hw + 16, hh + 34);
          R.hist.forEach((v, k) => { x.fillStyle = `rgba(${tr},${tg},${tb},${.35 + .6 * v})`; const bh = v * hh; x.fillRect(hx0 + k * (hw / 48), hy0 + hh - bh, hw / 48 - 1, bh); });
          x.font = "11px JetBrains Mono, monospace"; x.fillStyle = "#a9b4cc"; x.fillText(`intensity · structure ${(R.dens * 100).toFixed(0)}%`, hx0, hy0 + hh + 18); }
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

  /* ---------------------------------------------------------- Inside attention: real Q/K/V math on real patch + text tokens */
  (async () => {
    const c = $("#attn"); if (!c || !I.fundus) return;
    const x = c.getContext("2d"), W = 1200, H = 640, D = 8, T = 16;
    let im; try { im = await load(I.fundus.src); } catch { return; }
    const S0 = 448, src = document.createElement("canvas"); src.width = src.height = S0; const sx = src.getContext("2d"); sx.drawImage(im, 0, 0, S0, S0);
    let pix; try { pix = sx.getImageData(0, 0, S0, S0).data; } catch { return; }
    // 8 image patches at meaningful places (fractions of the image), 56 px each
    const PATCH = [["disc", .22, .50], ["disc·rim", .27, .42], ["vessel", .38, .30], ["vessel", .60, .64], ["macula", .52, .52], ["retina", .72, .40], ["retina", .66, .78], ["edge", .90, .52]];
    const PS = 56, thumbs = [], feat = (cx, cy) => {
      let r = 0, g = 0, b = 0, e = 0, n = 0, dk = 0; const x0 = Math.round(cx * S0 - PS / 2), y0 = Math.round(cy * S0 - PS / 2);
      for (let y = y0; y < y0 + PS; y += 2) for (let xx = x0; xx < x0 + PS; xx += 2) { const i = (Math.max(0, Math.min(S0 - 1, y)) * S0 + Math.max(0, Math.min(S0 - 1, xx))) * 4;
        r += pix[i]; g += pix[i + 1]; b += pix[i + 2]; dk += pix[i + 1] < 70 ? 1 : 0; if (xx + 2 < x0 + PS) e += Math.abs(pix[i + 1] - pix[i + 9]); n++; }
      return [r / n / 255, g / n / 255, b / n / 255, e / n / 30, dk / n, cx, cy, 1];
    };
    const tokens = PATCH.map(([lab, cx, cy]) => { const t = document.createElement("canvas"); t.width = t.height = 40; t.getContext("2d").drawImage(src, cx * S0 - PS / 2, cy * S0 - PS / 2, PS, PS, 0, 0, 40, 40); thumbs.push(t); return { kind: "img", lab, v: feat(cx, cy) }; });
    // text tokens: words that name a structure borrow that patch's embedding (plus noise) — the way a trained model aligns them
    let seed = 7; const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647) * 2 - 1;
    const like = (k, s = .12) => tokens[k].v.map((q) => q + s * rnd());
    const words = [["[CLS]", null], ["optic", 0], ["disc", 0], ["vessel", 2], ["macula", 4], ["is", null], ["normal", 5], ["?", null]];
    for (const [w, k] of words) tokens.push({ kind: "txt", lab: w, v: k == null ? Array.from({ length: D }, () => .35 + .25 * rnd()) : like(k) });
    // normalise embeddings
    const mean = Array.from({ length: D }, (_, j) => tokens.reduce((s, t) => s + t.v[j], 0) / T), sd = Array.from({ length: D }, (_, j) => Math.sqrt(tokens.reduce((s, t) => s + (t.v[j] - mean[j]) ** 2, 0) / T) || 1);
    tokens.forEach((t) => (t.e = t.v.map((q, j) => (q - mean[j]) / sd[j])));
    // 4 heads: each projection emphasises different embedding dims (colour, texture, position, mixed)
    const masks = [[1, 1, 1, .2, .6, .1, .1, 0], [.1, .2, .1, 1, 1, .1, .1, 0], [.1, .1, .1, .1, .1, 1.4, 1.4, 0], [.6, .6, .6, .6, .6, .6, .6, 0]];
    const HEADS = ["colour", "texture", "position", "mixed"], HC = ["#2ee6c8", "#b28cff", "#7aa7ff", "#f2c86b"];
    const mat = (mk, s) => Array.from({ length: D }, (_, i) => Array.from({ length: D }, (_, j) => (i === j ? mk[i] : 0) + s * rnd()));
    const Wq = masks.map((m) => mat(m, .08)), Wk = masks.map((m) => mat(m, .08)), Wv = masks.map(() => mat([1, 1, 1, 1, 1, 1, 1, 1], .25));
    const mv = (M, v) => M.map((row) => row.reduce((s, q, j) => s + q * v[j], 0));
    const heads = masks.map((_, h) => { const Q = tokens.map((t) => mv(Wq[h], t.e)), K = tokens.map((t) => mv(Wk[h], t.e)), V = tokens.map((t) => mv(Wv[h], t.e));
      const S = Q.map((q) => K.map((k) => q.reduce((s, a, j) => s + a * k[j], 0) / Math.sqrt(D)));
      const A = S.map((row) => { const m = Math.max(...row), ex = row.map((v) => Math.exp((v - m) * 1.6)), z = ex.reduce((a, b) => a + b, 0); return ex.map((v) => v / z); });
      return { Q, K, V, S, A }; });

    let head = 0, query = 10, step = 0, t0 = performance.now(), auto = true;
    const STEPS = ["Project: Q, K, V", "Score: q · k", "Scale & softmax", "Weighted sum of V", "Multi-head view"];
    const info = $("#attn-eq");
    const setStep = (k) => { step = k % STEPS.length; t0 = performance.now(); $$("[data-at]").forEach((b) => b.setAttribute("aria-selected", +b.dataset.at === step)); };
    $$("[data-at]").forEach((b) => (b.onclick = () => { auto = false; $("#attn-auto").setAttribute("aria-pressed", false); setStep(+b.dataset.at); }));
    $$("[data-ah]").forEach((b) => (b.onclick = () => { head = +b.dataset.ah; $$("[data-ah]").forEach((q) => q.setAttribute("aria-pressed", q === b)); }));
    $("#attn-auto").onclick = (e) => { auto = !auto; e.currentTarget.setAttribute("aria-pressed", auto); t0 = performance.now(); };

    // layout
    const MX = 60, MY = 96, CS = 26; // matrix origin & cell size (16 × 26 = 416)
    const RX = 560, RY = 560, RW = 600; // token row (right)
    const tokX = (k) => RX + (k + .5) * (RW / T);
    const pickTok = (px, py) => { if (py > RY - 26 && py < RY + 30 && px > RX && px < RX + RW) return Math.floor((px - RX) / (RW / T));
      if (px > MX && px < MX + T * CS && py > MY && py < MY + T * CS) return Math.floor((py - MY) / CS); return -1; };
    const toCanvas = (e) => { const r = c.getBoundingClientRect(); return [((e.clientX - r.left) / r.width) * W, ((e.clientY - r.top) / r.height) * H]; };
    c.addEventListener("pointermove", (e) => { const k = pickTok(...toCanvas(e)); if (k >= 0 && k !== query) { query = k; auto = false; $("#attn-auto").setAttribute("aria-pressed", false); if (step === 0) setStep(3); } });
    c.addEventListener("click", (e) => { const k = pickTok(...toCanvas(e)); if (k >= 0) query = k; });

    const lab = (k) => tokens[k].lab;
    const heat = (v, col) => { const [r, g, b] = col.match(/\w\w/g).map((h) => parseInt(h, 16)); return `rgba(${r},${g},${b},${.06 + .94 * v})`; };
    const bar = (vec, x0, y0, w, h, col, label) => { const m = Math.max(...vec.map(Math.abs)) || 1, bw = w / vec.length;
      x.fillStyle = "rgba(255,255,255,.04)"; x.fillRect(x0, y0, w, h); x.strokeStyle = "rgba(255,255,255,.08)"; x.strokeRect(x0, y0, w, h);
      vec.forEach((v, j) => { const hh = (Math.abs(v) / m) * (h / 2 - 2); x.fillStyle = v >= 0 ? col : col + "88"; x.fillRect(x0 + j * bw + 2, v >= 0 ? y0 + h / 2 - hh : y0 + h / 2, bw - 4, hh); });
      x.fillStyle = col; x.font = "600 13px JetBrains Mono, monospace"; x.fillText(label, x0 - 22, y0 + h / 2 + 4); };
    const chip = (k, cx, cy, hi) => { const t = tokens[k];
      if (t.kind === "img") { x.drawImage(thumbs[k], cx - 16, cy - 16, 32, 32); x.strokeStyle = hi ? "#fff" : "#2ee6c888"; x.lineWidth = hi ? 3 : 1.2; x.strokeRect(cx - 16, cy - 16, 32, 32); }
      else { x.fillStyle = hi ? "#b28cff" : "#b28cff22"; x.strokeStyle = "#b28cff"; x.lineWidth = 1.2; x.beginPath(); x.roundRect(cx - 17.5, cy - 13, 35, 26, 6); x.fill(); x.stroke();
        x.fillStyle = hi ? "#0b0b16" : "#e2d6ff"; x.font = "9.5px JetBrains Mono, monospace"; x.textAlign = "center"; x.fillText(t.lab, cx, cy + 3.5); x.textAlign = "left"; } };

    let visible = false; new IntersectionObserver((es) => (visible = es[0].isIntersecting)).observe(c);
    const draw = (now) => {
      requestAnimationFrame(draw); if (!visible) return;
      const e = (now - t0) / 1000; if (auto && e > 3.4) { if (step === STEPS.length - 1) query = (query + 3) % T; setStep(step + 1); }
      const Hd = heads[head], col = HC[head];
      x.clearRect(0, 0, W, H); x.fillStyle = "#04070e"; x.fillRect(0, 0, W, H);
      // ---------- left: attention matrix
      x.fillStyle = "#a9b4cc"; x.font = "13px JetBrains Mono, monospace";
      x.fillText(step <= 1 ? "scores  S = Q·Kᵀ / √d" : "attention  A = softmax(S)", MX, 40); x.fillStyle = col; x.fillText(`head ${head + 1} · ${HEADS[head]}`, MX + 280, 40);
      x.fillStyle = "#6f7c99"; x.font = "11px JetBrains Mono, monospace"; x.fillText("keys →", MX + T * CS - 50, 66); x.save(); x.translate(MX - 40, MY + T * CS); x.rotate(-Math.PI / 2); x.fillText("queries →", 0, 0); x.restore();
      for (let k = 0; k < T; k++) { if (tokens[k].kind === "img") { x.drawImage(thumbs[k], MX + k * CS + 3, MY - 26, 20, 20); x.drawImage(thumbs[k], MX - 26, MY + k * CS + 3, 20, 20); }
        else { x.fillStyle = "#b28cff"; x.font = "9px JetBrains Mono, monospace"; x.save(); x.translate(MX + k * CS + 16, MY - 6); x.rotate(-Math.PI / 2.6); x.fillText(lab(k).slice(0, 6), 0, 0); x.restore(); x.fillText(lab(k).slice(0, 4), MX - 30, MY + k * CS + 17); } }
      const fill = step === 0 ? 0 : step === 1 ? Math.min(T * T, Math.floor(e * 110)) : T * T;
      const sMin = Math.min(...Hd.S.flat()), sMax = Math.max(...Hd.S.flat());
      for (let i = 0; i < T; i++) for (let j = 0; j < T; j++) { const n = i * T + j; if (n >= fill) continue;
        const v = step <= 1 ? (Hd.S[i][j] - sMin) / (sMax - sMin) : Math.min(1, Hd.A[i][j] * 3.2) ** .7;
        x.fillStyle = heat(v, col); x.fillRect(MX + j * CS + 1, MY + i * CS + 1, CS - 2, CS - 2); }
      x.strokeStyle = "#ffffff"; x.lineWidth = 2; x.strokeRect(MX - 1, MY + query * CS - 1, T * CS + 2, CS + 2);
      if (step === 1 && fill < T * T) { const i = Math.floor(fill / T), j = fill % T; x.strokeStyle = col; x.strokeRect(MX + j * CS, MY + i * CS, CS, CS); }
      // ---------- right: one query in detail
      const q = query, A = Hd.A[q];
      for (let k = 0; k < T; k++) chip(k, tokX(k), RY, k === q);
      x.fillStyle = "#6f7c99"; x.font = "11px JetBrains Mono, monospace"; x.fillText("8 image-patch tokens", RX, RY + 44); x.fillText("8 text tokens", RX + RW / 2, RY + 44);
      if (step === 0) { // projections of the query token
        const pr = Math.min(1, e / 1.2), y0 = 160;
        bar(tokens[q].e, RX + 180, y0, 260, 56, "#e9eef8", "x"); x.fillStyle = "#6f7c99"; x.fillText(`embedding of "${lab(q)}" (d = 8)`, RX + 180, y0 - 10);
        const ys = [270, 350, 430];[["Q", Hd.Q[q], "#2ee6c8"], ["K", Hd.K[q], "#7aa7ff"], ["V", Hd.V[q], "#f2c86b"]].forEach(([n, v, cc], i) => {
          x.globalAlpha = Math.min(1, pr * 3 - i); if (x.globalAlpha > 0) { bar(v, RX + 180, ys[i], 260, 50, cc, n); x.strokeStyle = cc; x.setLineDash([4, 5]); x.beginPath(); x.moveTo(RX + 310, y0 + 56); x.lineTo(RX + 310, ys[i]); x.stroke(); x.setLineDash([]);
            x.fillStyle = cc; x.fillText(`= W_${n.toLowerCase()} · x`, RX + 460, ys[i] + 30); } x.globalAlpha = 1; });
        x.beginPath(); x.moveTo(tokX(q), RY - 18); x.lineTo(RX + 310, y0 + 56); x.strokeStyle = "#ffffff55"; x.stroke();
      } else if (step === 4) { // four heads at once
        heads.forEach((hh, h) => { const ox = RX + (h % 2) * 300, oy = 80 + Math.floor(h / 2) * 210, cs = 11;
          x.fillStyle = HC[h]; x.font = "12px JetBrains Mono, monospace"; x.fillText(`head ${h + 1} · ${HEADS[h]}`, ox, oy - 8);
          for (let i = 0; i < T; i++) for (let j = 0; j < T; j++) { x.fillStyle = heat(Math.min(1, hh.A[i][j] * 3.2) ** .7, HC[h]); x.fillRect(ox + j * cs, oy + i * cs, cs - 1, cs - 1); }
          x.strokeStyle = "#fff"; x.lineWidth = 1.5; x.strokeRect(ox - 1, oy + q * cs - 1, T * cs + 1, cs + 1);
          const top = hh.A[q].map((v, k) => [v, k]).sort((a, b) => b[0] - a[0])[0]; x.fillStyle = "#a9b4cc"; x.font = "11px JetBrains Mono, monospace"; x.fillText(`"${lab(q)}" → ${lab(top[1])} ${(top[0] * 100).toFixed(0)}%`, ox + 186, oy + 40); });
        x.fillStyle = "#e9eef8"; x.font = "13px JetBrains Mono, monospace"; x.fillText("concat(head₁…head₄) · W_o  →  next layer", RX, 520);
      } else { // beams from query to keys
        const qx = tokX(q), mx = Math.max(...A);
        for (let k = 0; k < T; k++) { const w = A[k] / mx, kx = tokX(k); if (k === q) continue; const vis = step === 1 ? .25 : w;
          x.strokeStyle = heat(vis, col); x.lineWidth = 1 + (step >= 2 ? 7 * w : 1); x.beginPath(); x.moveTo(qx, RY - 18); x.bezierCurveTo(qx, RY - 140 - 160 * w, kx, RY - 140 - 160 * w, kx, RY - 18); x.stroke(); }
        if (step >= 2) { const top = A.map((v, k) => [v, k]).sort((a, b) => b[0] - a[0]).slice(0, 4);
          top.forEach(([v, k], i) => { x.fillStyle = col; x.font = "600 13px JetBrains Mono, monospace"; x.fillText(`${(v * 100).toFixed(0)}%`, tokX(k) - 12, RY - 26 - (i % 2) * 16); }); }
        if (step === 3) { // output vector = Σ a_k v_k, built up over time
          const pr = Math.min(1, e / 2), out = new Array(D).fill(0); A.forEach((a, k) => { if (k / T <= pr) Hd.V[k].forEach((v, j) => (out[j] += a * v)); });
          bar(out, RX + 180, 70, 260, 60, col, "z"); x.fillStyle = "#a9b4cc"; x.font = "12px JetBrains Mono, monospace"; x.fillText(`z = Σₖ a(${lab(q)},k) · vₖ`, RX + 180, 56);
        }
      }
      // equation panel text
      const top = A.map((v, k) => [v, k]).sort((a, b) => b[0] - a[0])[0], s = Hd.S[q][top[1]];
      info.innerHTML = [
        `<b>${STEPS[step]}</b>`,
        step === 0 ? `q = W<sub>q</sub>x, k = W<sub>k</sub>x, v = W<sub>v</sub>x for the token <i>${esc(lab(q))}</i>` :
        step === 1 ? `s(${esc(lab(q))}, ${esc(lab(top[1]))}) = q·k / √8 = <b>${s.toFixed(2)}</b>` :
        step === 2 ? `a = softmax(s) → <i>${esc(lab(q))}</i> attends most to <i>${esc(lab(top[1]))}</i>: <b>${(top[0] * 100).toFixed(1)} %</b>` :
        step === 3 ? `z = Σ a<sub>k</sub> v<sub>k</sub>, a new vector for <i>${esc(lab(q))}</i> that now carries what it looked at` :
        `4 heads look for different things at once: colour, texture, position, mixed`,
      ].join("<br>");
    };
    setStep(0); requestAnimationFrame(draw);
  })();

  /* ---------------------------------------------------------- source link under every image */
  $$("figure[data-img]").forEach((f) => { const i = I[f.dataset.img]; if (i) f.insertAdjacentHTML("beforeend", srcLink(i)); });

  /* ---------------------------------------------------------- credits */
  $("#credits").innerHTML = Object.values(I).map((i) => `<li class="mono small"><a href="${esc(i.page)}" target="_blank" rel="noopener">${esc(i.credit)}</a></li>`).join("");
  /* ---------------------------------------------------------- FX: 3D tilt, depth reveal, popups, 3D CT volume */
  const fine = matchMedia("(pointer: fine)").matches;

  // 3D tilt with a moving glare, on cards and panels
  if (fine && !reduce) $$(".creds li, .skills li, .cards > *, .timeline > li, .panel, .scanner, .journey ol > li").forEach((el) => {
    el.classList.add("tilt"); const big = el.matches(".panel, .scanner"), A = big ? 3 : 8;
    el.addEventListener("pointermove", (e) => { const r = el.getBoundingClientRect(), px = (e.clientX - r.left) / r.width, py = (e.clientY - r.top) / r.height;
      el.style.setProperty("--rx", `${(0.5 - py) * A}deg`); el.style.setProperty("--ry", `${(px - 0.5) * A}deg`);
      el.style.setProperty("--gx", `${px * 100}%`); el.style.setProperty("--gy", `${py * 100}%`); el.classList.add("hot"); });
    el.addEventListener("pointerleave", () => { el.style.setProperty("--rx", "0deg"); el.style.setProperty("--ry", "0deg"); el.classList.remove("hot"); });
  });

  // sections rise into place in 3D as they scroll in
  if (!reduce) { const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } }), { rootMargin: "0px 0px -8% 0px" });
    $$(".block > *").forEach((el) => { el.classList.add("rise"); io.observe(el); }); }

  // popup (one dialog for everything)
  const dlg = document.createElement("dialog"); dlg.className = "pop"; dlg.innerHTML = `<button class="pop-x" aria-label="Close">×</button><div class="pop-body"></div>`; document.body.append(dlg);
  const body = dlg.querySelector(".pop-body");
  const openPop = (html, wide) => { body.innerHTML = html; dlg.classList.toggle("wide", !!wide); dlg.showModal(); };
  dlg.querySelector(".pop-x").onclick = () => dlg.close();
  dlg.addEventListener("click", (e) => { if (e.target === dlg) dlg.close(); });

  // image popups: a live, full-size copy of any figure canvas
  $$("figure.panel[data-img] .stage canvas, .scanner canvas").forEach((cv) => {
    const fig = cv.closest("figure"), btn = document.createElement("button"); btn.className = "zoom mini"; btn.type = "button"; btn.setAttribute("aria-label", "Open large view"); btn.textContent = "⤢";
    (cv.parentElement).append(btn); if (getComputedStyle(cv.parentElement).position === "static") cv.parentElement.style.position = "relative";
    btn.onclick = () => {
      const head = fig.querySelector(".panel-head span, .scope-head span:nth-child(2)")?.textContent || "";
      const cap = fig.querySelector("figcaption")?.textContent || "", src = fig.querySelector(".src")?.outerHTML || "";
      openPop(`<p class="eyebrow mono">${esc(head)}</p><canvas class="pop-cv"></canvas><p class="mono pop-cap">${esc(cap)}</p>${src}`, true);
      const pc = body.querySelector(".pop-cv"); pc.width = cv.width; pc.height = cv.height; const px = pc.getContext("2d");
      const tick = () => { if (!dlg.open || !body.contains(pc)) return; try { px.drawImage(cv, 0, 0); } catch {} requestAnimationFrame(tick); }; tick();
    };
  });

  // credential popups: the matching career entry
  const tl = $$(".timeline > li"), map = ["phd", [0], [1], [2], [3], [4], [5, 6]];
  $$(".creds li").forEach((li, i) => { li.tabIndex = 0; li.setAttribute("role", "button");
    const go = () => { if (!map[i]) return document.querySelector("#publications").scrollIntoView({ behavior: "smooth" });
      if (map[i] === "phd") return openPop(`<p class="eyebrow mono">Education</p><h3 class="pop-t">Dr. Sidharth Pancholi, PhD</h3><p>Doctorate in <b>Biomedical Engineering</b>: biomedical signal processing, EMG/EEG, embedded hardware and machine learning for human–machine interfaces.</p>`);
      openPop(`<p class="eyebrow mono">Career</p><ol class="timeline pop-tl">${map[i].map((k) => `<li>${tl[k]?.innerHTML || ""}</li>`).join("")}</ol>`); };
    li.onclick = go; li.onkeydown = (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); go(); } }; });

  // publication popups
  $("#pubs")?.addEventListener("click", (e) => {
    if (e.target.closest("a")) return; const li = e.target.closest("li.pub"); if (!li) return;
    const t = li.querySelector(".t")?.textContent, p = S.publications.find((q) => q.t === t); if (!p) return;
    const tags = { emg: "EMG & prosthetics", eeg: "EEG & BCI", ml: "Machine learning", hw: "Hardware", phys: "Physiology", img: "Imaging" };
    openPop(`<p class="eyebrow mono">${esc(p.y)} · ${esc(p.v)}</p><h3 class="pop-t">${esc(p.t)}</h3>${p.a ? `<p class="pop-a">${esc(p.a)}</p>` : ""}
      <ul class="chips mono">${(p.tags || []).map((k) => `<li>${esc(tags[k] || k)}</li>`).join("")}${p.star ? "<li>★ selected</li>" : ""}</ul>
      ${p.doi ? `<p><a class="btn primary" href="https://doi.org/${esc(p.doi)}" target="_blank" rel="noopener">Read the paper ↗</a> <span class="mono pop-doi">doi:${esc(p.doi)}</span></p>` : ""}`);
  });

  // 3D CT volume: the 34 real slices stacked in depth, drag to rotate
  (() => {
    const fig = $(".ct-viewer"), S2 = I.ctseries; if (!fig || !S2) return;
    const head = fig.querySelector(".panel-head span:last-child"), b = document.createElement("button");
    b.className = "mini"; b.id = "ct-3d"; b.setAttribute("aria-pressed", "false"); b.textContent = "3D"; head.prepend(b, " ");
    const stage = fig.querySelector(".stage"), vol = document.createElement("div"); vol.className = "vol3d"; vol.hidden = true;
    vol.innerHTML = `<canvas width="900" height="900"></canvas><p class="vol-hint mono">drag to rotate · 34 real axial slices, rendered in 3D</p>`; stage.append(vol);
    const vc = vol.querySelector("canvas"), vx = vc.getContext("2d"), sl = []; let built = false, rx = 58, rz = -25, auto = true, raf;
    const build = async () => { built = true;
      await Promise.all(S2.slices.map(async (u, k) => { let im; try { im = await load(u); } catch { return; }
        const cv = document.createElement("canvas"); cv.width = cv.height = 320; const cx = cv.getContext("2d"); cx.drawImage(im, 0, 0, 320, 320);
        try { const d = cx.getImageData(0, 0, 320, 320); for (let i = 0; i < d.data.length; i += 4) { const p = i / 4, px = p % 320 - 160, py = (p / 320 | 0) - 160, inside = px * px + py * py < 140 * 140;
          const v = inside ? d.data[i] : 0, t = k / 33, bone = v > 205;
          if (v < 70) { d.data[i + 3] = 0; continue; }
          d.data[i] = bone ? 235 : 46 + 132 * t; d.data[i + 1] = bone ? 240 : 230 - 90 * t; d.data[i + 2] = bone ? 255 : 200 + 55 * t; d.data[i + 3] = bone ? 70 : 26 + 60 * (v - 70) / 135; } cx.putImageData(d, 0, 0); } catch {}
        sl[k] = cv; })); };
    const render = () => { const W = 900, N = S2.slices.length, a = rx * Math.PI / 180, r = rz * Math.PI / 180, dz = 9.5;
      vx.setTransform(1, 0, 0, 1, 0, 0); vx.fillStyle = "#010309"; vx.fillRect(0, 0, W, W);
      const c = Math.cos(r), s = Math.sin(r), ca = Math.cos(a), sa = Math.sin(a), sc = 1.55;
      for (let k = 0; k < N; k++) { const cv = sl[k]; if (!cv) continue; const z = (k - (N - 1) / 2) * dz;
        // plane at height z: rotate about the vertical axis, tilt towards the viewer (orthographic)
        vx.setTransform(sc * c, sc * s * ca, -sc * s, sc * c * ca, W / 2, W / 2 - z * sa * sc);
        const cur = k === +$("#ct-slice").value - 1; vx.globalAlpha = cur ? 1 : .9; vx.drawImage(cv, -160, -160);
        if (cur) { vx.strokeStyle = "#2ee6c8"; vx.lineWidth = 2 / sc; vx.strokeRect(-150, -150, 300, 300); vx.globalAlpha = .5; vx.drawImage(cv, -160, -160); } }
      vx.globalAlpha = 1; vx.setTransform(1, 0, 0, 1, 0, 0); };
    const spin = () => { if (auto) rz += 0.3; render(); raf = requestAnimationFrame(spin); };
    b.onclick = () => { const on = vol.hidden; vol.hidden = !on; b.setAttribute("aria-pressed", on); if (on) { if (!built) build(); spin(); } else cancelAnimationFrame(raf); };
    let drag = null; vol.addEventListener("pointerdown", (e) => { drag = [e.clientX, e.clientY, rx, rz]; auto = false; vol.setPointerCapture(e.pointerId); });
    vol.addEventListener("pointermove", (e) => { if (!drag) return; rz = drag[3] + (e.clientX - drag[0]) * 0.5; rx = Math.max(0, Math.min(89, drag[2] - (e.clientY - drag[1]) * 0.4)); });
    vol.addEventListener("pointerup", () => (drag = null));
  })();

  /* ---------------------------------------------------------- floating "Want to collaborate?" */
  (() => {
    if (!S.email) return; // shown once an address is set in data.js
    const fab = document.createElement("div"); fab.className = "collab";
    fab.innerHTML = `<button class="collab-btn" aria-expanded="false" aria-controls="collab-card"><span class="pulse"></span>Want to collaborate?</button>
      <form class="collab-card" id="collab-card" hidden>
        <button type="button" class="collab-x" aria-label="Close">×</button>
        <p class="eyebrow mono">Get in touch</p>
        <h3>Let's work together</h3>
        <p class="small">Research collaboration, joining a project, an invited talk or teaching. Your message goes straight to my inbox.</p>
        <div class="collab-kind mono" role="radiogroup" aria-label="Topic">
          <label><input type="radio" name="k" value="Research collaboration" checked><span>Collaborate</span></label>
          <label><input type="radio" name="k" value="Work with me"><span>Work with me</span></label>
          <label><input type="radio" name="k" value="Invited talk / teaching"><span>Talk · teaching</span></label>
        </div>
        <input name="n" placeholder="Your name" autocomplete="name" required>
        <input name="o" placeholder="Organisation (optional)" autocomplete="organization">
        <textarea name="m" rows="3" placeholder="What would you like to work on?" required></textarea>
        <button class="btn primary" type="submit">Send email ✉</button>
        <p class="mono small collab-mail"></p>
      </form>`;
    document.body.append(fab);
    const btn = fab.querySelector(".collab-btn"), card = fab.querySelector(".collab-card"), mail = S.email;
    fab.querySelector(".collab-mail").innerHTML = mail ? `or write to <a href="mailto:${esc(mail)}">${esc(mail)}</a> <button type="button" class="mini copy-mail">copy</button>` : "";
    { const cb = fab.querySelector(".copy-mail"); if (cb) cb.onclick = async () => { try { await navigator.clipboard.writeText(mail); cb.textContent = "copied ✓"; } catch { cb.textContent = "select & copy"; } setTimeout(() => (cb.textContent = "copy"), 1800); }; }
    const show = (on) => { card.hidden = !on; btn.setAttribute("aria-expanded", on); fab.classList.toggle("open", on); if (on) card.querySelector("[name=n]").focus(); };
    btn.onclick = () => show(card.hidden); fab.querySelector(".collab-x").onclick = () => show(false);
    document.addEventListener("keydown", (e) => { if (e.key === "Escape" && !card.hidden) show(false); });
    document.addEventListener("pointerdown", (e) => { if (!card.hidden && !fab.contains(e.target)) show(false); });
    card.onsubmit = (e) => { e.preventDefault(); if (!mail) return; const f = new FormData(card);
      const sub = `${f.get("k")}: ${f.get("n")}${f.get("o") ? " (" + f.get("o") + ")" : ""}`;
      location.href = `mailto:${mail}?subject=${encodeURIComponent(sub)}&body=${encodeURIComponent(f.get("m") + "\n\n— " + f.get("n"))}`; };
    $$('a[data-collab]').forEach((a) => a.addEventListener("click", (e) => { e.preventDefault(); show(true); }));
  })();

  /* ---------------------------------------------------------- scroll progress + section dots */
  (() => {
    const bar = $(".progress span"), dots = $(".dots"), secs = $$("main > section[id]").filter((s) => !s.hidden);
    const names = { career: "Career", radiology: "CT · MRI · X-ray", eye: "OCT · Fundus", ai: "AI", chronic: "Chronic care", neuro: "Signals & BCI", hardware: "Hardware", publications: "Publications", contact: "Contact" };
    dots.innerHTML = `<a href="#top" aria-label="Top"><span>Top</span></a>` + secs.map((s) => `<a href="#${s.id}" aria-label="${names[s.id] || s.id}"><span>${names[s.id] || s.id}</span></a>`).join("");
    const links = $$("a", dots);
    const upd = () => { const H = document.documentElement.scrollHeight - innerHeight; bar.style.transform = `scaleX(${H > 0 ? scrollY / H : 0})`;
      let k = 0; secs.forEach((s, i) => { if (s.getBoundingClientRect().top < innerHeight * .4) k = i + 1; }); links.forEach((a, i) => a.classList.toggle("on", i === k)); };
    addEventListener("scroll", upd, { passive: true }); upd();
  })();

  /* ---------------------------------------------------------- EEG 3D waterfall (real STFT on a simulated signal) */
  (() => {
    const c = $("#wf"); if (!c) return; const x = c.getContext("2d"), W = 1200, H = 560, FS = 250, NF = 256, ROWS = 46, HOP = 25;
    const fft = (re, im) => { const n = re.length; for (let i = 1, j = 0; i < n; i++) { let b = n >> 1; for (; j & b; b >>= 1) j ^= b; j ^= b; if (i < j) { [re[i], re[j]] = [re[j], re[i]]; [im[i], im[j]] = [im[j], im[i]]; } }
      for (let len = 2; len <= n; len <<= 1) { const a = -2 * Math.PI / len, wr = Math.cos(a), wi = Math.sin(a);
        for (let i = 0; i < n; i += len) { let cr = 1, ci = 0; for (let j = 0; j < len / 2; j++) { const ur = re[i + j], ui = im[i + j], vr = re[i + j + len / 2] * cr - im[i + j + len / 2] * ci, vi = re[i + j + len / 2] * ci + im[i + j + len / 2] * cr;
          re[i + j] = ur + vr; im[i + j] = ui + vi; re[i + j + len / 2] = ur - vr; im[i + j + len / 2] = ui - vi; const t = cr * wr - ci * wi; ci = cr * wi + ci * wr; cr = t; } } } };
    const hann = Float32Array.from({ length: NF }, (_, i) => .5 - .5 * Math.cos(2 * Math.PI * i / (NF - 1)));
    const buf = new Float32Array(NF), rows = []; let n = 0, ph = [0, 0, 0, 0], closed = false, sw = 0, pink = 0, br = 0;
    const sample = () => { const t = n / FS; if (t - sw > (closed ? 4 : 5)) { closed = !closed; sw = t; $("#wf-state").textContent = closed ? "eyes closed · α ↑" : "eyes open · β"; $("#wf-state").classList.toggle("on", closed); }
      const fr = [2.2, 6, 10.2 + .4 * Math.sin(t * .7), 19 + 2 * Math.sin(t * .3)], amp = [1.1, .55, closed ? 2.3 : .35, closed ? .25 : .6];
      let v = 0; for (let i = 0; i < 4; i++) { ph[i] += 2 * Math.PI * fr[i] / FS; v += amp[i] * Math.sin(ph[i]); }
      br = .98 * br + .2 * (Math.random() - .5); pink = .9 * pink + (Math.random() - .5); n++; return v + .35 * pink + br; };
    for (let i = 0; i < NF; i++) buf[i] = sample();
    const BIN = FS / NF, KMAX = Math.round(40 / BIN), bandCol = (f) => f < 4 ? [122, 167, 255] : f < 8 ? [178, 140, 255] : f < 13 ? [46, 230, 200] : f < 30 ? [242, 200, 107] : [255, 122, 154];
    let visible = false; new IntersectionObserver((es) => (visible = es[0].isIntersecting)).observe(c);
    let acc = 0, last = performance.now();
    const step = () => { buf.copyWithin(0, HOP); for (let i = NF - HOP; i < NF; i++) buf[i] = sample();
      const re = Float32Array.from(buf, (v, i) => v * hann[i]), im = new Float32Array(NF); fft(re, im);
      const p = []; for (let k = 1; k <= KMAX; k++) p.push(Math.log1p((re[k] ** 2 + im[k] ** 2) / 40)); rows.unshift(p); if (rows.length > ROWS) rows.pop(); };
    for (let i = 0; i < ROWS; i++) step();
    const draw = (now) => { requestAnimationFrame(draw); if (!visible) { last = now; return; }
      acc += now - last; last = now; while (acc > 100) { step(); acc -= 100; } // 10 spectra a second
      x.fillStyle = "#03060c"; x.fillRect(0, 0, W, H);
      const L = 150, R = 1110, B = 500, depthX = 220, depthY = 300;
      // floor grid
      x.strokeStyle = "rgba(255,255,255,.05)"; x.lineWidth = 1;
      for (let f = 0; f <= 40; f += 5) { const x0 = L + (f / 40) * (R - L - depthX); x.beginPath(); x.moveTo(x0, B); x.lineTo(x0 + depthX, B - depthY); x.stroke();
        x.fillStyle = "#6f7c99"; x.font = "13px JetBrains Mono, monospace"; x.fillText(`${f}`, x0 - 6, B + 22); }
      x.fillText("Hz", R - depthX + 12, B + 22); x.save(); x.translate(L - 40, B - 60); x.rotate(-Math.atan2(depthY, depthX)); x.fillText("time →", 0, 0); x.restore();
      for (let r = rows.length - 1; r >= 0; r--) { const p = rows[r], z = r / ROWS, ox = L + z * depthX, oy = B - z * depthY, sc = (R - L - depthX) / KMAX, hmax = 150;
        x.beginPath(); x.moveTo(ox, oy); p.forEach((v, k) => x.lineTo(ox + (k + 1) * sc, oy - Math.min(1, v / 3.2) * hmax)); x.lineTo(ox + KMAX * sc, oy); x.closePath();
        x.fillStyle = `rgba(3,6,12,${.92})`; x.fill();
        const g = x.createLinearGradient(ox, 0, ox + KMAX * sc, 0); for (const f of [2, 6, 10.5, 20, 35]) { const [a, b2, cc] = bandCol(f); g.addColorStop(Math.min(1, f / 40), `rgba(${a},${b2},${cc},${.95 - z * .8})`); }
        x.strokeStyle = g; x.lineWidth = r === 0 ? 2.6 : 1.3; if (r === 0) { x.shadowColor = "#2ee6c8"; x.shadowBlur = 14; } x.stroke(); x.shadowBlur = 0; }
      // band labels on the front ridge
      [["δ", 2.5], ["θ", 6], ["α", 10.5], ["β", 21]].forEach(([s, f]) => { const [a, b2, cc] = bandCol(f), xx = L + (f / 40) * (R - L - depthX);
        x.fillStyle = `rgb(${a},${b2},${cc})`; x.font = "600 18px JetBrains Mono, monospace"; x.fillText(s, xx - 5, B + 48); });
    };
    requestAnimationFrame(draw);
  })();

  /* ---------------------------------------------------------- acquisition chain: the signal after each stage */
  (() => {
    const c = $("#chain"); if (!c) return; const x = c.getContext("2d"), W = 1520, H = 250, FS = 1000, NS = 600;
    const ST = [["electrode", "µV · drift + 50 Hz hum", "#ff7a9a"], ["INA ×1000", "amplified", "#f2c86b"], ["HPF 0.5 Hz", "drift removed", "#7aa7ff"], ["notch 50 Hz", "hum removed", "#b28cff"], ["24-bit ADC", "sampled · 1 kS/s", "#2ee6c8"]];
    let t = 0, visible = false; new IntersectionObserver((es) => (visible = es[0].isIntersecting)).observe(c);
    const emg = (s) => { const u = (s / FS) % 2, env = Math.exp(-((u - 1) ** 2) / .06); return env * (Math.sin(s * .9) * .5 + Math.sin(s * 1.7 + 1) * .3 + Math.sin(s * 3.1) * .2 + (Math.sin(s * 12.9898) * 43758.5453 % 1) * .6); };
    const draw = () => { requestAnimationFrame(draw); if (!visible) return; t += 8;
      x.fillStyle = "#03060c"; x.fillRect(0, 0, W, H); const pw = W / 5;
      ST.forEach(([name, sub, col], k) => { const x0 = k * pw + 14, w = pw - 28, y0 = 46, h = 150;
        x.fillStyle = "rgba(255,255,255,.03)"; x.fillRect(x0, y0, w, h); x.strokeStyle = "rgba(255,255,255,.07)"; x.strokeRect(x0, y0, w, h);
        x.beginPath(); x.moveTo(x0, y0 + h / 2); x.lineTo(x0 + w, y0 + h / 2); x.strokeStyle = "rgba(255,255,255,.06)"; x.stroke();
        x.strokeStyle = col; x.lineWidth = 2; x.shadowColor = col; x.shadowBlur = 8; x.beginPath();
        for (let i = 0; i < NS; i++) { const s = t + i, tt = s / FS, e = emg(s), drift = 1.6 * Math.sin(tt * 1.3) + .8 * Math.sin(tt * .4), hum = .9 * Math.sin(2 * Math.PI * 50 * tt);
          let v = k === 0 ? (e * .25 + drift * .35 + hum * .35) : k === 1 ? (e * .5 + drift * .7 + hum * .7) : k === 2 ? (e * .7 + hum * .7) : (e * .8);
          if (k === 4) v = Math.round(v * 6) / 6;
          const px = x0 + (i / (NS - 1)) * w, py = y0 + h / 2 - Math.max(-1, Math.min(1, v / 1.6)) * (h / 2 - 6);
          if (k === 4 && i) { x.lineTo(px, x._py); } i ? x.lineTo(px, py) : x.moveTo(px, py); x._py = py; }
        x.stroke(); x.shadowBlur = 0;
        x.fillStyle = col; x.font = "600 20px JetBrains Mono, monospace"; x.fillText(name, x0, 30); x.fillStyle = "#6f7c99"; x.font = "17px JetBrains Mono, monospace"; x.fillText(sub, x0, y0 + h + 30);
        if (k < 4) { x.fillStyle = "#ffffff33"; x.font = "26px Inter, sans-serif"; x.fillText("→", x0 + w + 2, y0 + h / 2 + 8); } });
    };
    requestAnimationFrame(draw);
  })();

  /* ---------------------------------------------------------- OCT: 3D retinal thickness ribbon from the detected layers */
  document.addEventListener("oct-layers", (ev) => {
    const c = $("#octth"); if (!c) return; const x = c.getContext("2d"), W = 1230, H = 300, { ilm, rpe } = ev.detail;
    const th0 = ilm.map((v, i) => (v > 0 && rpe[i] > 0 ? rpe[i] - v : NaN)), th = th0.map((_, i) => { let s = 0, k = 0; for (let j = i - 12; j <= i + 12; j++) if (!isNaN(th0[j])) { s += th0[j]; k++; } return k ? s / k : NaN; }), ok = th.filter((v) => !isNaN(v)), lo = Math.min(...ok), hi = Math.max(...ok);
    const n = th.length, c0 = Math.floor(n * .2), c1 = Math.floor(n * .8); let fi = c0; for (let i = c0; i < c1; i++) if (th[i] < th[fi]) fi = i;
    const col = (u) => { const a = [[122, 167, 255], [46, 230, 200], [242, 200, 107], [255, 122, 154]], s = Math.min(.999, Math.max(0, u)) * 3, k = s | 0, f = s - k; return a[k].map((v, j) => v + (a[k + 1][j] - v) * f); };
    let visible = false; new IntersectionObserver((es) => (visible = es[0].isIntersecting)).observe(c);
    const draw = (now) => { requestAnimationFrame(draw); if (!visible) return; const t = now / 1000, tilt = .55 + .12 * Math.sin(t * .5);
      x.fillStyle = "#03060c"; x.fillRect(0, 0, W, H); const L = 60, R = W - 60, base = 250, depth = 70 * tilt, hs = 150 / (hi - lo + 1e-6);
      const X = (i) => L + (i / (n - 1)) * (R - L - 60), step = 3;
      for (const pass of [0, 1]) for (let i = 0; i < n - step; i += step) { if (isNaN(th[i]) || isNaN(th[i + step])) continue;
        const u = (th[i] - lo) / (hi - lo), y1 = base - 20 - (th[i] - lo) * hs * .9, y2 = base - 20 - (th[i + step] - lo) * hs * .9, [r, g, b] = col(u);
        if (pass === 0) { x.fillStyle = `rgba(${r},${g},${b},.9)`; x.beginPath(); x.moveTo(X(i), y1); x.lineTo(X(i + step) + .6, y2); x.lineTo(X(i + step) + 60.6, y2 - depth); x.lineTo(X(i) + 60, y1 - depth); x.closePath(); x.fill(); }
        else { x.fillStyle = `rgb(${r * .4 | 0},${g * .4 | 0},${b * .4 | 0})`; x.beginPath(); x.moveTo(X(i), y1); x.lineTo(X(i + step) + .6, y2); x.lineTo(X(i + step) + .6, base); x.lineTo(X(i), base); x.closePath(); x.fill(); } }
      x.strokeStyle = "rgba(255,255,255,.12)"; x.beginPath(); x.moveTo(L, base); x.lineTo(R - 60, base); x.lineTo(R, base - depth); x.stroke();
      const fx = X(fi), fy = base - 20 - (th[fi] - lo) * hs * .9; x.strokeStyle = "#fff"; x.setLineDash([4, 5]); x.beginPath(); x.moveTo(fx + 30, fy - depth / 2 - 6); x.lineTo(fx + 30, 34); x.stroke(); x.setLineDash([]);
      x.fillStyle = "#e9eef8"; x.font = "600 15px JetBrains Mono, monospace"; x.fillText("foveal pit · thinnest point", fx + 38, 30);
      x.fillStyle = "#6f7c99"; x.font = "13px JetBrains Mono, monospace"; x.fillText("retinal thickness (RPE − ILM) along the scan, from the detected layers", L, H - 14);
      const g2 = x.createLinearGradient(W - 230, 0, W - 70, 0); [0, .33, .66, 1].forEach((u) => { const [r, g, b] = col(u); g2.addColorStop(u, `rgb(${r},${g},${b})`); });
      x.fillStyle = g2; x.fillRect(W - 230, 18, 160, 8); x.fillStyle = "#a9b4cc"; x.fillText("thin", W - 230, 44); x.fillText("thick", W - 108, 44); };
    requestAnimationFrame(draw);
  });

  /* ---------------------------------------------------------- phone menu */
  (() => { const hd = $(".nav"), b = $(".menu-btn"); if (!b) return;
    const set = (on) => { hd.classList.toggle("open", on); b.setAttribute("aria-expanded", on); };
    b.onclick = () => set(!hd.classList.contains("open")); $$("#site-nav a").forEach((a) => (a.onclick = () => set(false)));
    document.addEventListener("keydown", (e) => { if (e.key === "Escape") set(false); }); })();

  /* ---------------------------------------------------------- selected papers: 3D flip cards */
  (() => { const box = $("#flips"); if (!box) return;
    const TAG = { emg: "EMG & prosthetics", eeg: "EEG & BCI", ml: "AI / ML", hw: "Hardware", phys: "Physiological sensing", img: "Medical imaging" };
    const sel = S.publications.filter((p) => p.star).sort((a, b) => b.y - a.y).slice(0, 6);
    box.innerHTML = sel.map((p, i) => `<article class="flip" tabindex="0" style="--d:${i * 80}ms"><div class="flip-in">
      <div class="face front"><span class="mono fy">${esc(p.y)} · ${esc(p.v)}</span><h3>${esc(p.t)}</h3><span class="mono hint">tap or hover ↻</span></div>
      <div class="face back"><p class="bt">${esc(p.t)}</p><ul class="chips mono">${(p.tags || []).map((t) => `<li>${esc(TAG[t] || t)}</li>`).join("")}</ul>${p.a ? `<p class="fa">${esc(p.a)}</p>` : ""}
        ${p.doi ? `<a class="btn primary" href="https://doi.org/${esc(p.doi)}" target="_blank" rel="noopener">Read the paper ↗</a>` : ""}</div></div></article>`).join("");
    $$(".flip", box).forEach((f) => { f.onclick = (e) => { if (!e.target.closest("a")) f.classList.toggle("on"); }; f.onkeydown = (e) => { if (e.key === "Enter") f.classList.toggle("on"); }; });
  })();

  /* ---------------------------------------------------------- cursor light + magnetic buttons */
  if (fine && !reduce) {
    const gl = $(".glow"); let tx = -999, ty = -999, cx = -999, cy = -999;
    addEventListener("pointermove", (e) => { tx = e.clientX; ty = e.clientY; }, { passive: true });
    const loop = () => { cx += (tx - cx) * .12; cy += (ty - cy) * .12; gl.style.setProperty("--gx", cx + "px"); gl.style.setProperty("--gy", cy + "px"); requestAnimationFrame(loop); }; loop();
    $$(".btn, .collab-btn").forEach((b) => {
      b.addEventListener("pointermove", (e) => { const r = b.getBoundingClientRect(); b.style.transform = `translate(${(e.clientX - r.left - r.width / 2) * .18}px, ${(e.clientY - r.top - r.height / 2) * .28}px)`; });
      b.addEventListener("pointerleave", () => (b.style.transform = ""));
    });
  }

  /* ---------------------------------------------------------- career line fills with scroll */
  (() => { const tl = $("#career .timeline"); if (!tl) return; const items = $$(":scope > li", tl);
    const upd = () => { const r = tl.getBoundingClientRect(), p = Math.max(0, Math.min(1, (innerHeight * .6 - r.top) / r.height)); tl.style.setProperty("--tl", p);
      items.forEach((li) => li.classList.toggle("lit", li.getBoundingClientRect().top < innerHeight * .6)); };
    addEventListener("scroll", upd, { passive: true }); upd(); })();

  /* ---------------------------------------------------------- chunking lab: patch size → tokens → attention cost */
  (async () => {
    const c = $("#chunk"); if (!c || !I.fundus) return; const x = c.getContext("2d"), N = 560, PS = [8, 14, 16, 32];
    let im; try { im = await load(I.fundus.src); } catch { return; }
    let res = 224, pi = 2, t0 = performance.now();
    const fmt = (v) => v.toLocaleString("en-US"), maxA = (448 / 8) ** 4;
    const upd = () => { const p = PS[pi], g = Math.floor(res / p), n = g * g, a = n * n;
      $("#ch-p").textContent = `${p} px`; $("#ch-g").textContent = `${g} × ${g}`; $("#ch-n").textContent = fmt(n); $("#ch-d").textContent = fmt(p * p * 3); $("#ch-a").textContent = fmt(a);
      $("#ch-bar").style.width = `${Math.max(1.5, Math.sqrt(a / maxA) * 100)}%`; t0 = performance.now(); };
    $("#ch-ps").oninput = (e) => { pi = +e.target.value; upd(); };
    $$("[data-res]").forEach((b) => (b.onclick = () => { res = +b.dataset.res; $$("[data-res]").forEach((q) => q.setAttribute("aria-pressed", q === b)); upd(); }));
    let visible = false; new IntersectionObserver((es) => (visible = es[0].isIntersecting)).observe(c);
    const draw = (now) => { requestAnimationFrame(draw); if (!visible) return;
      const p = PS[pi], g = Math.floor(res / p), cs = N / g, e = Math.min(1, (now - t0) / 900);
      x.drawImage(im, 0, 0, N, N); x.fillStyle = "rgba(3,6,12,.25)"; x.fillRect(0, 0, N, N);
      x.strokeStyle = "rgba(46,230,200,.75)"; x.lineWidth = g > 40 ? .5 : 1; x.beginPath();
      const lines = Math.ceil(g * e); for (let i = 0; i <= lines; i++) { x.moveTo(i * cs, 0); x.lineTo(i * cs, N); x.moveTo(0, i * cs); x.lineTo(N, i * cs); } x.stroke();
      // highlight one patch and show its token index
      const k = Math.floor(now / 700) % (g * g), px = (k % g) * cs, py = Math.floor(k / g) * cs;
      x.fillStyle = "rgba(46,230,200,.28)"; x.fillRect(px, py, cs, cs); x.strokeStyle = "#fff"; x.lineWidth = 2; x.strokeRect(px, py, cs, cs);
      x.font = "600 14px JetBrains Mono, monospace"; const lab = `token #${k + 1}`, tw = x.measureText(lab).width + 12, lx = Math.min(N - tw - 4, px), ly = py > 30 ? py - 6 : py + cs + 20;
      x.fillStyle = "rgba(3,6,12,.85)"; x.fillRect(lx, ly - 16, tw, 22); x.fillStyle = "#2ee6c8"; x.fillText(lab, lx + 6, ly); };
    upd(); requestAnimationFrame(draw);
  })();

  /* ---------------------------------------------------------- section headings: words rise in 3D */
  if (!reduce && "IntersectionObserver" in window) {
    const split = (el) => { let i = 0; const walk = (n) => { [...n.childNodes].forEach((ch) => {
      if (ch.nodeType === 3) { const f = document.createDocumentFragment(); ch.textContent.split(/(\s+)/).forEach((w) => { if (!w) return;
        if (/^\s+$/.test(w)) f.append(w); else { const s = document.createElement("span"); s.className = "w"; s.style.setProperty("--i", i++); s.textContent = w; f.append(s); } }); ch.replaceWith(f); }
      else if (ch.nodeType === 1) walk(ch); }); }; walk(el); };
    const hs = $$("main h2"); hs.forEach((h) => { split(h); h.classList.add("words"); });
    const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } }), { threshold: .3 });
    hs.forEach((h) => io.observe(h));
  }

  /* ---------------------------------------------------------- DoD wearable: autonomic dysreflexia illustration */
  (() => { const c = $("#adc"); if (!c) return; const x = c.getContext("2d"), W = 1400, H = 420, st = $("#ad-state");
    let vis = false; new IntersectionObserver((es) => (vis = es[0].isIntersecting)).observe(c);
    const ecg = (q) => 1.0 * Math.exp(-((q - .3) ** 2) / .00018) - .2 * Math.exp(-((q - .27) ** 2) / .0001) + .12 * Math.exp(-((q - .12) ** 2) / .0012) + .25 * Math.exp(-((q - .55) ** 2) / .003);
    const torso = () => { x.save(); x.translate(200, 30);
      x.strokeStyle = "#7aa7ff55"; x.lineWidth = 2; x.fillStyle = "#0b1424";
      x.beginPath(); x.ellipse(0, 40, 34, 42, 0, 0, 7); x.fill(); x.stroke(); // head
      x.beginPath(); x.moveTo(-16, 80); x.lineTo(-18, 104); x.quadraticCurveTo(-120, 112, -138, 160); x.lineTo(-150, 360); x.lineTo(150, 360); x.lineTo(138, 160); x.quadraticCurveTo(120, 112, 18, 104); x.lineTo(16, 80); x.closePath(); x.fill(); x.stroke();
      x.strokeStyle = "#7aa7ff22"; x.beginPath(); x.moveTo(0, 110); x.lineTo(0, 300); x.stroke(); // sternum line
      x.restore(); };
    const draw = (now) => { requestAnimationFrame(draw); if (!vis) return; const t = now / 1000, ep = (t % 16) > 9 && (t % 16) < 14; // episode window
      x.clearRect(0, 0, W, H); torso();
      // stellate ganglia (base of neck, either side) and the wearable on the upper chest
      for (const sx of [-34, 34]) { const g = 6 + 3 * Math.sin(t * 4); x.fillStyle = ep ? "#ff7a9a" : "#f2c86b"; x.shadowColor = x.fillStyle; x.shadowBlur = ep ? 22 : 10; x.beginPath(); x.arc(200 + sx, 138, g, 0, 7); x.fill(); }
      x.shadowBlur = 0; x.fillStyle = "#a9b4cc"; x.font = "18px JetBrains Mono, monospace"; x.fillText("stellate ganglia", 252, 130);
      x.fillStyle = "#13233a"; x.strokeStyle = "#2ee6c8"; x.lineWidth = 2; x.beginPath(); x.roundRect(150, 168, 100, 46, 10); x.fill(); x.stroke();
      x.fillStyle = "#2ee6c8"; x.fillText("wearable", 166, 196); x.beginPath(); x.arc(240, 178, 3 + (Math.sin(t * 8) > 0 ? 1.5 : 0), 0, 7); x.fill();
      // radio link to the traces
      x.strokeStyle = "#2ee6c855"; x.setLineDash([5, 7]); x.lineDashOffset = -t * 40; x.beginPath(); x.moveTo(252, 190); x.bezierCurveTo(340, 190, 360, 120, 440, 110); x.stroke(); x.setLineDash([]);
      // traces
      const X0 = 450, X1 = W - 30, hr = ep ? 52 : 74, span = 4;
      x.fillStyle = "#ff7a9a"; x.fillText(`ECG · ${hr} bpm`, X0, 40);
      x.strokeStyle = "#ff7a9a"; x.lineWidth = 2; x.beginPath();
      for (let px = X0; px <= X1; px += 2) { const tt = t - (X1 - px) / (X1 - X0) * span, v = ecg(((tt * hr / 60) % 1 + 1) % 1); const y = 140 - v * 70; px === X0 ? x.moveTo(px, y) : x.lineTo(px, y); } x.stroke();
      x.fillStyle = "#b28cff"; x.fillText("sympathetic band (high-frequency, from the same electrodes)", X0, 210);
      x.strokeStyle = "#b28cff"; x.lineWidth = 1; x.beginPath();
      for (let px = X0; px <= X1; px += 1.5) { const tt = t - (X1 - px) / (X1 - X0) * span, burst = Math.max(0, Math.sin(tt * 2.3)) ** 6 * ((tt % 16) > 9 && (tt % 16) < 14 ? 1 : .22);
        const n = (Math.sin(px * 12.9898 + tt * 78.233) * 43758.5453) % 1; const y = 300 + n * (8 + burst * 80); px === X0 ? x.moveTo(px, y) : x.lineTo(px, y); } x.stroke();
      if (ep) { x.fillStyle = "rgba(255,122,154,.12)"; x.fillRect(X0, 230, X1 - X0, 140); x.fillStyle = "#ff7a9a"; x.font = "600 20px Inter, sans-serif"; x.fillText("⚠ sympathetic surge + bradycardia → possible dysreflexia episode", X0, 396); }
      if (st) { const cls = ep ? "ad-alert" : "ad-ok"; if (st.className !== cls) { st.className = cls; st.textContent = ep ? "episode flagged" : "monitoring"; } } };
    requestAnimationFrame(draw);
  })();

})();
