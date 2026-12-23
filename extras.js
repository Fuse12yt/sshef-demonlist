let M = { mini: [], reussites: [] }, comptesAdmin = [];
async function chargerExtras() {
  M = await appel("s_mini_etat");
  if (D.moi?.admin) comptesAdmin = await appel("s_admin_comptes", { t: token });
}
const et = m => "⭐".repeat(0) + m.etoiles + " ⭐";
const difficulte = n => n <= 2 ? "Facile" : n <= 4 ? "Normal" : n <= 6 ? "Difficile" : n <= 8 ? "Très dur" : "Démon";
pages.jeu = id => {
  const n = M.mini.find(m => m.id == id);
  const qui = m => M.reussites.filter(r => r.mini === m).sort((a, b) => a.essais - b.essais);
  if (n) return `<a href="#jeu">← Retour</a><h2>${p(n.nom)} • ${et(n)} • ${difficulte(n.etoiles)}</h2><canvas id="ecran" width="800" height="320"></canvas>
    <p>Espace, ↑ ou doigt. Cube : sauter. Ball : changer de sol. Ship et Wave : maintenir pour monter.</p><button data-jouer="${n.id}">▶ Jouer</button>
    ${D.moi?.admin ? `<a class="btn" href="#editeur/${n.id}">🛠️ Modifier</a>` : ""}<h2>Ils ont réussi</h2>${qui(n.id).map((r, i) => `<div class="carte ligne"><div class="corps"><b>${["🥇","🥈","🥉"][i] || "✅"} ${p(r.pseudo)}</b><span>${r.essais} essai(s)</span></div></div>`).join("") || "<p>Personne pour l'instant.</p>"}`;
  const score = {};
  M.reussites.forEach(r => score[r.pseudo] = (score[r.pseudo] || 0) + (M.mini.find(m => m.id === r.mini)?.etoiles || 0));
  const groupes = ["Facile", "Normal", "Difficile", "Très dur", "Démon"];
  return `<h2>🕹️ Mini-jeu</h2>${D.moi?.admin ? `<a class="btn" href="#editeur/nouveau">🛠️ Créer un level</a>` : ""}${groupes.map(g => {
    const l = M.mini.filter(m => difficulte(m.etoiles) === g).sort((a, b) => a.etoiles - b.etoiles);
    return l.length ? `<h2>${g}</h2><div class="grille">${l.map(m => `<a class="carte d${groupes.indexOf(g)} ${qui(m.id).some(r => r.pseudo === D.moi?.pseudo) ? "fini" : ""}" href="#jeu/${m.id}"><div class="corps"><b>${p(m.nom)}</b><span class="pts">${et(m)}</span></div><small>✅ ${qui(m.id).length} joueur(s)</small></a>`).join("")}</div>` : "";
  }).join("")}<h2>⭐ Classement des étoiles</h2>${Object.entries(score).sort((a, b) => b[1] - a[1]).map(([j, s], i) => `<div class="carte ligne"><div class="corps"><b>#${i + 1} ${p(j)}</b><span class="pts">${s} ⭐</span></div></div>`).join("") || "<p>Aucune réussite pour l'instant.</p>"}`;
};
// Éditeur
let Ed = null;
const OUTILS = { "#": "Bloc", "^": "Pic", v: "Pic haut", T: "Tremplin", C: "Cube", S: "Ship", B: "Ball", W: "Wave", G: "Gravité", F: "Rapide", N: "Normal", ".": "Gomme" };
pages.editeur = id => {
  if (!D.moi?.admin) return "<h2>Réservé aux admins</h2>";
  if (!Ed || Ed.cle !== id) {
    const n = M.mini.find(m => m.id == id);
    Ed = { cle: id, id: n?.id || null, nom: n?.nom || "Mon level", v: n?.vitesse || 300, e: n?.etoiles || 3, outil: "#", L: (n?.plan || Array(8).fill(".".repeat(60)).join("|")).split("|").map(r => [...r]) };
  }
  setTimeout(dessiner);
  return `<a href="#jeu">← Retour</a><h2>🛠️ Éditeur</h2><div class="puces">${Object.entries(OUTILS).map(([k, t]) => `<button data-outil="${k}" class="${Ed.outil === k ? "on" : ""}" style="border-bottom:5px solid ${COUL[k] || "#888"}">${t}</button>`).join("")}</div>
    <div class="defile"><canvas id="grille" height="192"></canvas></div><p>Clique ou glisse pour placer. Sur téléphone, touche case par case.</p>
    <button data-ed="plus">+10 colonnes</button><button data-ed="moins">−10 colonnes</button><button data-ed="test">▶ Tester</button>
    <canvas id="ecran" width="800" height="320" hidden></canvas>
    <div class="boite">Nom<input id="eNom" value="${p(Ed.nom)}">Étoiles (1 à 10)<input id="eE" type="number" min="1" max="10" value="${Ed.e}">Vitesse (240 à 400)<input id="eV" type="number" min="240" max="400" value="${Ed.v}">
    <button data-ed="sauver">💾 Enregistrer</button>${Ed.id ? `<button data-ed="suppr">🗑️ Supprimer</button>` : ""}</div>`;
};
function dessiner() {
  const c = $("#grille"); if (!c) return;
  c.width = Ed.L[0].length * 24; c.style.width = c.width + "px";
  const x = c.getContext("2d");
  Ed.L.forEach((r, k) => r.forEach((t, i) => { x.strokeStyle = "#ffffff20"; x.lineWidth = 1; x.strokeRect(i * 24, k * 24, 24, 24); tuile(x, t, i * 24, k * 24, 24); }));
  const poser = e => {
    const b = c.getBoundingClientRect(), i = Math.floor((e.clientX - b.left) / 24), k = Math.floor((e.clientY - b.top) / 24);
    if (Ed.L[k]?.[i] === undefined || Ed.L[k][i] === Ed.outil) return;
    Ed.L[k][i] = Ed.outil; dessiner();
  };
  c.onpointerdown = poser; c.onpointermove = e => { if (e.pointerType === "mouse" && e.buttons === 1) poser(e); };
}
addEventListener("input", e => {
  if (!Ed) return;
  if (e.target.id === "eNom") Ed.nom = e.target.value;
  if (e.target.id === "eE") Ed.e = +e.target.value;
  if (e.target.id === "eV") Ed.v = +e.target.value;
});
addEventListener("click", async e => {
  const b = e.target.closest("button"); if (!b || !Ed) return;
  const d = b.dataset, plan = () => Ed.L.map(r => r.join("")).join("|");
  if (d.outil) { Ed.outil = d.outil; document.querySelectorAll("[data-outil]").forEach(o => o.classList.toggle("on", o === b)); }
  if (d.ed === "plus") Ed.L.forEach(r => r.push(..."..........")), dessiner();
  if (d.ed === "moins" && Ed.L[0].length > 30) Ed.L.forEach(r => r.splice(-10)), dessiner();
  if (d.ed === "test") {
    b.blur(); const neuf = $("#ecran").cloneNode(); neuf.hidden = false; $("#ecran").replaceWith(neuf);
    jouer(neuf, { plan: plan(), vitesse: Ed.v }, () => {}); neuf.scrollIntoView({ block: "center" });
  }
  if (d.ed === "sauver") {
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
  if (d.jouer) {
    const n = M.mini.find(m => m.id == d.jouer);
    document.activeElement.blur(); e.target.closest("button").hidden = true;
    jouer($("#ecran"), n, async essais => { if (D.moi && !D.moi.admin) { await appel("s_mini_reussi", { t: token, m: n.id, e: essais }); await chargerExtras(); } });
  }
  if (d.jsuppr && confirm("Supprimer le compte " + d.jsuppr + " ?")) { await appel("s_admin_supprimer", { t: token, p: d.jsuppr }); await recharger(); }
});
// après une connexion, recharger la liste des comptes
let dernier = token;
setInterval(async () => { if (token !== dernier && D.moi) { dernier = token; await chargerExtras(); afficher(); } }, 500);
(async () => { await charger(); await chargerExtras(); afficher(); })();
// Intro
document.body.insertAdjacentHTML("beforeend", `<div id="intro"><h1>SSHEFA</h1><div class="piste"><i></i><b></b><b></b><b></b></div><small>Touche pour passer</small></div>`);
$("#intro").onclick = () => $("#intro").remove();
setTimeout(() => $("#intro")?.remove(), 3200);
