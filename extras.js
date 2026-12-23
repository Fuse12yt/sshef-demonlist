let M = { mini: [], reussites: [] }, comptesAdmin = [];
async function chargerExtras() {
  M = await appel("s_mini_etat");
  if (D.moi?.admin) comptesAdmin = await appel("s_admin_comptes", { t: token });
}
pages.jeu = id => {
  const n = M.mini.find(m => m.id == id);
  const qui = m => M.reussites.filter(r => r.mini === m).sort((a, b) => a.essais - b.essais);
  if (n) return `<a href="#jeu">← Retour</a><h2>${p(n.nom)}</h2><canvas id="ecran" width="800" height="300"></canvas><p>Espace, ↑ ou touche l'écran pour sauter.</p>
    <button data-jouer="${n.id}">▶ Jouer</button><h2>Ils ont réussi</h2>${qui(n.id).map((r, i) => `<div class="carte ligne"><div class="corps"><b>${["🥇","🥈","🥉"][i] || "✅"} ${p(r.pseudo)}</b><span class="pts">${r.essais} essai(s)</span></div></div>`).join("") || "<p>Personne pour l'instant.</p>"}
    ${D.moi?.admin ? formMini(n) : ""}`;
  const score = {};
  M.reussites.forEach(r => score[r.pseudo] = (score[r.pseudo] || 0) + 1);
  return `<h2>🕹️ Mini-jeu</h2><div class="grille">${M.mini.map(m => `<a class="carte" href="#jeu/${m.id}"><div class="corps"><b>${p(m.nom)}</b><span class="pts">✅ ${qui(m.id).length}</span></div></a>`).join("")}</div>
    <h2>Classement du mini-jeu</h2>${Object.entries(score).sort((a, b) => b[1] - a[1]).map(([j, s], i) => `<div class="carte ligne"><div class="corps"><b>#${i + 1} ${p(j)}</b><span class="pts">${s} level(s)</span></div></div>`).join("") || "<p>Aucune réussite pour l'instant.</p>"}
    ${D.moi?.admin ? formMini({ nom: "", vitesse: 320, plan: "..........^.......^......##.....^^........T......" }) : ""}`;
};
const formMini = n => `<form class="boite" data-x="mini" data-id="${n.id || ""}"><h2>${n.id ? "Modifier" : "Nouveau level"}</h2>Nom<input name="nom" required value="${p(n.nom)}">
  Vitesse (250 à 420)<input name="v" type="number" min="250" max="420" value="${n.vitesse}">Dessin : . vide, ^ pic, # bloc, T tremplin<textarea name="plan" required pattern="">${p(n.plan)}</textarea>
  <button>Enregistrer</button>${n.id ? `<button type="button" data-msuppr="${n.id}">Supprimer</button>` : ""}</form>`;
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
  if (x === "mini") await appel("s_mini_sauver", { t: token, i: f.dataset.id ? +f.dataset.id : null, n: f.elements.nom.value, v: +f.elements.v.value, d: f.elements.plan.value.replace(/\s/g, "") });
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
  if (d.msuppr && confirm("Supprimer ce level ?")) { await appel("s_mini_suppr", { t: token, i: +d.msuppr }); location.hash = "jeu"; await recharger(); }
});
// après une connexion, recharger la liste des comptes
let dernier = token;
setInterval(async () => { if (token !== dernier && D.moi) { dernier = token; await chargerExtras(); afficher(); } }, 500);
(async () => { await charger(); await chargerExtras(); afficher(); })();
// Intro
document.body.insertAdjacentHTML("beforeend", `<div id="intro"><h1>SSHEFA</h1><div class="piste"><i></i><b></b><b></b><b></b></div><small>Touche pour passer</small></div>`);
$("#intro").onclick = () => $("#intro").remove();
setTimeout(() => $("#intro")?.remove(), 3200);
