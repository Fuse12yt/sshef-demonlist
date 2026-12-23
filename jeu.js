// . vide  # bloc  ^ v pics  T tremplin  C S B W portails de mode  G gravité  F rapide  N normal
const HAUT = 320, MODES = { C: "Cube", S: "Ship", B: "Ball", W: "Wave", A: "UFO", D: "Spider", M: "Robot", E: "Swing" };
const debut = () => ({ x: 0, y: 0, vy: 0, g: 1, m: "C", sol: true, f: 1, avant: false, col: -1 });
function pas(s, appui, L, v) {
  const dt = 1 / 120, G = globalThis.GRAV || 1, t = (s.m === "W" ? 16 : 30) * (s.mini ? .6 : 1), ay = s.y, clic = appui && !s.avant;
  s.avant = appui;
  if (s.pris) s.pris--;
  if (s.m === "W") s.vy = (appui ? 1 : -1) * s.g * v * s.f;
  else if (s.m === "S") { let u = s.vy * s.g; u += (appui ? (u < 0 ? 1650 : 1300) : -1150 * G) * dt; s.vy = Math.max(-420, Math.min(400, u)) * s.g; }
  else if (s.m === "E") { if (clic) s.g = -s.g; s.vy = Math.max(-380, Math.min(380, s.vy - 1500 * G * s.g * dt)); }
  else if (s.m === "M") {
    if (s.sol && clic) s.boost = 30;
    if (s.boost > 0 && appui) { s.boost--; s.vy = 430 * s.g; } else { s.boost = 0; s.vy -= 3600 * G * s.g * dt; }
  }
  else if (s.m === "A") { if (clic) s.vy = 470 * s.g; s.vy = Math.max(-560, Math.min(560, s.vy - 1800 * G * s.g * dt)); }
  else if (s.m === "D" && s.sol && clic) {
    s.g = -s.g; let y = s.g > 0 ? 0 : HAUT - t;
    for (let i = Math.floor(s.x / 40); i <= Math.floor((s.x + t) / 40); i++) for (let k = 0; k < 8; k++) {
      const c = L[7 - k][i]; if (c !== "#" && c !== "_") continue;
      const bas = k * 40, top = bas + (c === "_" ? 20 : 40);
      if (s.g > 0 && top <= s.y + 1) y = Math.max(y, top);
      if (s.g < 0 && bas >= s.y + t - 1) y = Math.min(y, bas - t);
    }
    s.y = y; s.vy = 0;
  }
  else {
    if (s.sol && s.m === "C" && appui) s.vy = (s.mini ? 600 : 780) * s.g;
    if (s.sol && s.m === "B" && clic) { s.g = -s.g; s.vy = -200 * s.g; }
    s.vy -= (s.m === "B" ? 3000 : 3600) * G * s.g * dt; s.vy = Math.max(-1100, Math.min(1100, s.vy));
  }
  s.y += s.vy * dt; s.x += v * s.f * dt; s.sol = false;
  if (s.y <= 0) { s.y = 0; s.vy = 0; s.sol = s.g > 0; }
  if (s.y >= HAUT - t) { s.y = HAUT - t; s.vy = 0; s.sol = s.g < 0; }
  const col = Math.floor((s.x + t / 2) / 40);
  if (col !== s.col) {
    s.col = col;
    for (const r of L) {
      const c = r[col];
      if (MODES[c]) { s.m = c; s.vy *= .4; }
      if (c === "G") s.g = -s.g;
      if (c === "F") s.f = 1.3;
      if (c === "N") s.f = 1;
      if (c === "L") s.f = .8;
      if (c === "H") s.f = 1.6;
      if (c === "m") s.mini = true;
      if (c === "n") s.mini = false;
      if (FONDS[c] !== undefined) s.teinte = FONDS[c];
    }
  }
  for (let i = Math.floor(s.x / 40); i <= Math.floor((s.x + t) / 40); i++)
    for (let k = 0; k < 8; k++) {
      const c = L[7 - k][i], gx = i * 40, gy = k * 40, hb = c === "_" ? 20 : 40;
      if (!c || s.x + t <= gx || s.x >= gx + 40 || s.y + t <= gy || s.y >= gy + (c === "_" ? 20 : 40)) continue;
      if (c === "#" || c === "_") {
        if (s.m === "W") return false;
        if (ay >= gy + hb - 1 && (!"CM".includes(s.m) || s.g > 0)) { s.y = gy + hb; s.vy = 0; s.sol = s.g > 0; }
        else if (ay + t <= gy + 1 && (!"CM".includes(s.m) || s.g < 0)) { s.y = gy - t; s.vy = 0; s.sol = s.g < 0; }
        else return false;
      }
      if ((c === "^" || c === "v") && s.x + t - 4 > gx + 14 && s.x + 4 < gx + 26 &&
          s.y < gy + (c === "^" ? 26 : 40) && s.y + t > gy + (c === "^" ? 0 : 14)) return false;
      if (c === "o" && Math.hypot(s.x + t / 2 - gx - 20, s.y + t / 2 - gy - 20) < 13 + t / 3) return false;
      if ((c === "O" || c === "P") && clic) s.vy = (c === "O" ? 780 : 560) * s.g;
      if ((c === "U" && clic) || (c === "J" && !s.pris)) { s.g = -s.g; s.vy = -250 * s.g; }
      if (c === "J") s.pris = 3;
      if (c === "Q" && s.y < gy + 12) s.vy = 1250 * s.g;
      if (c === "$" && !(s.p || ";").includes(`;${i},${7 - k};`)) s.p = (s.p || ";") + `${i},${7 - k};`;
      if (c === "T" && s.y < gy + 12) { s.vy = 1000 * s.g; }
    }
  return true;
}
const FONDS = { R: 0, V: 130, Y: 50, I: 220, X: 275, Z: 320 };
const DECOS = { c: "⛓️", l: "🏮", e: "⭐", h: "💜", k: "💀", a: "➡️", f: "🔥", z: "☁️", g: "❄️", t: "🎄" };
const COUL = { $: "#ffd700", M: "#d0d6e0", E: "#ffd23b", I: "#3b6bff", X: "#9b4bff", Z: "#ff4bbd", A: "#ffb347", D: "#b04bff", U: "#3b9dff", J: "#3b9dff", Q: "#ff3b3b", m: "#ff7ad9", n: "#3ecf6e", L: "#ffb347", H: "#b04bff", R: "#e8333f", V: "#1fbf5b", Y: "#e8cf1d", "*": "#9be7ff", _: "#38d9ff", o: "#ff4d6d", O: "#ffe14a", P: "#ff7ad9", "#": "#38d9ff", "^": "#fff", v: "#fff", T: "#ffc94a", C: "#3ecf6e", S: "#ff5fa2", B: "#ff7a30", W: "#38d9ff", G: "#ffe14a", F: "#ff3b3b", N: "#8a7dff" };
function tuile(x, c, px, py, n) {
  if (c === ".") return;
  x.fillStyle = COUL[c];
  if (c === "$") { x.save(); x.shadowColor = "#ffd700"; x.shadowBlur = 14; x.beginPath(); x.ellipse(px + n / 2, py + n / 2, n * .33 * Math.max(.2, Math.abs(Math.cos(Date.now() / 250))), n * .33, 0, 0, 7); x.fill(); x.strokeStyle = "#fff"; x.lineWidth = 2; x.stroke(); x.restore(); return; }
  if (DECOS[c]) { x.font = `${n * .75}px sans-serif`; x.fillText(DECOS[c], px + n * .08, py + n * .78); return; }
  if (c === "*") { x.globalAlpha = .7; x.beginPath(); x.moveTo(px + n / 2, py + n * .15); x.lineTo(px + n * .75, py + n / 2); x.lineTo(px + n / 2, py + n * .85); x.lineTo(px + n * .25, py + n / 2); x.fill(); x.globalAlpha = 1; return; }
  if (c === "U") { x.beginPath(); x.arc(px + n / 2, py + n / 2, n * .3, 0, 7); x.fill(); return; }
  if (c === "J" || c === "Q") { x.fillRect(px + 3, py + n * .8, n - 6, n * .2); return; }
  if (c === "_") { x.fillStyle = "#10142a"; x.fillRect(px, py + n / 2, n, n / 2); x.strokeStyle = COUL[c]; x.lineWidth = 2; x.strokeRect(px + 1, py + n / 2 + 1, n - 2, n / 2 - 2); return; }
  if (c === "o") { x.save(); x.translate(px + n / 2, py + n / 2); x.rotate(Date.now() / 150); x.beginPath(); for (let a = 0; a < 16; a++) x.lineTo(Math.cos(a * .393) * n * (a % 2 ? .32 : .5), Math.sin(a * .393) * n * (a % 2 ? .32 : .5)); x.fill(); x.restore(); return; }
  if (c === "O" || c === "P") { x.save(); x.shadowColor = COUL[c]; x.shadowBlur = 15; x.beginPath(); x.arc(px + n / 2, py + n / 2, n * .25, 0, 7); x.fill(); x.strokeStyle = "#fff"; x.lineWidth = 2; x.beginPath(); x.arc(px + n / 2, py + n / 2, n * (.34 + Math.sin(Date.now() / 120) * .05), 0, 7); x.stroke(); x.restore(); return; }
  if (c === "#") { x.fillStyle = "#10142a"; x.fillRect(px, py, n, n); x.strokeStyle = COUL[c]; x.lineWidth = 2; x.strokeRect(px + 1, py + 1, n - 2, n - 2); }
  else if (c === "^" || c === "v") { const b = c === "^" ? py + n : py; x.beginPath(); x.moveTo(px, b); x.lineTo(px + n / 2, c === "^" ? py : py + n); x.lineTo(px + n, b); x.fill(); }
  else if (c === "T") x.fillRect(px + 3, py + n * .8, n - 6, n * .2);
  else if (globalThis.R?.portail && R.portail !== "classique") portail(x, c, px, py, n);
  else { x.globalAlpha = .75; x.beginPath(); x.ellipse(px + n / 2, py + n / 2, n * .4, n, 0, 0, 7); x.fill(); x.globalAlpha = 1; x.fillStyle = "#000"; x.font = `bold ${n / 2}px sans-serif`; x.fillText(c, px + n / 3, py + n * .68); }
}
function jouer(c, niv, fini) {
  const x = c.getContext("2d"), [dessin, piste, calque] = niv.plan.split("@"), deco = lireDeco(calque), L = dessin.split("|"), long = L[0].length * 40;
  let s, essais = globalThis.essaisDe?.(niv.id) || 0, appui = false, gagne = false, t = 0, reste = 0, trace = [], bouts = [], mort = 0, secousse = 0;
  let points = [], chrono = 0, stop = null;
  const note = () => { if (niv.id && !niv.practice && s) globalThis.progres?.(niv.id, Math.min(100, Math.floor(s.x / long * 100)), essais); };
  const depart = () => {
    essais++; trace = [];
    if (niv.practice && points.length) { s = { ...points[points.length - 1] }; return; }
    stop?.(); stop = musique(piste || "0");
    s = debut();
    for (let i = 0; i < (niv.depart || 0); i++) for (const r of L) { const k = r[i]; if (MODES[k]) s.m = k; if (k === "G") s.g = -s.g; if (k === "F") s.f = 1.3; if (k === "N") s.f = 1; }
    s.x = (niv.depart || 0) * 40; s.col = (niv.depart || 0) - 1;
  };
  const eclat = (px, py, n, c, f) => { if (globalThis.R?.particules === false) return; for (let i = 0; i < n; i++) bouts.push({ x: px, y: py, a: (Math.random() - .5) * f, b: (Math.random() - .7) * f, v: 1, c }); };
  const poser = () => { if (niv.practice && !mort) points.push({ ...s }); };
  const ev = o => e => { if (e.target.matches?.("input,textarea,select")) return; if (o && e.code === "KeyZ") return poser(); if (o && e.code === "KeyX") return points.pop(); if (e.type.startsWith("key")) { if (e.code !== "Space" && e.code !== "ArrowUp") return; e.preventDefault(); } appui = o; };
  const bas = ev(true), haut = ev(false), liste = [["pointerup", haut], ["pointercancel", haut], ["keydown", bas], ["keyup", haut]];
  c.poser = poser; c.oter = () => points.pop(); c.onpointerdown = bas; liste.forEach(a => addEventListener(...a)); depart();
  function image(now) {
    if (!c.isConnected) stop?.();
    if (!c.isConnected && !gagne && !mort) note();
    if (!c.isConnected) return liste.forEach(a => removeEventListener(...a));
    reste += Math.min((now - (t || now)) / 1000, .05); t = now;
    while (reste >= 1 / 120 && !gagne) {
      reste -= 1 / 120;
      if (mort > 0) { if (--mort === 0) depart(); continue; }
      const sol = s.sol;
      if (niv.practice && globalThis.R?.auto !== false && ++chrono > 240 && (s.sol || "SW".includes(s.m))) { poser(); chrono = 0; }
      if (!pas(s, appui, L, niv.vitesse)) { note(); mort = 60; secousse = globalThis.R?.secousse === false ? 0 : 14; eclat(s.x, HAUT - s.y - 15, 45, COUL[s.m], 9); }
      else if (sol !== s.sol) eclat(s.x, HAUT - s.y - (s.g > 0 ? 0 : 30), 6, "#fff", 3);
      if (s.x > long) { gagne = true; note(); stop?.(); globalThis.victoire?.(c, essais, niv); if (!niv.practice && niv.id) globalThis.gagnerPieces?.(niv.id, (s.p || ";").split(";").length - 2); if (!niv.practice) fini(essais); }
    }
    const h = s.teinte ?? (s.x / 14 + niv.vitesse) % 360, cam = s.x - 200, taille = (s.m === "W" ? 16 : 30) * (s.mini ? .6 : 1);
    const fond = x.createLinearGradient(0, 0, 0, HAUT); fond.addColorStop(0, `hsl(${h},70%,12%)`); fond.addColorStop(1, `hsl(${h},70%,32%)`);
    x.save(); if (secousse > .5) { x.translate((Math.random() - .5) * secousse, (Math.random() - .5) * secousse); secousse *= .88; }
    x.fillStyle = fond; x.fillRect(-20, -20, 840, HAUT + 40);
    for (let i = 0; i < 40; i++) { x.fillStyle = `rgba(255,255,255,${.15 + (i % 4) * .12})`; x.fillRect((i * 97 - s.x * (.05 + (i % 4) * .04) % 800 + 800) % 800, (i * 53) % HAUT, 2 + i % 3, 2 + i % 3); }
    x.fillStyle = "#ffffff10"; for (let i = 0; i < 8; i++) x.fillRect(i * 130 - (s.x / 5) % 130, 60 + (i % 3) * 40, 70, 70);
    dessinerDeco(x, deco, cam, 40);
    for (let i = Math.max(0, Math.floor(cam / 40)); i < (cam + 840) / 40 && i < L[0].length; i++)
      L.forEach((r, k) => { if (r[i] !== "$" || !(s.p || "").includes(`;${i},${k};`)) tuile(x, r[i], i * 40 - cam, k * 40, 40); });
    const px = 200 + taille / 2, py = HAUT - s.y - taille / 2;
    trace.push([s.x, py]); while (trace.length > (globalThis.R?.trainee ?? 30)) trace.shift();
    x.strokeStyle = COUL[s.m]; x.lineWidth = s.m === "W" ? 5 : 3; x.beginPath(); trace.forEach(([a, b]) => x.lineTo(a - cam + taille / 2, b)); x.stroke();
    bouts = bouts.filter(b => (b.v -= .025) > 0);
    bouts.forEach(b => { b.x += b.a; b.y += b.b; b.b += .18; x.globalAlpha = b.v; x.fillStyle = b.c; x.fillRect(b.x - cam, b.y, 6, 6); }); x.globalAlpha = 1;
    points.forEach(q => { x.fillStyle = "#3ecf6e"; x.save(); x.translate(q.x - cam + 15, HAUT - q.y - 15); x.rotate(.785); x.fillRect(-7, -7, 14, 14); x.restore(); });
    x.save(); x.translate(px, py); if (mort) x.scale(0, 0); else if (s.mini) x.scale(.6, .6); x.fillStyle = COUL[s.m]; x.shadowColor = x.fillStyle; x.shadowBlur = 18; x.beginPath();
    if (s.m === "B") { x.rotate(s.x / 18); x.arc(0, 0, 15, 0, 7); }
    else if (s.m === "C") { x.rotate(s.sol ? 0 : s.x / 50); x.rect(-15, -15, 30, 30); }
    else if (s.m === "M") { x.rect(-13, -15, 26, 22); x.rect(-13, 7, 8, 8); x.rect(5, 7, 8, 8); }
    else if (s.m === "E") { x.arc(0, 0, 10, 0, 7); x.moveTo(-18, -14); x.lineTo(-4, -6); x.lineTo(-18, 2); x.moveTo(18, -14); x.lineTo(4, -6); x.lineTo(18, 2); }
    else if (s.m === "A") { x.ellipse(0, 4, 18, 9, 0, 0, 7); x.arc(0, -3, 10, 3.14, 0); }
    else if (s.m === "D") { x.scale(1, s.g); x.rect(-14, -10, 28, 16); for (const q of [-14, -5, 4, 11]) x.rect(q, 6, 4, 9); }
    else { x.rotate(-Math.atan2(s.vy, niv.vitesse)); x.moveTo(18, 0); x.lineTo(-15, -12); x.lineTo(-8, 0); x.lineTo(-15, 12); }
    x.fillStyle = globalThis.R?.skin || COUL[s.m]; x.fill(); x.fillStyle = "#000"; x.fillRect(-5, -5, 10, 10); x.restore(); x.restore();
    if (globalThis.R?.hitbox) { x.strokeStyle = "#0f0"; x.lineWidth = 1; x.strokeRect(200, HAUT - s.y - taille, taille, taille); }
    x.fillStyle = "#ffffff30"; x.fillRect(250, 8, 300, 8); x.fillStyle = "#3ecf6e"; x.fillRect(250, 8, 300 * Math.min(1, s.x / long), 8);
    x.fillStyle = "#fff"; x.font = "bold 18px sans-serif"; x.fillText(`${Math.min(100, Math.floor(s.x / long * 100))} %`, 565, 18); x.fillText(`Essai ${essais} • ${MODES[s.m]}${niv.practice ? " • PRACTICE" : ""}`, 12, 22);
    if (gagne) { x.font = "bold 52px sans-serif"; x.fillText("RÉUSSI ! ⭐", 260, 170); }
    requestAnimationFrame(image);
  }
  requestAnimationFrame(image);
}

