/* MPG Producciones — motor de mini juegos audiovisuales (3 rondas, puntaje, CTA) */
(() => {
  "use strict";
  const $ = (s) => document.querySelector(s);
  const el = (t, c, h) => { const e = document.createElement(t); if (c) e.className = c; if (h != null) e.innerHTML = h; return e; };
  const rand = (a, b) => a + Math.random() * (b - a);
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const CONTACT = "https://www.mpgproducciones.com.ar/#contacto";
  const TRI = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 3l18 6-12 12z" fill="#4B2E83"/><path d="M5 6l16 4-11 9z" fill="#2647D6" opacity=".9"/><path d="M6 10l14 2-10 8z" fill="#5FA83D" opacity=".9"/><path d="M8 13l12 0-9 7z" fill="#E0262B" opacity=".95"/></svg>';

  let ac = null;
  function tone(f, d = 0.1, type = "sine", v = 0.15, slide) {
    try {
      ac = ac || new (window.AudioContext || window.webkitAudioContext)();
      const t = ac.currentTime, o = ac.createOscillator(), g = ac.createGain();
      o.type = type; o.frequency.setValueAtTime(f, t); if (slide) o.frequency.exponentialRampToValueAtTime(slide, t + d);
      g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(0.001, t + d);
      o.connect(g); g.connect(ac.destination); o.start(t); o.stop(t + d + 0.02);
    } catch (e) {}
  }
  function noise(d = 0.12, v = 0.3) {
    try {
      ac = ac || new (window.AudioContext || window.webkitAudioContext)();
      const n = ac.sampleRate * d, buf = ac.createBuffer(1, n, ac.sampleRate), ch = buf.getChannelData(0);
      for (let i = 0; i < n; i++) ch[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / n, 3);
      const s = ac.createBufferSource(), g = ac.createGain(); g.gain.value = v;
      s.buffer = buf; s.connect(g); g.connect(ac.destination); s.start();
    } catch (e) {}
  }
  const sfx = {
    tick: () => tone(1200, 0.05, "square", 0.06),
    beat: () => tone(880, 0.08, "triangle", 0.18),
    count: () => tone(520, 0.12, "triangle", 0.15),
    go: () => tone(880, 0.2, "triangle", 0.18),
    clap: () => noise(0.12, 0.45),
    shutter: () => { noise(0.05, 0.3); setTimeout(() => noise(0.04, 0.2), 70); },
    win: () => { tone(660, 0.12, "triangle"); setTimeout(() => tone(990, 0.2, "triangle"), 110); },
    bad: () => tone(200, 0.35, "sawtooth", 0.1, 70),
    fanfare: () => [523, 659, 784, 1046].forEach((f, i) => setTimeout(() => tone(f, 0.18, "triangle", 0.14), i * 120))
  };

  window.MPG = { run(cfg) {
    document.body.innerHTML =
      '<div class="wrap"><div class="top"><div class="brand">' + TRI + 'MPG</div><div class="ttl">' + cfg.title + '</div><div class="dots" id="dots"></div></div>' +
      '<div class="cap" id="cap"></div><div class="stage" id="stage"></div><div class="hint" id="hint"></div></div>';
    const stage = $("#stage");
    let gen = 0, round = 0, scores = [], keyTap = null;
    const alive = (g) => g === gen;
    const wait = (ms) => { const g = gen; return new Promise((r) => setTimeout(() => { if (alive(g)) r(); }, ms)); };
    const loop = (fn) => { const g = gen; let last = performance.now();
      const f = (now) => { if (!alive(g)) return; const dt = Math.min(0.05, (now - last) / 1000); last = now; if (fn(dt, now) !== false) requestAnimationFrame(f); };
      requestAnimationFrame(f); };
    const hint = (t) => { $("#hint").textContent = t || ""; };
    const caption = (text) => {
      const c = $("#cap"); c.innerHTML = "";
      const ws = text.split(" ").map((w) => { const s = el("span", "w", w); c.append(s, " "); return s; });
      const g = gen; let i = 0;
      (function step() { if (!alive(g) || i > ws.length) return; ws.forEach((w, j) => { w.classList.toggle("on", j === i); w.classList.toggle("past", j < i); }); i++; setTimeout(step, 220); })();
      return ws.length * 220;
    };
    const banner = async (t, sub, ms = 1000) => {
      const b = el("div", "banner", t + (sub ? "<small>" + sub + "</small>" : "")); stage.appendChild(b);
      requestAnimationFrame(() => b.classList.add("show")); await wait(ms); b.classList.remove("show"); setTimeout(() => b.remove(), 250);
    };
    const burst = (t, good) => { const b = el("div", "burst" + (good ? " good" : ""), t); stage.appendChild(b); return b; };
    const countdown = async () => { for (const n of ["3", "2", "1"]) { sfx.count(); await banner(n, "", 480); } sfx.go(); };
    const onTap = (fn) => { const z = el("div", "tap"); z.addEventListener("pointerdown", (e) => { e.preventDefault(); fn(); }); stage.appendChild(z); keyTap = fn; return z; };
    const counter = (unit) => { const c = el("div", "counter", '<span class="v">0</span><small>' + unit + "</small>"); stage.appendChild(c); return { el: c, set: (v) => { c.querySelector(".v").textContent = v; } }; };
    const shake = () => { stage.classList.remove("shake"); void stage.offsetWidth; stage.classList.add("shake"); };
    const api = { stage, el, wait, loop, hint, caption, banner, burst, countdown, onTap, counter, shake, sfx, rand, clamp, clearTap: () => { keyTap = null; } };
    const dots = () => { const d = $("#dots"); d.innerHTML = ""; for (let i = 0; i < 3; i++) d.appendChild(el("i", i < round ? "done" : i === round ? "now" : "")); };
    const SUBS = ["Para practicar", "¡Más difícil!", "¡La última!"];

    async function start() {
      gen++; const g = gen; stage.innerHTML = ""; stage.style.background = ""; keyTap = null; hint(""); dots();
      if (round === 0) { const ms = caption(cfg.intro); await wait(Math.min(ms + 400, 3400)); if (!alive(g)) return; }
      else caption(cfg.roundText[round]);
      await banner("TOMA " + (round + 1), SUBS[round], 1100); if (!alive(g)) return;
      const res = await cfg.round(api, round); if (!alive(g)) return;
      keyTap = null; scores.push(res); await wait(1600);
      round++; round < 3 ? start() : finish();
    }
    function finish() {
      gen++; dots();
      const avg = Math.round(scores.reduce((a, b) => a + b.pts, 0) / 3);
      const tier = avg >= 80 ? 0 : avg >= 50 ? 1 : 2;
      caption(tier === 0 ? "¡Tenés ojo de profesional!" : tier === 1 ? "¡Bien! Un par de tomas más y llegás." : "Sigue practicando… o déjalo en manos de profesionales 😉");
      const box = el("div", "result");
      box.innerHTML =
        '<div class="d" style="font-size:15px;color:var(--muted)">TU PUNTAJE</div><h2>' + avg + ' pts</h2><div class="lvl">' + cfg.tiers[tier] + "</div>" +
        '<div class="tiers">' + cfg.tiers.map((t, k) => '<div class="' + (k === tier ? "me" : "") + '">' + ["80+", "50-79", "0-49"][k] + "<br>" + t + "</div>").join("") + "</div>" +
        '<div class="rows">' + scores.map((s, k) => '<div class="row"><span>Toma ' + (k + 1) + "</span><b>" + s.label + " · " + s.pts + "</b></div>").join("") + "</div>" +
        '<div class="btns"><button class="btn ghost" data-a="again">🔁 Jugar otra vez</button><button class="btn ghost" data-a="share">📤 Compartir puntaje</button><a class="btn" href="' + CONTACT + '" target="_top">Iniciar un proyecto</a></div>';
      stage.innerHTML = ""; stage.appendChild(box); hint("MPG Producciones · Audiovisual & Contenidos");
      tier === 0 ? sfx.fanfare() : sfx.win();
      box.querySelector('[data-a="again"]').onclick = () => { round = 0; scores = []; start(); };
      const sh = box.querySelector('[data-a="share"]');
      sh.onclick = async () => {
        const text = "Hice " + avg + " pts en «" + cfg.title + "» de MPG Producciones (" + cfg.tiers[tier] + "). ¿Me superás?";
        const url = "https://www.mpgproducciones.com.ar";
        try { if (navigator.share) { await navigator.share({ text, url }); return; } } catch (e) { return; }
        try { await navigator.clipboard.writeText(text + " " + url); sh.textContent = "✅ Copiado"; } catch (e) { sh.textContent = text; }
      };
    }
    document.addEventListener("keydown", (e) => { if ((e.key === " " || e.key === "Enter") && keyTap) { e.preventDefault(); keyTap(); } });
    // pantalla de inicio (el audio necesita un toque para arrancar)
    caption(cfg.intro);
    const intro = el("div", "result");
    intro.innerHTML = '<div style="font-size:64px;line-height:1">' + cfg.icon + '</div><h2 style="font-size:34px">' + cfg.title + '</h2><div style="color:var(--muted);max-width:300px">' + cfg.sub + '</div><div class="btns"><button class="btn">▶ Jugar</button></div>';
    stage.appendChild(intro);
    intro.querySelector("button").onclick = () => { tone(1, 0.01, "sine", 0.0001); start(); };
  } };
})();
