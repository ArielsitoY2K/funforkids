/* Fun for Kids — motor de juegos */
(() => {
  "use strict";
  const $ = (s) => document.querySelector(s);
  const el = (tag, cls, html) => { const e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; };
  const rand = (a, b) => a + Math.random() * (b - a);
  const randi = (a, b) => Math.floor(rand(a, b + 1));
  const shuffle = (arr) => { const a = arr.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

  /* ---------- guardado (puede fallar en modo privado) ---------- */
  const store = {
    get(k, d) { try { const v = localStorage.getItem(k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } },
    set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  };
  let best = store.get("ffk-best", {});
  let soundOn = store.get("ffk-sound", true);

  /* ---------- sonido sintetizado ---------- */
  let ac = null;
  function beep(freq, dur = 0.1, type = "sine", vol = 0.15, slide) {
    if (!soundOn) return;
    try {
      ac = ac || new (window.AudioContext || window.webkitAudioContext)();
      const t = ac.currentTime, o = ac.createOscillator(), g = ac.createGain();
      o.type = type; o.frequency.setValueAtTime(freq, t);
      if (slide) o.frequency.exponentialRampToValueAtTime(slide, t + dur);
      g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.001, t + dur);
      o.connect(g); g.connect(ac.destination); o.start(t); o.stop(t + dur + 0.02);
    } catch (e) {}
  }
  const sfx = {
    tick: () => beep(900, 0.05, "square", 0.05),
    count: () => beep(520, 0.12, "triangle", 0.15),
    go: () => beep(880, 0.22, "triangle", 0.18),
    tap: () => beep(600, 0.06, "triangle", 0.12),
    win: () => { beep(660, 0.12, "triangle"); setTimeout(() => beep(990, 0.2, "triangle"), 110); },
    bad: () => beep(220, 0.4, "sawtooth", 0.12, 70),
    pop: () => beep(300, 0.15, "square", 0.15, 1200),
    fanfare: () => [523, 659, 784, 1046].forEach((f, i) => setTimeout(() => beep(f, 0.18, "triangle", 0.15), i * 120))
  };

  /* ---------- portada ---------- */
  const GAMES = window.GAMES, CATS = window.CATS;
  let filter = "all";
  const cardEmoji = (g) => g.e || g.idle || g.b || (g.pool && g.pool[0]) || g.cup || "🎮";

  function renderChips() {
    const chips = $("#chips"); chips.innerHTML = "";
    const all = el("button", "chip" + (filter === "all" ? " on" : ""), "🌈 Todos (" + GAMES.length + ")");
    all.onclick = () => { filter = "all"; renderChips(); renderGrid(); };
    chips.appendChild(all);
    Object.keys(CATS).forEach((k) => {
      const n = GAMES.filter((g) => g.m === k).length;
      const c = el("button", "chip" + (filter === k ? " on" : ""), CATS[k].icon + " " + CATS[k].name + " (" + n + ")");
      c.onclick = () => { filter = k; renderChips(); renderGrid(); };
      chips.appendChild(c);
    });
  }
  function renderGrid() {
    const grid = $("#grid"); grid.innerHTML = "";
    GAMES.forEach((g, i) => {
      if (filter !== "all" && g.m !== filter) return;
      const cat = CATS[g.m];
      const b = el("button", "card");
      b.style.setProperty("--c", cat.color);
      b.innerHTML =
        '<span class="num">#' + (i + 1) + '</span>' +
        '<span class="emo">' + cardEmoji(g) + '</span>' +
        '<span class="ttl">' + g.t + '</span>' +
        '<span class="cat">' + cat.icon + " " + cat.name + '</span>' +
        (best[i] != null ? '<span class="best">🏆 ' + best[i] + '</span>' : "");
      b.onclick = () => play(i);
      grid.appendChild(b);
    });
  }
  function renderStats() {
    const played = Object.keys(best).length;
    const legends = Object.values(best).filter((v) => v >= 80).length;
    $("#stats").textContent = played
      ? "Jugaste " + played + " de 100 juegos · " + legends + " con nivel LEYENDA 🏆"
      : "¡Elige un juego o tira el dado!";
  }
  function setSound(on) {
    soundOn = on; store.set("ffk-sound", on);
    const b = $("#soundBtn"); b.textContent = on ? "🔊 Sonido" : "🔇 Sin sonido"; b.setAttribute("aria-pressed", String(on));
  }

  /* ---------- sesión de juego ---------- */
  const play$ = $("#play"), stage = $("#stage");
  let S = null;
  const alive = (gen) => S && S.gen === gen;

  function wait(ms) {
    const gen = S && S.gen;
    return new Promise((res) => setTimeout(() => { if (alive(gen)) res(); }, ms));
  }
  function loop(fn) {
    const gen = S.gen; let last = performance.now();
    function f(now) {
      if (!alive(gen)) return;
      const dt = Math.min(0.05, (now - last) / 1000); last = now;
      if (fn(dt, now) !== false) requestAnimationFrame(f);
    }
    requestAnimationFrame(f);
  }
  function caption(text) {
    const c = $("#caption"); c.innerHTML = "";
    const words = text.split(" ").map((w) => { const s = el("span", "w", w); c.appendChild(s); c.appendChild(document.createTextNode(" ")); return s; });
    const gen = S && S.gen; let i = 0;
    (function step() {
      if (!alive(gen) || i > words.length) return;
      words.forEach((w, j) => { w.classList.toggle("on", j === i); w.classList.toggle("past", j < i); });
      i++; setTimeout(step, 230);
    })();
    return words.length * 230;
  }
  const hint = (t) => { $("#hint").textContent = t || ""; };
  async function banner(text, sub, ms = 1000) {
    const b = el("div", "banner", text + (sub ? "<small>" + sub + "</small>" : ""));
    stage.appendChild(b);
    requestAnimationFrame(() => b.classList.add("show"));
    await wait(ms);
    b.classList.remove("show"); setTimeout(() => b.remove(), 250);
  }
  function burst(text, good) {
    const b = el("div", "burst" + (good ? " good" : ""), text);
    stage.appendChild(b);
    return b;
  }
  async function countdown() {
    for (const n of ["3", "2", "1"]) { sfx.count(); await banner(n, "", 520); }
    sfx.go();
  }
  function onTap(fn) {
    const z = el("div", "tapzone");
    z.addEventListener("pointerdown", (e) => { e.preventDefault(); fn(); });
    stage.appendChild(z);
    S.keyTap = fn;
    return z;
  }
  function counter(unit, cls) {
    const c = el("div", "counter" + (cls ? " " + cls : ""), '<span class="v">0</span><small>' + unit + "</small>");
    stage.appendChild(c);
    return { el: c, set: (v) => { c.querySelector(".v").textContent = v; } };
  }
  function shakeStage() { stage.classList.remove("shake"); void stage.offsetWidth; stage.classList.add("shake"); }
  function dots() {
    const d = $("#roundDots"); d.innerHTML = "";
    for (let i = 0; i < 3; i++) d.appendChild(el("i", i < S.round ? "done" : i === S.round ? "now" : ""));
  }

  function play(i) {
    S = { i, g: GAMES[i], round: 0, scores: [], gen: 0, keyTap: null };
    $("#playTitle").textContent = "#" + (i + 1) + " · " + S.g.t;
    play$.hidden = false; document.body.style.overflow = "hidden";
    try { history.replaceState(null, "", "#juego-" + (i + 1)); } catch (e) {}
    startRound();
  }
  function closePlay() {
    if (S) S.gen++;
    S = null; play$.hidden = true; stage.innerHTML = ""; document.body.style.overflow = "";
    try { history.replaceState(null, "", location.pathname); } catch (e) {}
    renderGrid(); renderStats();
  }

  const SUBS = ["Para practicar", "¡Más difícil!", "¡La última!"];
  async function startRound() {
    S.gen++; const gen = S.gen;
    stage.innerHTML = ""; stage.style.background = ""; S.keyTap = null; hint(""); dots();
    const mech = MECH[S.g.m], r = S.round;
    if (r === 0) { const ms = caption(mech.intro(S.g)); await wait(Math.min(ms + 400, 3200)); if (!alive(gen)) return; }
    else caption(mech.roundText ? mech.roundText[r] : SUBS[r]);
    await banner("RONDA " + (r + 1), SUBS[r], 1100);
    if (!alive(gen)) return;
    const res = await mech.round(S.g, r);
    if (!alive(gen)) return;
    S.keyTap = null;
    S.scores.push(res);
    await wait(1600);
    S.round++;
    if (S.round < 3) startRound(); else finish();
  }

  function finish() {
    S.gen++; dots();
    const avg = Math.round(S.scores.reduce((a, b) => a + b.pts, 0) / 3);
    const tier = avg >= 80 ? 0 : avg >= 50 ? 1 : 2;
    const prev = best[S.i];
    if (prev == null || avg > prev) { best[S.i] = avg; store.set("ffk-best", best); }
    caption(tier === 0 ? "¡Sos una leyenda! Desafía a tu familia a superarte." : tier === 1 ? "¡Muy bien! ¿Llegas a leyenda en la próxima?" : "¡Sigue practicando, la próxima sale mejor!");
    const box = el("div", "result");
    box.innerHTML =
      '<div class="big">' + ["🏆", "⭐", "💪"][tier] + "</div>" +
      "<h2>" + avg + " puntos</h2>" +
      (prev != null && avg > prev ? "<div>¡Nuevo récord! (antes " + prev + ")</div>" : prev != null ? "<div>Tu récord: " + Math.max(prev, avg) + "</div>" : "") +
      '<div class="tiers"><div class="t1' + (tier === 0 ? " me" : "") + '">80+<br>LEYENDA</div><div class="t2' + (tier === 1 ? " me" : "") + '">50-79<br>GENIAL</div><div class="t3' + (tier === 2 ? " me" : "") + '">0-49<br>A PRACTICAR</div></div>' +
      '<div class="rows">' + S.scores.map((s, k) => '<div class="row"><span>Ronda ' + (k + 1) + "</span><span>" + s.label + " · " + s.pts + " pts</span></div>").join("") + "</div>" +
      '<div class="btns"><button class="btn btn-green" data-a="again">🔁 Jugar otra vez</button><button class="btn btn-big" data-a="rand">🎲 Otro al azar</button><button class="btn btn-ghost" data-a="home">🏠 Volver</button></div>';
    stage.innerHTML = ""; stage.appendChild(box);
    hint("");
    tier === 0 ? sfx.fanfare() : sfx.win();
    box.querySelector('[data-a="again"]').onclick = () => play(S.i);
    box.querySelector('[data-a="rand"]').onclick = () => playRandom(S.i);
    box.querySelector('[data-a="home"]').onclick = closePlay;
  }
  function playRandom(except) {
    let i; do { i = randi(0, GAMES.length - 1); } while (i === except && GAMES.length > 1);
    play(i);
  }

  /* ---------- MECÁNICAS ---------- */
  const SIDEWAYS = ["🚆", "⛵", "🚏"];
  const MECH = {};

  /* 1. Frena justo: algo avanza hacia un obstáculo, toca para frenar */
  MECH.approach = {
    intro: () => "Toca la pantalla para frenar lo más cerca que puedas… ¡sin chocar!",
    roundText: ["", "Ahora va más rápido…", "Última ronda: acelera solo. ¡Cuidado!"],
    round: (g, r) => new Promise(async (res) => {
      const up = g.dir !== "down";
      stage.style.background = "linear-gradient(" + g.ground + "," + shade(g.ground) + ")";
      // líneas del carril
      const lanes = el("div"); lanes.style.cssText = "position:absolute;inset:0;background:repeating-linear-gradient(90deg,transparent 0 30%,rgba(255,215,0,.55) 30% 31%,transparent 31% 69%,rgba(255,215,0,.55) 69% 70%,transparent 70%)";
      stage.appendChild(lanes);
      const goal = el("div", "emoji", g.goal); goal.style.cssText += ";font-size:70px;left:50%;top:" + (up ? 12 : 88) + "%";
      const mover = el("div", "emoji", g.e); mover.style.fontSize = "68px"; mover.style.left = "50%";
      const rot = g.rot != null ? "rotate(" + g.rot + "deg)" : up && !SIDEWAYS.includes(g.e) ? "rotate(90deg)" : "";
      stage.append(goal, mover);
      const pause = el("div", "pausebtn", "<i></i><i></i>"); stage.appendChild(pause);
      const cnt = counter("CM"); cnt.set(300);
      const contact = up ? 26 : 74, start = up ? 86 : 14;
      let d = 300, stopped = false;
      const draw = () => {
        const y = contact + (d / 300) * (start - contact);
        mover.style.top = y + "%"; mover.style.transform = "translate(-50%,-50%) " + rot;
        cnt.set(Math.max(0, Math.round(d)));
      };
      draw();
      if (r < 2) await countdown(); else await wait(300);
      hint("👆 ¡Toca para frenar!");
      const base = [70, 120, 110][r];
      let lastTick = 300;
      const end = (dd) => {
        stopped = true; S.keyTap = null; draw(); hint("");
        if (dd <= 0) {
          sfx.bad(); shakeStage(); burst(g.crash); cnt.el.classList.add("bad");
          return res({ label: "Chocó", pts: 0 });
        }
        const cm = Math.round(dd), pts = clamp(Math.round(100 - dd * 0.8), 0, 100);
        if (cm < 10) { sfx.win(); burst("¡EXPERTO!", true); } else if (cm < 30) { sfx.win(); burst("¡MUY BIEN!", true); } else { sfx.tap(); burst("¡MUY LEJOS!"); }
        res({ label: cm + " cm", pts });
      };
      onTap(() => { if (!stopped) end(d); });
      loop((dt) => {
        if (stopped) return false;
        const sp = r === 2 ? base * (1 + (300 - d) / 120) : base;
        d -= sp * dt;
        if (lastTick - d >= 50) { lastTick -= 50; sfx.tick(); }
        if (d <= 0) { d = 0; end(0); return false; }
        draw();
      });
    })
  };
  function shade(hex) {
    const n = parseInt(hex.slice(1), 16);
    const r = Math.max(0, (n >> 16) - 40), g = Math.max(0, ((n >> 8) & 255) - 40), b = Math.max(0, (n & 255) - 40);
    return "rgb(" + r + "," + g + "," + b + ")";
  }

  /* 2. Llena justo: vaso hasta la línea, o globo que puede explotar */
  MECH.fill = {
    intro: (g) => g.mode === "balloon"
      ? "Toca para parar. Más grande, más puntos… ¡pero si explota, cero!"
      : "Toca para cortar justo en la línea amarilla. ¡Si te pasas, se vuelca!",
    roundText: ["", "Ahora sale más rápido…", "Última ronda: la línea se esconde. ¡De memoria!"],
    round: (g, r) => new Promise(async (res) => {
      stage.style.background = "radial-gradient(circle at 50% 30%, #2d2670, #17143f)";
      const balloon = g.mode === "balloon";
      const icon = el("div", "emoji", g.e); icon.style.cssText += ";left:50%;top:" + (balloon ? 50 : 14) + "%;font-size:" + (balloon ? 50 : 56) + "px";
      stage.appendChild(icon);
      const cnt = counter("%"); cnt.set(0);
      let level = 0, stopped = false;
      const speed = [24, 36, 44][r];
      const target = 90;
      let liquid, line;
      if (!balloon) {
        const box = el("div"); box.style.cssText = "position:absolute;left:50%;top:26%;width:44%;height:60%;transform:translateX(-50%);border:5px solid rgba(255,255,255,.9);border-top:0;border-radius:0 0 26px 26px;overflow:hidden;background:rgba(255,255,255,.06)";
        liquid = el("div"); liquid.style.cssText = "position:absolute;left:0;right:0;bottom:0;height:0;background:" + g.liquid + ";box-shadow:inset 0 6px 0 rgba(255,255,255,.35)";
        line = el("div"); line.style.cssText = "position:absolute;left:-6px;right:-6px;height:5px;background:#FFC928;bottom:" + target + "%;box-shadow:0 0 10px #FFC928";
        box.append(liquid, line); stage.appendChild(box);
      }
      const popAt = balloon ? rand([82, 74, 66][r], 99) : 100;
      const draw = () => {
        cnt.set(Math.round(level));
        if (balloon) icon.style.fontSize = (50 + level * 2.2) + "px";
        else liquid.style.height = Math.min(level, 100) + "%";
      };
      draw();
      if (r < 2) await countdown(); else await wait(300);
      hint(balloon ? "👆 Toca para dejar de inflar" : "👆 Toca para cortar");
      if (!balloon && r === 2) setTimeout(() => { if (line) line.style.opacity = "0"; }, 900);
      const end = (failed) => {
        stopped = true; S.keyTap = null; hint("");
        if (line) line.style.opacity = "1";
        if (failed) { sfx.bad(); shakeStage(); if (balloon) { icon.textContent = "💥"; icon.style.fontSize = "120px"; } burst(g.over); return res({ label: balloon ? "Explotó" : "Se volcó", pts: 0 }); }
        if (balloon) {
          const pts = clamp(Math.round(level), 0, 100);
          pts >= 75 ? (sfx.win(), burst("¡GIGANTE!", true)) : (sfx.tap(), burst("¡CHIQUITO!"));
          return res({ label: Math.round(level) + "% de grande", pts });
        }
        const diff = Math.abs(level - target), pts = clamp(Math.round(100 - diff * 5), 0, 100);
        diff < 3 ? (sfx.win(), burst("¡JUSTITO!", true)) : diff < 8 ? (sfx.win(), burst("¡BIEN!", true)) : (sfx.tap(), burst(level < target ? "¡FALTÓ!" : "¡CASI SE VUELCA!"));
        res({ label: Math.round(level) + "%", pts });
      };
      onTap(() => { if (!stopped) end(false); });
      loop((dt) => {
        if (stopped) return false;
        level += speed * dt * (r === 2 && !balloon ? 1 + level / 150 : 1);
        if (level >= popAt) { level = popAt; draw(); end(true); return false; }
        draw();
      });
    })
  };

  /* 3. Reflejos: espera la señal, no caigas en el amague */
  MECH.reaction = {
    intro: () => "Espera la señal y toca lo más rápido que puedas. ¡Si te adelantas, pierdes!",
    roundText: ["", "Ojo: ahora puede haber un amague…", "Última ronda: ¡dos amagues!"],
    round: (g, r) => new Promise(async (res) => {
      stage.style.background = "radial-gradient(circle at 50% 40%, #ff9a3c 0%, #c94a1c 45%, #3b1a3f 100%)";
      const big = el("div", "emoji", g.idle); big.style.cssText += ";left:50%;top:44%;font-size:130px";
      stage.appendChild(big);
      const cnt = counter("SEGUNDOS", "center"); cnt.set("0.000");
      let phase = "wait", t0 = 0, done = false;
      const end = (label, pts, text, good) => {
        if (done) return; done = true; S.keyTap = null; hint("");
        good ? sfx.win() : sfx.bad(); if (!good) shakeStage();
        burst(text, good); res({ label, pts });
      };
      onTap(() => {
        if (done) return;
        if (phase !== "go") { cnt.el.classList.add("bad"); return end("Muy pronto", 0, "¡MUY PRONTO!", false); }
        const ms = performance.now() - t0;
        cnt.set((ms / 1000).toFixed(3));
        const pts = clamp(Math.round(100 - (ms - 220) / 5), 0, 100);
        end(Math.round(ms) + " ms", pts, ms < 300 ? "¡RAYO!" : ms < 450 ? "¡RÁPIDO!" : "¡LENTITO!", ms < 450);
      });
      hint("✋ Espera…");
      const decoys = [0, 1, 2][r];
      for (let k = 0; k < decoys; k++) {
        await wait(rand(900, 2000)); if (done) return;
        phase = "decoy"; big.textContent = g.decoy; caption(g.decoyText); sfx.tick();
        await wait(750); if (done) return;
        big.textContent = g.idle; phase = "wait";
      }
      await wait(rand(1200, 3000)); if (done) return;
      phase = "go"; big.textContent = g.sig; big.style.fontSize = "150px";
      caption(g.sigText); sfx.go(); t0 = performance.now();
      const b = el("div", "burst good", g.sigText); b.style.top = "18%"; stage.appendChild(b);
      hint("👆 ¡TOCA!");
      loop(() => {
        if (done) return false;
        const ms = performance.now() - t0;
        cnt.set((ms / 1000).toFixed(3));
        if (ms > 1500) { end("Muy tarde", 0, "¡TE GANÓ!", false); return false; }
      });
    })
  };

  /* 4. Reloj mental: para en el segundo exacto */
  MECH.timer = {
    intro: (g) => "Toca cuando creas que pasaron " + g.target + " segundos exactos.",
    roundText: ["", "Ahora el reloj se esconde a la mitad…", "Última ronda: se esconde enseguida. ¡Cuenta en tu cabeza!"],
    round: (g, r) => new Promise(async (res) => {
      stage.style.background = "radial-gradient(circle at 50% 35%, #6d4bd8, #221a55)";
      const icon = el("div", "emoji", g.e); icon.style.cssText += ";left:50%;top:22%;font-size:90px";
      const goal = el("div", "sticker", "META: " + g.target.toFixed(2) + " s"); goal.style.top = "38%";
      const big = el("div", "emoji", "0.00"); big.style.cssText += ";left:50%;top:60%;font-size:84px;font-weight:800;font-variant-numeric:tabular-nums;color:#fff";
      stage.append(icon, goal, big);
      let t = 0, done = false;
      const hideAt = [Infinity, g.target / 2, 1][r];
      await countdown();
      hint("👆 Toca en " + g.target + " segundos");
      const end = () => {
        if (done) return; done = true; S.keyTap = null; hint("");
        big.textContent = t.toFixed(2);
        const diff = Math.abs(t - g.target), pts = clamp(Math.round(100 - diff * 100), 0, 100);
        diff < 0.1 ? (sfx.win(), burst("¡PERFECTO!", true)) : diff < 0.4 ? (sfx.win(), burst("¡CASI!", true)) : (sfx.bad(), burst(t < g.target ? "¡MUY PRONTO!" : "¡TE PASASTE!"));
        res({ label: t.toFixed(2) + " s", pts });
      };
      onTap(end);
      loop((dt) => {
        if (done) return false;
        t += dt;
        big.textContent = t >= hideAt ? "?.??" : t.toFixed(2);
        if (t > g.target + 5) { end(); return false; }
      });
    })
  };

  /* 5. Puntería: flecha que va y viene, para en la zona verde */
  MECH.needle = {
    intro: () => "Toca cuando la flecha esté en la zona verde. ¡En el centro vale más!",
    roundText: ["", "La flecha va más rápido…", "Última ronda: la zona verde es chiquitita."],
    round: (g, r) => new Promise(async (res) => {
      stage.style.background = "radial-gradient(circle at 50% 30%, #2f8cf0, #173a7a)";
      const icon = el("div", "emoji", g.e); icon.style.cssText += ";left:50%;top:26%;font-size:110px";
      const bar = el("div"); bar.style.cssText = "position:absolute;left:7%;right:7%;top:58%;height:54px;border-radius:27px;background:linear-gradient(90deg,#d93349,#ff9f1c 35%,#ff9f1c 65%,#d93349);border:4px solid #fff;overflow:hidden";
      const w = [26, 16, 9][r], zl = rand(6, 94 - w);
      const zone = el("div"); zone.style.cssText = "position:absolute;top:0;bottom:0;left:" + zl + "%;width:" + w + "%;background:#4CCB2E;box-shadow:inset 0 0 0 3px rgba(255,255,255,.6)";
      const mark = el("div"); mark.style.cssText = "position:absolute;top:-4px;bottom:-4px;width:8px;margin-left:-4px;background:#fff;border-radius:4px;box-shadow:0 0 8px #000";
      const arrow = el("div", "emoji", "🔻"); arrow.style.cssText += ";top:50%;font-size:34px";
      bar.append(zone, mark); stage.append(icon, bar, arrow);
      let ph = rand(0, 6.28), pos = 0, done = false, elapsed = 0;
      const speed = [2.2, 3.4, 4.4][r];
      const draw = () => { pos = (Math.sin(ph) + 1) / 2 * 100; mark.style.left = pos + "%"; arrow.style.left = (7 + pos * 0.86) + "%"; };
      draw();
      if (r < 2) await countdown(); else await wait(300);
      hint("👆 ¡Toca en el verde!");
      const end = (timeout) => {
        if (done) return; done = true; S.keyTap = null; hint("");
        if (timeout) { sfx.bad(); burst("¡TIEMPO!"); return res({ label: "Sin tiro", pts: 0 }); }
        const c = zl + w / 2, diff = Math.abs(pos - c), inside = diff <= w / 2;
        const pts = inside ? Math.round(100 - (diff / (w / 2)) * 30) : clamp(Math.round(55 - (diff - w / 2) * 4), 0, 55);
        inside ? (sfx.win(), burst(g.win, true)) : (sfx.bad(), shakeStage(), burst(g.lose));
        res({ label: inside ? "En el verde" : "Afuera", pts });
      };
      onTap(() => end(false));
      loop((dt) => {
        if (done) return false;
        ph += speed * dt; elapsed += dt; draw();
        if (elapsed > 9) { end(true); return false; }
      });
    })
  };

  /* 6. Encuentra el intruso */
  MECH.odd = {
    intro: () => "Hay uno distinto escondido. ¡Encuéntralo antes de que se acabe el tiempo!",
    roundText: ["", "Ahora hay más…", "Última ronda: ¡casi nadie lo encuentra!"],
    round: (g, r) => new Promise(async (res) => {
      stage.style.background = "radial-gradient(circle at 50% 20%, #3aa856, #14462a)";
      const n = [4, 6, 8][r], total = [10, 9, 8][r], fs = [44, 30, 22][r];
      const odd = randi(0, n * n - 1);
      const grid = el("div", "ogrid"); grid.style.gridTemplateColumns = "repeat(" + n + ",1fr)";
      const tm = el("div", "timer", String(total));
      const lab = el("div", "sticker", "¡Encuentra el distinto!"); lab.style.top = "14px"; lab.style.left = "42%";
      stage.append(lab, tm, grid);
      let left = total, done = false;
      const cells = [];
      for (let k = 0; k < n * n; k++) {
        const b = el("button", "", k === odd ? g.b : g.a); b.style.fontSize = fs + "px";
        b.setAttribute("aria-label", "casilla " + (k + 1));
        b.addEventListener("pointerdown", (e) => {
          e.preventDefault(); if (done) return;
          if (k === odd) {
            done = true; b.classList.add("hit"); hint("");
            const pts = clamp(Math.round(40 + 60 * left / total), 0, 100);
            sfx.win(); burst("¡LO ENCONTRASTE!", true);
            res({ label: (total - left).toFixed(1) + " s", pts });
          } else {
            sfx.bad(); b.classList.add("miss"); setTimeout(() => b.classList.remove("miss"), 300);
            left = Math.max(0, left - 1); grid.classList.remove("shake"); void grid.offsetWidth; grid.classList.add("shake");
          }
        });
        cells.push(b); grid.appendChild(b);
      }
      hint("👆 Toca el que es distinto");
      loop((dt) => {
        if (done) return false;
        left -= dt; tm.textContent = Math.ceil(Math.max(0, left));
        tm.classList.toggle("low", left < 3);
        if (left <= 0) {
          done = true; hint(""); cells[odd].classList.add("hit");
          sfx.bad(); burst("¡TIEMPO!"); res({ label: "No lo viste", pts: 0 }); return false;
        }
      });
    })
  };

  /* 7. Memoria: ¿cuál desapareció? */
  MECH.memory = {
    intro: () => "Mira bien los dibujitos… uno va a desaparecer.",
    roundText: ["", "Ahora son más…", "Última ronda: más dibujitos y menos tiempo."],
    round: (g, r) => new Promise(async (res) => {
      stage.style.background = "radial-gradient(circle at 50% 30%, #ff5d8f, #5a1844)";
      const n = [4, 5, 6][r], show = [3200, 3000, 2400][r];
      const pick = shuffle(g.pool);
      const shown = pick.slice(0, n), missing = shown[randi(0, n - 1)];
      const others = pick.slice(n, n + 3);
      const wrap = el("div"); wrap.style.cssText = "position:absolute;left:6%;right:6%;top:18%;display:flex;flex-wrap:wrap;justify-content:center;gap:10px;font-size:60px;line-height:1";
      shown.forEach((s) => { const sp = el("span", "", s); sp.style.cssText = "background:rgba(255,255,255,.15);border-radius:16px;padding:8px"; wrap.appendChild(sp); });
      const tm = el("div", "timer", String(Math.ceil(show / 1000)));
      stage.append(wrap, tm);
      hint("👀 ¡Memoriza!");
      let left = show / 1000;
      await new Promise((ok) => loop((dt) => { left -= dt; tm.textContent = Math.ceil(Math.max(0, left)); if (left <= 0) { ok(); return false; } }));
      wrap.innerHTML = ""; tm.remove();
      const cur = el("div", "emoji", "🙈"); cur.style.cssText += ";left:50%;top:38%;font-size:110px"; stage.appendChild(cur);
      sfx.pop(); await wait(700);
      cur.remove();
      shuffle(shown.filter((s) => s !== missing)).forEach((s) => { const sp = el("span", "", s); sp.style.cssText = "background:rgba(255,255,255,.15);border-radius:16px;padding:8px;font-size:46px"; wrap.appendChild(sp); });
      caption("¿Cuál falta?");
      hint("👇 Elige el que desapareció");
      const opts = el("div", "opts"); stage.appendChild(opts);
      let done = false;
      shuffle([missing, ...others]).forEach((s) => {
        const b = el("button", "", s);
        b.onclick = () => {
          if (done) return; done = true; hint("");
          const ok = s === missing;
          [...opts.children].forEach((c) => { if (c.textContent === missing) c.classList.add("ok"); });
          if (!ok) b.classList.add("no");
          ok ? (sfx.win(), burst("¡BIEN!", true)) : (sfx.bad(), burst("¡NOOO!"));
          res({ label: ok ? "Acertaste" : "Era " + missing, pts: ok ? 100 : 0 });
        };
        opts.appendChild(b);
      });
    })
  };

  /* 8. Cuenta: entran y salen, ¿cuántos quedan? */
  MECH.count = {
    intro: (g) => "Cuenta los que entran y salen. ¿Cuántos quedan adentro?",
    roundText: ["", "Ahora van más rápido…", "Última ronda: ¡a veces van de a dos!"],
    round: (g, r) => new Promise(async (res) => {
      stage.style.background = "linear-gradient(#7fd3ff 0%, #bdeaff 55%, #5fbf4a 55%, #3e8f31 100%)";
      const home = el("div", "emoji", g.home); home.style.cssText += ";left:50%;top:52%;font-size:120px;z-index:3";
      stage.appendChild(home);
      let inside = [2, 3, 3][r];
      const events = [5, 7, 8][r], gap = [1050, 800, 620][r];
      caption("Adentro hay " + inside + ". ¡Cuenta!");
      // mostrar los iniciales entrando
      const anim = (fromX, toX, fromY, toY, dur) => {
        const a = el("div", "emoji", g.e); a.style.cssText += ";font-size:52px;z-index:4;left:" + fromX + "%;top:" + fromY + "%;transition:left " + dur + "ms linear, top " + dur + "ms linear, opacity " + dur + "ms ease-in";
        stage.appendChild(a);
        requestAnimationFrame(() => requestAnimationFrame(() => { a.style.left = toX + "%"; a.style.top = toY + "%"; a.style.opacity = "0.15"; }));
        setTimeout(() => a.remove(), dur + 60);
      };
      for (let k = 0; k < inside; k++) { anim(30 + k * 20, 50, 80, 52, 700); }
      await wait(1900);
      hint("🔢 Cuenta en tu cabeza");
      for (let k = 0; k < events; k++) {
        const many = r === 2 && Math.random() < 0.35 ? 2 : 1;
        const enter = inside < many || Math.random() < 0.55;
        for (let m = 0; m < many; m++) {
          const yy = 46 + m * 14;
          if (enter) anim(-10, 50, yy, 52, gap * 0.8); else anim(50, 110, 52, yy, gap * 0.8);
        }
        inside += enter ? many : -many;
        sfx.tick();
        await wait(gap);
      }
      await wait(400);
      caption("¿Cuántos " + g.e + " quedaron adentro?");
      hint("👇 Elige el número");
      const opts = el("div", "opts"); stage.appendChild(opts);
      const set = new Set([inside]);
      const cands = shuffle([inside - 2, inside - 1, inside + 1, inside + 2, inside + 3].filter((v) => v >= 0));
      for (const c of cands) { if (set.size >= 4) break; set.add(c); }
      let done = false;
      [...set].sort((a, b) => a - b).forEach((v) => {
        const b = el("button", "", String(v));
        b.onclick = () => {
          if (done) return; done = true; hint("");
          const ok = v === inside;
          [...opts.children].forEach((c) => { if (c.textContent === String(inside)) c.classList.add("ok"); });
          if (!ok) b.classList.add("no");
          ok ? (sfx.win(), burst("¡EXACTO!", true)) : (sfx.bad(), burst("¡ERAN " + inside + "!"));
          res({ label: ok ? inside + " ✔" : "Eran " + inside, pts: ok ? 100 : 0 });
        };
        opts.appendChild(b);
      });
    })
  };

  /* 9. Sigue la bolita */
  MECH.shell = {
    intro: (g) => "Mira dónde está " + g.prize + "… ¡no le saques los ojos de encima!",
    roundText: ["", "Ahora hay más y van más rápido…", "Última ronda: ¡el mago se apura!"],
    round: (g, r) => new Promise(async (res) => {
      stage.style.background = "radial-gradient(circle at 50% 35%, #a0643a, #4a2a16)";
      const n = [3, 4, 5][r], swaps = [5, 8, 11][r], dur = [480, 360, 260][r];
      const xs = Array.from({ length: n }, (_, k) => 50 + (k - (n - 1) / 2) * (80 / n));
      const fs = [76, 64, 54][r];
      const cups = [], slot = [];
      const prizeCup = randi(0, n - 1);
      const prize = el("div", "emoji", g.prize); prize.style.cssText += ";font-size:" + (fs * 0.6) + "px;top:60%;left:" + xs[prizeCup] + "%";
      stage.appendChild(prize);
      for (let k = 0; k < n; k++) {
        const c = el("div", "emoji", g.cup);
        c.style.cssText += ";font-size:" + fs + "px;top:56%;left:" + xs[k] + "%;transition:left " + dur + "ms ease-in-out, transform " + dur + "ms ease-in-out;z-index:3;cursor:pointer";
        c.style.transform = "translate(-50%,-50%) translateY(-70px)";
        stage.appendChild(c); cups.push(c); slot.push(k);
      }
      hint("👀 Mira dónde está");
      await wait(1600);
      cups.forEach((c) => { c.style.transform = "translate(-50%,-50%)"; });
      await wait(dur + 250);
      prize.style.display = "none";
      for (let s = 0; s < swaps; s++) {
        let a = randi(0, n - 1), b = randi(0, n - 2); if (b >= a) b++;
        [slot[a], slot[b]] = [slot[b], slot[a]];
        cups[a].style.left = xs[slot[a]] + "%"; cups[b].style.left = xs[slot[b]] + "%";
        cups[a].style.transform = "translate(-50%,-50%) translateY(-28px)"; cups[b].style.transform = "translate(-50%,-50%) translateY(28px)";
        sfx.tick();
        await wait(dur / 2);
        cups[a].style.transform = cups[b].style.transform = "translate(-50%,-50%)";
        await wait(dur / 2 + 40);
      }
      caption("¿Dónde está " + g.prize + "?");
      hint("👆 Toca uno");
      let done = false;
      cups.forEach((c, k) => {
        c.addEventListener("pointerdown", (e) => {
          e.preventDefault(); if (done) return; done = true; hint("");
          const ok = k === prizeCup;
          prize.style.left = xs[slot[prizeCup]] + "%"; prize.style.display = "";
          cups[prizeCup].style.transform = "translate(-50%,-50%) translateY(-70px)";
          if (!ok) c.style.transform = "translate(-50%,-50%) translateY(-70px)";
          ok ? (sfx.win(), burst("¡ACERTASTE!", true)) : (sfx.bad(), burst("¡NO ERA ESE!"));
          res({ label: ok ? "Acertaste" : "Fallaste", pts: ok ? 100 : 0 });
        });
      });
    })
  };

  /* ---------- eventos ---------- */
  $("#randomBtn").onclick = () => playRandom(-1);
  $("#soundBtn").onclick = () => setSound(!soundOn);
  $("#closeBtn").onclick = closePlay;
  document.addEventListener("keydown", (e) => {
    if (!S) return;
    if (e.key === "Escape") return closePlay();
    if ((e.key === " " || e.key === "Enter") && S.keyTap) { e.preventDefault(); S.keyTap(); }
  });

  setSound(soundOn);
  renderChips(); renderGrid(); renderStats();
  const m = location.hash.match(/juego-(\d+)/);
  if (m && GAMES[+m[1] - 1]) play(+m[1] - 1);
})();