// Musiques originales fabriquées par le navigateur
const PISTES = [["Néon", 128, [0, 3, 7, 10, 12, 10, 7, 3]], ["Vague", 140, [0, 7, 12, 7, 3, 10, 15, 10]], ["Démon", 160, [0, 1, 0, 6, 7, 6, 1, 0]], ["Ciel", 112, [0, 4, 7, 11, 12, 11, 7, 4]], ["Pixel", 135, [12, 7, 10, 3, 12, 7, 15, 10]], ["Lave", 150, [0, 0, 12, 0, 10, 0, 7, 8]], ["Cosmos", 120, [0, 5, 9, 12, 17, 12, 9, 5]], ["Chaos", 175, [0, 6, 1, 7, 12, 11, 6, 1]]];
let audio;
function musique(i) {
  if (localStorage.getItem("muet")) return () => {};
  audio ||= new AudioContext(); audio.resume();
  const perso = String(i).split(".");
  const [, bpm, notes] = perso[0] === "m" ? ["", +perso[1] || 130, [...perso[2]].map(Number)] : PISTES[i] || PISTES[0], pas16 = 15 / bpm, sortie = audio.createGain();
  sortie.gain.value = .25 * (globalThis.R?.volume ?? 100) / 100; sortie.connect(audio.destination);
  let k = 0, quand = audio.currentTime + .05;
  const son = (f, d, type, vol, fin = f) => {
    const o = audio.createOscillator(), g = audio.createGain(); o.type = type;
    o.frequency.setValueAtTime(f, quand); o.frequency.exponentialRampToValueAtTime(fin, quand + d);
    g.gain.setValueAtTime(vol, quand); g.gain.exponentialRampToValueAtTime(.001, quand + d);
    o.connect(g); g.connect(sortie); o.start(quand); o.stop(quand + d);
  };
  const id = setInterval(() => {
    while (quand < audio.currentTime + .2) {
      const libre = perso[0] === "m", brut = libre ? notes[k % 16] : notes[(k >> 1) % 8];
      const n = libre ? [0, 0, 2, 3, 5, 7, 8, 10, 12][brut] : brut + [0, 0, -4, -2][(k >> 5) % 4];
      if (k % 4 === 0) son(150, .15, "sine", 1, 40);
      if (k % 4 === 2) { son(55 * 2 ** (n / 12) * 2, pas16 * 2, "sawtooth", .25); son(8000, .03, "square", .08); }
      if (libre ? brut : k % 2 === 0) son(440 * 2 ** (n / 12), pas16 * 1.6, "square", .14);
      k++; quand += pas16;
    }
  }, 50);
  return () => { clearInterval(id); sortie.disconnect(); };
}

