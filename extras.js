let M = { mini: [], reussites: [] }, comptesAdmin = [];
async function chargerExtras() {
  M = await appel("s_mini_etat2", { t: token });
  if (D.moi?.admin) comptesAdmin = await appel("s_admin_comptes", { t: token });
}
const et = m => "⭐".repeat(0) + m.etoiles + " ⭐";
const difficulte = n => n <= 2 ? "Facile" : n <= 4 ? "Normal" : n <= 6 ? "Difficile" : n <= 8 ? "Très dur" : "Démon";
const carteJ = m => `<a class="carte" href="#jeu/${m.id}"><div class="corps"><b>${p(m.nom)}</b><span class="pts">${m.statut === "ok" ? m.etoiles + " ⭐" : "⏳"}</span></div><small>par ${p(m.auteur)}</small></a>`;
pages.jeu = id => {
  const onglets = `<div class="puces"><a class="${id ? "" : "on"}" href="#jeu">🏛️ Officiels</a><a class="${id === "joueurs" ? "on" : ""}" href="#jeu/joueurs">👥 Levels joueurs</a>${D.moi ? `<a href="#editeur/nouveau">🛠️ Créer un level</a>` : `<a href="#compte">Connecte-toi pour créer</a>`}</div>`;
  if (id === "joueurs") {
    const ok = M.mini.filter(m => m.auteur && m.statut === "ok"), att = M.mini.filter(m => m.statut !== "ok");
    return `<h2>👥 Levels des joueurs</h2>${onglets}<div class="grille">${ok.map(carteJ).join("") || "<p>Aucun level accepté.</p>"}</div>
      ${att.length ? `<h2>⏳ En attente</h2>${att.map(m => `<div class="carte ligne"><div class="corps"><a href="#jeu/${m.id}"><b>${p(m.nom)}</b> par ${p(m.auteur)}</a>${D.moi?.admin ? `<span><input type="number" id="et${m.id}" min="1" max="10" value="3" style="width:70px">⭐ <button data-accepte="${m.id}">Accepter</button><button data-refuse="${m.id}">Refuser</button></span>` : ""}</div></div>`).join("")}` : ""}`;
  }
  const n = M.mini.find(m => m.id == id);
  const qui = m => M.reussites.filter(r => r.mini === m).sort((a, b) => a.essais - b.essais);
  if (n) return `<a href="#jeu">← Retour</a><h2>${p(n.nom)} • ${et(n)} • ${difficulte(n.etoiles)}</h2><div id="scene"><canvas id="ecran" width="800" height="320"></canvas><button data-plein="1">⛶ Plein écran</button></div>
    <p>Espace, ↑ ou doigt. Cube : sauter. Ball : changer de sol. Ship et Wave : maintenir pour monter.</p><button data-jouer="${n.id}">▶ Jouer</button><button data-jouer="${n.id}" data-pratique="1">◆ Practice</button><button data-son="1">🔊 Son oui / non</button>
    <div><button data-cp="poser">◆ Poser un checkpoint (Z)</button><button data-cp="oter">✖ Retirer (X)</button></div>
    ${D.moi?.admin ? `<a class="btn" href="#editeur/${n.id}">🛠️ Modifier</a>` : ""}<h2>Ils ont réussi</h2>${qui(n.id).map((r, i) => `<div class="carte ligne"><div class="corps"><b>${["🥇","🥈","🥉"][i] || "✅"} ${p(r.pseudo)}</b><span>${r.essais} essai(s)</span></div></div>`).join("") || "<p>Personne pour l'instant.</p>"}`;
  const score = {};
  M.reussites.forEach(r => score[r.pseudo] = (score[r.pseudo] || 0) + (M.mini.find(m => m.id === r.mini)?.etoiles || 0));
  const groupes = ["Facile", "Normal", "Difficile", "Très dur", "Démon"];
  const visage = ["😊", "🙂", "😐", "😠", "👿"];
  return `<h2>🕹️ Mini-jeu</h2>${onglets}${groupes.map(g => {
    const l = M.mini.filter(m => !m.auteur && difficulte(m.etoiles) === g).sort((a, b) => a.etoiles - b.etoiles);
    return l.length ? `<h2><span class="visage v${groupes.indexOf(g)}">${visage[groupes.indexOf(g)]}</span> ${g}</h2><div class="grille">${l.map(m => `<a class="carte d${groupes.indexOf(g)} ${qui(m.id).some(r => r.pseudo === D.moi?.pseudo) ? "fini" : ""}" href="#jeu/${m.id}" style="animation-delay:${l.indexOf(m) * 90}ms"><div class="corps"><span class="visage v${groupes.indexOf(g)}">${visage[groupes.indexOf(g)]}</span><b>${p(m.nom)}</b><span class="pts">${et(m)}</span></div><small>✅ ${qui(m.id).length} joueur(s)</small></a>`).join("")}</div>` : "";
  }).join("")}<h2>⭐ Classement des étoiles</h2>${Object.entries(score).sort((a, b) => b[1] - a[1]).map(([j, s], i) => `<div class="carte ligne"><div class="corps"><b>#${i + 1} ${p(j)}</b><span class="pts">${s} ⭐</span></div></div>`).join("") || "<p>Aucune réussite pour l'instant.</p>"}`;
};
// Éditeur
let Ed = null;
const CATS = { Blocs: { "#": "Bloc", _: "Demi-bloc" }, Dangers: { "^": "Pic", v: "Pic haut", o: "Scie" }, Orbes: { O: "Orbe jaune", P: "Orbe rose", U: "Orbe bleue", T: "Tremplin", Q: "Tremplin rouge", J: "Tremplin bleu" }, Portails: { C: "Cube", M: "Robot", E: "Swing", S: "Ship", B: "Ball", W: "Wave", A: "UFO", D: "Spider", G: "Gravité", F: "Rapide", N: "Normal", L: "Lent", H: "Très rapide", m: "Mini", n: "Taille normale" }, Décor: { "*": "Cristal", ...DECOS }, "Décor libre": {}, Pièces: { $: "Pièce" }, Couleurs: { R: "Rouge", V: "Vert", Y: "Jaune", I: "Bleu", X: "Violet", Z: "Rose" } };
const copie = () => Ed.L.map(r => [...r]);
pages.editeur = id => {
  if (!D.moi) return "<h2>Connecte-toi pour créer un level</h2>";
  if (!Ed || Ed.cle !== id) {
    const n = M.mini.find(m => m.id == id);
    Ed = { cle: id, id: n?.id || null, nom: n?.nom || "Mon level", v: n?.vitesse || 300, e: n?.etoiles || 3, outil: "#", cat: "Blocs", z: 40, mode: "pinceau", sel: null, presse: null, scroll: 0, musique: n?.plan.split("@")[1] || "0", bpm: 130, deco: lireDeco(n?.plan.split("@")[2]), sticker: 0, taille: 2, seq: [...(n?.plan.split("@m.")[1]?.split(".")[1] || "1030506080605030")].map(Number), verifie: "", passe: [], futur: [], L: (n?.plan.split("@")[0] || Array(8).fill(".".repeat(100)).join("|")).split("|").map(r => [...r]) };
  }
  setTimeout(dessiner);
  return `<a href="#jeu">← Retour</a><h2>🛠️ Éditeur</h2><div class="puces">${Object.keys(CATS).map(k => `<button data-cat="${k}" class="${Ed.cat === k ? "on" : ""}">${k}</button>`).join("")}</div>
    <div class="puces">${Object.entries({ ...CATS[Ed.cat], ".": "🧽 Gomme" }).map(([k, t]) => `<button data-outil="${k}" class="${Ed.outil === k ? "on" : ""}" style="border-bottom:5px solid ${COUL[k] || "#888"}">${t}</button>`).join("")}</div>
    <div class="puces"><button data-ed="undo">↶ Annuler</button><button data-ed="redo">↷ Rétablir</button>${[["pinceau", "🖌️ Pinceau"], ["rect", "▭ Rectangle"], ["sel", "⬚ Sélection"]].map(([k, t]) => `<button data-mode="${k}" class="${Ed.mode === k ? "on" : ""}">${t}</button>`).join("")}<button data-ed="copier">📋 Copier</button><button data-ed="couper">✂️ Couper</button><button data-ed="coller">📌 Coller</button><button data-ed="miroir">↔ Miroir</button><button data-ed="vider">🧹 Vider</button><button data-ed="zp">🔍+</button><button data-ed="zm">🔍−</button></div>
    ${Ed.cat === "Décor libre" ? `<div class="puces">${STICKERS.map((s, i) => `<button data-sticker="${i}" class="${Ed.sticker === i ? "on" : ""}">${s}</button>`).join("")}</div><div class="puces">Taille ${[1, 2, 3, 4].map(t => `<button data-taille="${t}" class="${Ed.taille === t ? "on" : ""}">×${t}</button>`).join("")}</div><p>Le décor se place derrière et ne touche pas le joueur. Retouche un décor pour le retirer.</p>` : ""}<button data-atelier="1">⛶ Éditeur plein écran</button><div class="defile"><div id="large"><canvas id="grille"></canvas></div></div><p>Fais défiler vers la droite : la grille s'allonge toute seule. Sélection : clique sur deux coins. Coller : appuie sur 📌, puis sur la case voulue. Ctrl+Z annule.</p>
    <label>Musique <select id="eM">${PISTES.map((m, i) => `<option value="${i}" ${Ed.musique === String(i) ? "selected" : ""}>${m[0]}</option>`).join("")}</select></label><button data-ed="ecouter">🎵 Écouter 5 s</button>
    <details class="boite" ${Ed.musique[0] === "m" ? "open" : ""}><summary>🎹 Créer ma musique</summary><div class="piano">${[8, 7, 6, 5, 4, 3, 2, 1].map(h => Ed.seq.map((v, i) => `<i data-note="${h}" data-temps="${i}" class="${v === h ? "on" : ""}"></i>`).join("")).join("")}</div>Tempo (90 à 190)<input id="eB" type="number" min="90" max="190" value="${Ed.bpm}"></details>
    <button data-ed="ici">▶ Tester depuis la vue</button>
    <button data-ed="test">▶ Tester</button>
    <div id="scene"><canvas id="ecran" width="800" height="320" hidden></canvas><button data-plein="1">⛶ Plein écran</button></div>
    <div class="boite">Nom<input id="eNom" value="${p(Ed.nom)}">Étoiles (1 à 10)<input id="eE" type="number" min="1" max="10" value="${Ed.e}">Vitesse (240 à 400)<input id="eV" type="number" min="240" max="400" value="${Ed.v}">
    <button data-ed="sauver">${D.moi.admin ? "💾 Enregistrer" : "📤 Soumettre (finis-le d'abord avec ▶ Tester)"}</button>${Ed.id ? `<button data-ed="suppr">🗑️ Supprimer</button>` : ""}</div>`;
};
function dessiner() {
  const c = $("#grille"); if (!c) return;
  const boite = $(".defile"), n = Ed.z, total = Ed.L[0].length;
  $("#large").style.width = total * n + "px";
  c.width = boite.clientWidth - 4; c.height = 8 * n; c.style.width = c.width + "px";
  if (!boite.onscroll) {
    boite.scrollLeft = Ed.scroll;
    boite.onscroll = () => { Ed.scroll = boite.scrollLeft; if (boite.scrollLeft + boite.clientWidth > Ed.L[0].length * Ed.z - 200 && Ed.L[0].length < 5000) Ed.L.forEach(r => r.push(..."....................")); dessiner(); };
  }
  const x = c.getContext("2d"), de = Math.floor(boite.scrollLeft / n);
  x.translate(-boite.scrollLeft, 0);
  dessinerDeco(x, Ed.deco, 0, n);
  Ed.L.forEach((r, k) => { for (let i = de; i < Math.min(r.length, de + c.width / n + 2); i++) { x.strokeStyle = i % 10 ? "#ffffff18" : "#ffffff60"; x.lineWidth = 1; x.strokeRect(i * n, k * n, n, n); tuile(x, r[i], i * n, k * n, n); if (!k && i % 10 === 0) { x.fillStyle = "#888"; x.font = "10px sans-serif"; x.fillText(i, i * n + 2, 10); } } });
  x.strokeStyle = "#fff"; x.lineWidth = 3;
  if (Ed.coin) x.strokeRect(Ed.coin[0] * n, Ed.coin[1] * n, n, n);
  if (Ed.sel) { const [a, d, q, y] = Ed.sel; x.strokeRect(a * n, d * n, (q - a + 1) * n, (y - d + 1) * n); }
  const poser = (e, clic) => {
    const b = c.getBoundingClientRect(), i = Math.floor((e.clientX - b.left + boite.scrollLeft) / n), k = Math.floor((e.clientY - b.top) / n);
    if (Ed.L[k]?.[i] === undefined) return;
    if (Ed.cat === "Décor libre") {
      if (!clic) return;
      const j = Ed.deco.findIndex(q => q[0] === i && q[1] === k);
      j >= 0 ? Ed.deco.splice(j, 1) : Ed.deco.push([i, k, Ed.sticker, Ed.taille]);
      return dessiner();
    }
    const memo = () => { Ed.passe.push(copie()); if (Ed.passe.length > 60) Ed.passe.shift(); Ed.futur = []; };
    if (Ed.coller) { memo(); Ed.presse.forEach((r, y) => r.forEach((t, q) => { if (Ed.L[k + y]?.[i + q] !== undefined) Ed.L[k + y][i + q] = t; })); Ed.coller = false; return dessiner(); }
    if (Ed.mode !== "pinceau" && !Ed.coin) { Ed.coin = [i, k]; return dessiner(); }
    const [a, d] = Ed.coin || [i, k], zone = [Math.min(a, i), Math.min(d, k), Math.max(a, i), Math.max(d, k)];
    Ed.coin = null;
    if (Ed.mode === "sel") { Ed.sel = zone; return dessiner(); }
    if (Ed.mode === "pinceau" && Ed.L[k][i] === Ed.outil) return;
    if (clic) memo();
    for (let y = zone[1]; y <= zone[3]; y++) for (let q = zone[0]; q <= zone[2]; q++) Ed.L[y][q] = Ed.outil;
    dessiner();
  };
  c.onpointerdown = e => poser(e, true); c.onpointermove = e => { if (Ed.mode === "pinceau" && e.pointerType === "mouse" && e.buttons === 1) poser(e); };
}
function selection(action) {
  if (action === "coller") { Ed.coller = !!Ed.presse; return; }
  if (!Ed.sel) return alert("Choisis d'abord une zone avec ⬚ Sélection.");
  const [a, d, q, y] = Ed.sel, zone = Ed.L.slice(d, y + 1).map(r => r.slice(a, q + 1));
  if (action === "copier" || action === "couper") Ed.presse = zone;
  if (action === "copier") return;
  Ed.passe.push(copie()); Ed.futur = [];
  zone.forEach((r, k) => (action === "miroir" ? [...r].reverse() : r.map(() => ".")).forEach((t, i) => Ed.L[d + k][a + i] = t));
  dessiner();
}
function annuler(de, vers) { if (Ed?.[de].length) { Ed[vers].push(copie()); Ed.L = Ed[de].pop(); dessiner(); } }
addEventListener("keydown", e => { if (/#editeur/.test(location.hash) && e.ctrlKey && e.key === "z") { e.preventDefault(); annuler("passe", "futur"); } });
addEventListener("click", async e => {
  const d = e.target.dataset;
  if (d.note && Ed) {
    const t = +d.temps, h = +d.note; Ed.seq[t] = Ed.seq[t] === h ? 0 : h; Ed.musique = `m.${Ed.bpm}.${Ed.seq.join("")}`;
    document.querySelectorAll(`[data-temps="${t}"]`).forEach(c => c.classList.toggle("on", +c.dataset.note === Ed.seq[t]));
  }
  if (d.plein) { const s = e.target.parentNode, plein = s.classList.toggle("plein"); plein ? s.requestFullscreen?.().catch(() => {}) : document.fullscreenElement && document.exitFullscreen(); }
  if (d.accepte) { await appel("s_joueur_juger", { t: token, i: +d.accepte, oui: true, e: +$("#et" + d.accepte).value }); await recharger(); }
  if (d.refuse && confirm("Refuser ce level ?")) { await appel("s_joueur_juger", { t: token, i: +d.refuse, oui: false, e: 0 }); await recharger(); }
  const b = e.target.closest("button,.btn,.puces a");
  if (b) b.animate([{ transform: "scale(.9)" }, { transform: "scale(1.08)" }, { transform: "scale(1)" }], 300);
});
addEventListener("input", e => {
  if (!Ed) return;
  if (e.target.id === "eNom") Ed.nom = e.target.value;
  if (e.target.id === "eE") Ed.e = +e.target.value;
  if (e.target.id === "eV") Ed.v = +e.target.value;
  if (e.target.id === "eM") Ed.musique = e.target.value;
  if (e.target.id === "eB") { Ed.bpm = +e.target.value; Ed.musique = `m.${Ed.bpm}.${Ed.seq.join("")}`; }
});
addEventListener("click", async e => {
  const b = e.target.closest("button"); if (!b || !Ed) return;
  const d = b.dataset, plan = () => {
    const fin = Math.max(30, ...Ed.L.map(r => r.join("").replace(/\.+$/, "").length + 6));
    return Ed.L.map(r => r.join("").padEnd(fin, ".").slice(0, fin)).join("|") + "@" + Ed.musique + "@" + Ed.deco.map(q => q.join(",")).join(";");
  };
  if (d.sticker) { Ed.sticker = +d.sticker; afficher(); }
  if (d.taille) { Ed.taille = +d.taille; afficher(); }
  if (d.mode) { Ed.mode = d.mode; Ed.coin = null; document.querySelectorAll("[data-mode]").forEach(o => o.classList.toggle("on", o === b)); }
  if (["copier", "couper", "coller", "miroir", "vider"].includes(d.ed)) selection(d.ed);
  if (d.ed === "ecouter") { const fin = musique(Ed.musique); setTimeout(fin, 5000); }
  if (d.outil) { Ed.outil = d.outil; document.querySelectorAll("[data-outil]").forEach(o => o.classList.toggle("on", o === b)); }
  if (d.ed === "plus") Ed.L.forEach(r => r.push(..."..........")), dessiner();
  if (d.ed === "moins" && Ed.L[0].length > 30) Ed.L.forEach(r => r.splice(-10)), dessiner();
  if (d.cat) { Ed.cat = d.cat; Ed.outil = Object.keys(CATS[d.cat])[0] || Ed.outil; afficher(); }
  if (d.ed === "undo") annuler("passe", "futur");
  if (d.ed === "redo") annuler("futur", "passe");
  if (d.ed === "rect") { Ed.rect = !Ed.rect; Ed.coin = null; b.classList.toggle("on", Ed.rect); }
  if (d.ed === "zp" || d.ed === "zm") { Ed.z = Math.max(16, Math.min(48, Ed.z + (d.ed === "zp" ? 8 : -8))); dessiner(); }
  if (d.ed === "test" || d.ed === "ici") {
    b.blur(); const neuf = $("#ecran").cloneNode(); neuf.hidden = false; $("#ecran").replaceWith(neuf);
    jouer(neuf, { plan: plan(), vitesse: Ed.v, depart: d.ed === "ici" ? Math.floor(Ed.scroll / Ed.z) : 0 }, () => { if (d.ed === "test" && Ed) { Ed.verifie = plan() + Ed.v; alert("Level vérifié ✅"); } }); neuf.scrollIntoView({ block: "center" });
  }
  if (d.ed === "sauver" && !D.moi.admin) {
    if (Ed.verifie !== plan() + Ed.v) return alert("Termine d'abord ton level avec ▶ Tester, sans le modifier ensuite.");
    await appel("s_joueur_soumettre", { t: token, n: Ed.nom, v: Ed.v, d: plan() });
    Ed = null; alert("Envoyé ! Un admin doit l'accepter."); location.hash = "jeu/joueurs"; await recharger();
  } else if (d.ed === "sauver") {
    await appel("s_mini_sauver2", { t: token, i: Ed.id, n: Ed.nom, v: Ed.v, d: plan(), e: Ed.e });
    Ed = null; alert("Enregistré ✅"); location.hash = "jeu"; await recharger();
  }
  if (d.ed === "suppr" && confirm("Supprimer ce level ?")) { await appel("s_mini_suppr", { t: token, i: Ed.id }); Ed = null; location.hash = "jeu"; await recharger(); }
});
pages.joueurs = () => !D.moi?.admin ? "<h2>Réservé aux admins</h2>" : `<h2>👥 Les comptes (${comptesAdmin.length})</h2>${comptesAdmin.map(c => `
  <details class="carte ligne"><summary class="corps"><b>${c.admin ? "🛡️" : "👤"} ${p(c.pseudo)}</b><span class="pts">${total(finis(c.pseudo))} pts</span></summary>
  <div class="corps"><form data-x="mdp" data-j="${p(c.pseudo)}"><input name="val" placeholder="Nouveau mot de passe" minlength="6" required><button>Changer le mot de passe</button></form></div>
  ${c.admin ? "" : `<div class="corps"><form data-x="nom" data-j="${p(c.pseudo)}"><input name="val" value="${p(c.pseudo)}" maxlength="20" required><button>Renommer</button></form></div>
  <div class="corps"><form data-x="valider" data-j="${p(c.pseudo)}"><select name="val">${D.niveaux.map(n => `<option value="${n.id}">${finis(c.pseudo).includes(n) ? "✅ " : ""}${p(n.nom)}</option>`).join("")}</select>
  <button value="1">Donner</button><button value="">Retirer</button></form></div><button data-jsuppr="${p(c.pseudo)}">🗑️ Supprimer le compte</button>`}</details>`).join("")}`;
async function recharger() { await chargerExtras(); avantJSON = ""; await charger(); }
addEventListener("submit", async e => {
  const f = e.target, x = f.dataset.x;
  if (!x) return;
  const val = f.elements.val?.value, j = f.dataset.j;
  if (x === "mdp") await appel("s_admin_mdp", { t: token, p: j, m: val });
  if (x === "nom") await appel("s_admin_renommer", { t: token, p: j, n: val });
  if (x === "valider") await appel("s_admin_valider", { t: token, p: j, n: +val, oui: !!e.submitter.value });
  alert("Enregistré ✅"); await recharger();
});
addEventListener("click", async e => {
  const d = e.target.closest("button")?.dataset;
  if (!d) return;
  if (d.cp) $("#ecran")[d.cp]?.();
  if (d.son) localStorage.getItem("muet") ? localStorage.removeItem("muet") : localStorage.setItem("muet", "1");
  if (d.jouer) {
    const n = M.mini.find(m => m.id == d.jouer);
    document.activeElement.blur(); const ec = $("#ecran").cloneNode(); $("#ecran").replaceWith(ec);
    jouer(ec, { ...n, practice: !!d.pratique }, async essais => { if (D.moi && !D.moi.admin) { await appel("s_mini_reussi", { t: token, m: n.id, e: essais }); await chargerExtras(); } });
  }
  if (d.jsuppr && confirm("Supprimer le compte " + d.jsuppr + " ?")) { await appel("s_admin_supprimer", { t: token, p: d.jsuppr }); await recharger(); }
});
// après une connexion, recharger la liste des comptes
let dernier = token;
setInterval(async () => { if (token !== dernier && D.moi) { dernier = token; await chargerExtras(); afficher(); } }, 500);

// Intro
document.body.insertAdjacentHTML("beforeend", `<div id="intro"><h1>SSHEFA</h1><div class="piste"><i></i><b></b><b></b><b></b></div><small>Touche pour passer</small></div>`);
$("#intro").onclick = () => $("#intro").remove();
setTimeout(() => $("#intro")?.remove(), 3200);
