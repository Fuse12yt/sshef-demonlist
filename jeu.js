// Mini-jeu : . vide   ^ pic   # bloc   T tremplin
function pas(s, appui, plan, v) {
  const dt = 1 / 120;
  if (appui && s.sol) { s.vy = 720; s.sol = false; }
  const avant = s.y;
  s.vy -= 2600 * dt; s.y += s.vy * dt; s.x += v * dt; s.sol = false;
  if (s.y <= 0) { s.y = 0; s.vy = 0; s.sol = true; }
  for (let i = Math.floor(s.x / 40); i <= Math.floor((s.x + 39) / 40); i++) {
    const c = plan[i], g = i * 40;
    if (c === "^" && s.x + 34 > g + 13 && s.x + 6 < g + 27 && s.y < 28) return false;
    if (c === "T" && s.y < 10) { s.vy = 940; s.sol = false; }
    if (c === "#" && s.y < 40 && s.x + 40 > g && s.x < g + 40) {
      if (avant >= 39) { s.y = 40; s.vy = 0; s.sol = true; } else return false;
    }
  }
  return true;
}
function jouer(c, niv, fini) {
  const x = c.getContext("2d"), plan = niv.plan, v = niv.vitesse;
  let s, essais = 0, appui = false, gagne = false, t = 0, reste = 0;
  const depart = () => { s = { x: 0, y: 0, vy: 0, sol: true }; essais++; };
  const touche = o => e => { if (e.type.startsWith("key") && e.code !== "Space" && e.code !== "ArrowUp") return; if (o) e.preventDefault(); appui = o; };
  const bas = touche(true), haut = touche(false);
  c.onpointerdown = bas; addEventListener("pointerup", haut); addEventListener("keydown", bas); addEventListener("keyup", haut);
  depart();
  function image(now) {
    if (!c.isConnected) { removeEventListener("pointerup", haut); removeEventListener("keydown", bas); removeEventListener("keyup", haut); return; }
    reste += Math.min((now - (t || now)) / 1000, .05); t = now;
    while (reste >= 1 / 120 && !gagne) {
      reste -= 1 / 120;
      if (!pas(s, appui, plan, v)) depart();
      if (s.x > plan.length * 40) { gagne = true; fini(essais); }
    }
    const h = (s.x / 12) % 360;
    x.fillStyle = `hsl(${h},60%,18%)`; x.fillRect(0, 0, 800, 300);
    x.fillStyle = `hsl(${h},60%,26%)`;
    for (let i = 0; i < 9; i++) x.fillRect(i * 120 - (s.x / 4) % 120, 60, 70, 190);
    x.fillStyle = "#fff"; x.fillRect(0, 250, 800, 2);
    for (let i = 0; i < plan.length; i++) {
      const g = i * 40 - s.x + 160;
      if (g < -40 || g > 800) continue;
      x.fillStyle = "#fff";
      if (plan[i] === "^") { x.beginPath(); x.moveTo(g, 250); x.lineTo(g + 20, 212); x.lineTo(g + 40, 250); x.fill(); }
      if (plan[i] === "#") { x.fillStyle = "#38d9ff"; x.fillRect(g, 210, 39, 40); }
      if (plan[i] === "T") { x.fillStyle = "#ffc94a"; x.fillRect(g + 4, 242, 32, 8); }
    }
    x.save(); x.translate(180, 230 - s.y); x.rotate(s.sol ? 0 : s.x / 55);
    x.shadowColor = "#ffc94a"; x.shadowBlur = 20; x.fillStyle = "#ffc94a"; x.fillRect(-20, -20, 40, 40);
    x.fillStyle = "#080a14"; x.fillRect(-9, -9, 18, 18); x.restore();
    x.fillStyle = "#fff"; x.font = "20px sans-serif";
    x.fillText(`Essai ${essais}   ${Math.min(100, Math.floor(s.x / plan.length / .4))} %`, 16, 30);
    if (gagne) { x.font = "48px sans-serif"; x.fillText("RÉUSSI ! 🎉", 270, 150); }
    requestAnimationFrame(image);
  }
  requestAnimationFrame(image);
}