function portail(x, c, px, py, n) {
  const cx = px + n / 2, cy = py + n / 2, t = Date.now() / 300;
  x.save(); x.strokeStyle = x.fillStyle = COUL[c]; x.shadowColor = COUL[c]; x.shadowBlur = 16; x.lineWidth = n / 9;
  if (R.portail === "neon") for (const k of [1, .6]) { x.beginPath(); x.ellipse(cx, cy, n * .4 * k, n * k, 0, t * k, t * k + 5); x.stroke(); }
  else { x.beginPath(); x.moveTo(cx, cy - n); x.lineTo(cx + n * .45, cy); x.lineTo(cx, cy + n); x.lineTo(cx - n * .45, cy); x.closePath(); x.stroke(); x.globalAlpha = .3; x.fill(); }
  x.globalAlpha = 1; x.fillStyle = "#fff"; x.font = `bold ${n / 2}px sans-serif`; x.fillText(c, cx - n / 6, cy + n / 6); x.restore();
}
const STICKERS = ["🌳", "🌲", "🌵", "🍄", "💎", "🔮", "🏰", "🗿", "🌙", "🪐", "☄️", "⚡", "🕸️", "👻", "🎃", "🎄", "⛄", "🌸", "🔥", "⛓️"];
const lireDeco = s => (s || "").split(";").filter(Boolean).map(e => e.split(",").map(Number));
function dessinerDeco(x, deco, cam, n) {
  for (const [i, k, e, t] of deco) {
    const px = i * n - cam; if (px < -n * 4 || (cam && px > 900)) continue;
    x.save(); x.globalAlpha = .9; x.fillStyle = "#fff"; x.font = `${n * t * .85}px sans-serif`; x.fillText(STICKERS[e], px, (k + 1) * n - n * .15); x.restore();
  }
}
globalThis.victoire = (c, essais, niv) => {
  const s = c.parentNode; if (!s || globalThis.R?.victoire === false) return;
  s.querySelector(".victoire")?.remove();
  const confettis = Array.from({ length: 70 }, () => `<i style="--x:${Math.random() * 600 - 300}px;--y:${Math.random() * 400 - 220}px;background:hsl(${Math.random() * 360},90%,60%);animation-delay:${Math.random() * .4}s"></i>`).join("");
  s.insertAdjacentHTML("beforeend", `<div class="victoire">${confettis}<h2>${niv.practice ? "PRACTICE TERMINÉ" : "LEVEL COMPLETE !"}</h2><div>${[0, 1, 2].map(k => `<b style="animation-delay:${.5 + k * .25}s">⭐</b>`).join("")}</div><p>Essais : ${essais}</p><small>Touche pour fermer</small></div>`);
  s.lastElementChild.onclick = e => e.currentTarget.remove();
};
