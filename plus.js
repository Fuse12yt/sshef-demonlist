// Réglages, progression, profils, modérateurs, neige
globalThis.R = { volume: 100, particules: true, secousse: true, auto: true, hitbox: false, neige: true, calme: false, ...JSON.parse(localStorage.getItem("reglages") || "{}") };
let P = { progres: [], modo: false, attente: [], journal: [], modos: [] };
const local = () => JSON.parse(localStorage.getItem("essais") || "{}");
globalThis.essaisDe = id => Math.max(local()[id] || 0, P.progres.find(x => x.mini === id && x.pseudo === D.moi?.pseudo)?.essais || 0);
globalThis.progres = async (id, pct, essais) => {
  localStorage.setItem("essais", JSON.stringify({ ...local(), [id]: essais }));
  if (!D.moi || D.moi.admin) return;
  const moi = P.progres.find(x => x.mini === id && x.pseudo === D.moi.pseudo);
  if (moi) { moi.pct = Math.max(moi.pct, pct); moi.essais = essais; } else P.progres.push({ pseudo: D.moi.pseudo, mini: id, pct, essais });
  await sb.rpc("s_progres", { t: token, m: id, c: pct, e: essais });
};
async function chargerPlus() { const { data } = await sb.rpc("s_plus", { t: token }); if (data) P = data; }

const profil = pages.joueur;
pages.joueur = j => {
  const demon = finis(j).sort((a, b) => a.pos - b.pos)[0];
  const jeu = M.reussites.filter(r => r.pseudo === j).map(r => M.mini.find(m => m.id === r.mini)).filter(Boolean).sort((a, b) => b.etoiles - a.etoiles);
  return `<div class="trophees"><div class="trophee">🔥 Demon le plus dur${demon ? `<a href="#level/${demon.id}"><img src="${p(demon.image)}" alt=""><b>#${demon.pos} ${p(demon.nom)}</b></a>` : "<b>Aucun</b>"}</div>
    <div class="trophee">🕹️ Level du jeu le plus dur<b>${jeu[0] ? `<a href="#jeu/${jeu[0].id}">${p(jeu[0].nom)} • ${jeu[0].etoiles} ⭐</a>` : "Aucun"}</b><small>${jeu.length} levels finis • ${jeu.reduce((s, m) => s + m.etoiles, 0)} ⭐</small></div></div>` + profil(j);
};
const jeuAvant = pages.jeu;
pages.jeu = id => {
  const n = M.mini.find(m => m.id == id);
  if (!n) return jeuAvant(id);
  const l = P.progres.filter(x => x.mini === n.id).sort((a, b) => b.pct - a.pct || a.essais - b.essais);
  return jeuAvant(id) + `<h2>📊 Classement du level</h2>${l.map((x, i) => `<a class="carte ligne" href="#joueur/${encodeURIComponent(x.pseudo)}"><div class="corps"><b>#${i + 1} ${p(x.pseudo)}</b><span class="pts">${x.pct} %</span><small>${x.essais} essais</small></div><div class="barre"><i style="width:${x.pct}%"></i></div></a>`).join("") || "<p>Personne n'a encore essayé.</p>"}`;
};
const OPTIONS = [["particules", "✨ Particules"], ["secousse", "📳 Secousse à la mort"], ["auto", "◆ Checkpoints automatiques"], ["hitbox", "🟩 Voir la hitbox"], ["neige", "❄️ Neige (jusqu'au 25 décembre)"], ["calme", "🧘 Moins d'animations"]];
pages.reglages = () => `<div class="boite"><h2>⚙️ Réglages</h2>${OPTIONS.map(([k, t]) => `<label class="option">${t}<input type="checkbox" data-r="${k}" ${R[k] ? "checked" : ""}></label>`).join("")}
  <label>🔊 Volume <input type="range" data-r="volume" value="${R.volume}"></label></div>
  ${D.moi?.admin ? `<div class="boite"><h2>🪐 Gravité (tout le monde)</h2><input type="range" id="grav" min="70" max="130" value="${Math.round((+D.textes.gravite || 1) * 100)}"><b id="gv">${Math.round((+D.textes.gravite || 1) * 100)} %</b><p>Attention : loin de 100 %, des levels peuvent devenir impossibles.</p></div>` : ""}`;
pages.staff = () => !(D.moi?.admin || P.modo) ? "<h2>Réservé au staff</h2>" : `<h2>🛡️ Staff</h2>
  ${D.moi.admin ? `<div class="boite">Modérateurs<select id="modo">${comptesAdmin.filter(c => !c.admin).map(c => `<option>${p(c.pseudo)}</option>`).join("")}</select><button data-modo="1">Nommer modo</button><button data-modo="">Retirer</button><p>Modos : ${P.modos.map(p).join(", ") || "aucun"}</p></div>` : ""}
  <h2>Demandes</h2>${P.attente.map(a => `<div class="carte ligne"><div class="corps"><b>${p(a.pseudo)} : ${p(niveau(a.niveau)?.nom)}</b><span><button data-juge="${a.niveau}" data-j="${p(a.pseudo)}" data-oui="1">Oui</button><button data-juge="${a.niveau}" data-j="${p(a.pseudo)}" data-oui="">Non</button></span></div></div>`).join("") || "<p>Aucune.</p>"}
  <h2>Levels à accepter</h2>${M.mini.filter(m => m.statut !== "ok").map(m => `<div class="carte ligne"><div class="corps"><b>${p(m.nom)} par ${p(m.auteur)}</b><span><input type="number" id="et${m.id}" min="1" max="10" value="3" style="width:70px"><button data-accepte="${m.id}">Accepter</button><button data-refuse="${m.id}">Refuser</button></span></div></div>`).join("") || "<p>Aucun.</p>"}
  <h2>📜 Journal</h2>${P.journal.map(j => `<p>${new Date(j.quand).toLocaleString("fr-FR")} — ${p(j.texte)}</p>`).join("")}`;

const compteAvant = pages.compte;
pages.compte = () => (D.moi?.admin || P.modo ? `<a class="btn" href="#staff">🛡️ Espace staff</a>` : "") + compteAvant();

function neige() {
  const d = new Date(), noel = d.getMonth() === 11 && d.getDate() <= 25;
  document.querySelectorAll(".flocon").forEach(f => f.remove());
  document.body.classList.toggle("calme", !!R.calme);
  if (noel && R.neige && !R.calme) for (let i = 0; i < 45; i++)
    document.body.insertAdjacentHTML("beforeend", `<span class="flocon" style="left:${Math.random() * 100}%;font-size:${8 + Math.random() * 16}px;animation-duration:${6 + Math.random() * 9}s;animation-delay:-${Math.random() * 15}s">❄</span>`);
}
addEventListener("input", e => {
  const d = e.target.dataset;
  if (d.r) { R[d.r] = e.target.type === "checkbox" ? e.target.checked : +e.target.value; localStorage.setItem("reglages", JSON.stringify(R)); if (d.r === "neige" || d.r === "calme") neige(); }
  if (e.target.id === "grav") $("#gv").textContent = e.target.value + " %";
});
addEventListener("change", async e => { if (e.target.id === "grav") { await appel("s_texte", { t: token, c: "gravite", v: String(e.target.value / 100) }); avantJSON = ""; await charger(); } });
addEventListener("click", async e => {
  const b = e.target.closest("button"); if (!b) return;
  if (b.dataset.atelier) { const z = $("#page"); z.classList.toggle("atelier"); setTimeout(dessiner, 50); }
  if (b.dataset.modo !== undefined) { await appel("s_modo", { t: token, p: $("#modo").value, oui: !!b.dataset.modo }); await chargerPlus(); afficher(); }
});
addEventListener("hashchange", () => $("#page").classList.remove("atelier"));
// applique la gravité et recharge le staff en direct
async function direct() {
  GRAV = +D.textes.gravite || 1;
  if (!document.querySelector("canvas") && !document.activeElement.matches("input,select,textarea")) { await charger(); GRAV = +D.textes.gravite || 1; await chargerPlus(); if (/#staff/.test(location.hash)) afficher(); }
  else { const { data } = await sb.rpc("s_etat", { t: token }); if (data) GRAV = +data.textes.gravite || 1; }
}
setInterval(direct, 8000);
(async () => { await charger(); await chargerExtras(); await chargerPlus(); GRAV = +D.textes.gravite || 1; afficher(); })();
neige();

// Les 3 listes
const etoilesDe = j => M.reussites.filter(r => r.pseudo === j).reduce((s, r) => s + (M.mini.find(m => m.id === r.mini)?.etoiles || 0), 0);
const nbJeu = j => M.reussites.filter(r => r.pseudo === j).length;
const SUCCES = [
  ["🥇", "Premier demon", "Valider 1 level de la Demon List", j => finis(j).length >= 1],
  ["🔥", "Chasseur de demons", "Valider 5 demons", j => finis(j).length >= 5],
  ["👿", "Maître des demons", "Valider 15 demons", j => finis(j).length >= 15],
  ["👑", "Conquérant du top 1", "Valider le demon n°1", j => finis(j).some(n => n.pos === 1)],
  ["💯", "500 points", "Atteindre 500 points", j => total(finis(j)) >= 500],
  ["🕹️", "Premiers pas", "Finir 1 level du jeu", j => nbJeu(j) >= 1],
  ["🚀", "Joueur confirmé", "Finir 10 levels du jeu", j => nbJeu(j) >= 10],
  ["⭐", "Pluie d'étoiles", "Gagner 50 étoiles", j => etoilesDe(j) >= 50],
  ["🎯", "Du premier coup", "Finir un level du jeu en 1 essai", j => M.reussites.some(r => r.pseudo === j && r.essais === 1)],
  ["💀", "Persévérant", "Faire 100 essais sur un level", j => P.progres.some(x => x.pseudo === j && x.essais >= 100)]
];
const choix = () => `<div class="listes">
  <a href="#levels" class="liste l1"><span>👿</span><b>Demon List</b><small>${D.niveaux.length} demons de Geometry Dash</small></a>
  <a href="#succes" class="liste l2"><span>🏅</span><b>Achievement List</b><small>${SUCCES.length} succès à débloquer</small></a>
  <a href="#etoiles" class="liste l3"><span>⭐</span><b>Star List</b><small>${M.mini.filter(m => m.statut === "ok").length} levels du site</small></a></div>`;
const accueilAvant = pages.accueil;
pages.accueil = () => `<h2 style="text-align:center">Choisis ta liste</h2>${choix()}` + accueilAvant();
pages.succes = () => `<a href="#accueil">← Les 3 listes</a><h2>🏅 Achievement List</h2><div class="grille">${SUCCES.map(([icone, nom, desc, ok]) => {
  const qui = D.joueurs.filter(ok), moi = D.moi && qui.includes(D.moi.pseudo);
  return `<div class="carte succes ${moi ? "fini" : ""}"><span>${icone}</span><b>${nom}</b><p>${desc}</p><small>${moi ? "✅ Débloqué" : "🔒 Pas encore"}</small><small>${qui.map(p).join(", ") || "Personne"}</small></div>`;
}).join("")}</div>`;
pages.etoiles = () => {
  const l = M.mini.filter(m => m.statut === "ok").sort((a, b) => b.etoiles - a.etoiles);
  const rang = D.joueurs.map(j => [j, etoilesDe(j)]).sort((a, b) => b[1] - a[1]);
  return `<a href="#accueil">← Les 3 listes</a><h2>⭐ Star List</h2>${l.map((m, i) => `<a class="carte ligne" href="#jeu/${m.id}"><div class="corps"><b>#${i + 1} ${p(m.nom)}</b><span class="pts">${m.etoiles} ⭐</span><small>✅ ${M.reussites.filter(r => r.mini === m.id).length} joueur(s)</small></div></a>`).join("")}
    <h2>Classement des étoiles</h2>${rang.map(([j, s], i) => `<a class="carte ligne" href="#joueur/${encodeURIComponent(j)}"><div class="corps"><b>#${i + 1} ${p(j)}</b><span class="pts">${s} ⭐</span></div></a>`).join("") || "<p>Aucun joueur.</p>"}`;
};

// Nouveaux réglages
const THEMES = { bleu: ["#5b4bff", "#1fb6e0"], violet: ["#8b2be2", "#ff4bbd"], rouge: ["#d91e46", "#ff8a2a"], vert: ["#0e9f6e", "#9bd91e"] };
function theme() {
  const [a, b] = THEMES[R.theme] || THEMES.bleu, s = document.documentElement.style;
  s.setProperty("--a", a); s.setProperty("--b", b); s.setProperty("--bleu", b);
  document.documentElement.style.fontSize = ""; document.body.style.fontSize = (R.texte || 18) + "px";
}
const reglagesAvant = pages.reglages;
pages.reglages = () => {
  const liste = (k, t, o) => `<label class="option">${t}<select data-s="${k}">${o.map(([v, n]) => `<option value="${v}" ${String(R[k] ?? o[0][0]) === v ? "selected" : ""}>${n}</option>`).join("")}</select></label>`;
  return `<div class="boite"><h2>🎨 Style</h2>${liste("theme", "Thème du site", Object.keys(THEMES).map(k => [k, k]))}${liste("texte", "Taille du texte", [["18", "Normale"], ["16", "Petite"], ["21", "Grande"]])}
    ${liste("skin", "Couleur de ton skin", [["", "Selon le mode"], ["#ffffff", "Blanc"], ["#ff3b6b", "Rouge"], ["#3ecf6e", "Vert"], ["#ffc94a", "Or"], ["#b04bff", "Violet"]])}
    ${liste("portail", "Skin des portails", [["classique", "Classique"], ["neon", "Néon tournant"], ["cristal", "Cristal"]])}${liste("trainee", "Traînée", [["30", "Normale"], ["0", "Aucune"], ["80", "Longue"]])}
    ${liste("victoire", "Animation de victoire", [["true", "Oui"], ["false", "Non"]])}</div>` + reglagesAvant();
};
addEventListener("change", e => {
  const k = e.target.dataset.s; if (!k) return;
  const v = e.target.value;
  R[k] = k === "victoire" ? v === "true" : k === "trainee" || k === "texte" ? +v : v;
  localStorage.setItem("reglages", JSON.stringify(R)); theme();
});
theme();

// NEW, pièces, amis
var S = { pieces: [], amis: [], niveaux: {}, mini: {} };
const plusAvant = chargerPlus;
chargerPlus = async () => { await plusAvant(); const { data } = await sb.rpc("s_social", { t: token }); if (data) { S = data; badges(); } };
const nbPieces = j => S.pieces.filter(x => x.pseudo === j).reduce((s, x) => s + x.n, 0);
const amisDe = j => S.amis.filter(a => a.ok && (a.de === j || a.a === j)).map(a => a.de === j ? a.a : a.de);
globalThis.gagnerPieces = async (id, n) => { if (D.moi && !D.moi.admin && n > 0) { await sb.rpc("s_piece", { t: token, m: id, c: n }); await chargerPlus(); } };

function badges() {
  document.querySelectorAll('#page a.carte[href^="#level/"], #page a.carte[href^="#jeu/"]').forEach(a => {
    const [type, id] = a.hash.slice(1).split("/"), quand = (type === "level" ? S.niveaux : S.mini)[id];
    const neuf = quand && Date.now() - new Date(quand) < 5 * 3600e3, b = a.querySelector(".new");
    if (neuf && !b) a.insertAdjacentHTML("beforeend", '<i class="new">NEW</i>');
    if (!neuf) b?.remove();
  });
}
new MutationObserver(badges).observe($("#page"), { childList: true });
setInterval(badges, 60000);

const classementPieces = () => `<h2>🪙 Classement des pièces</h2>${D.joueurs.map(j => [j, nbPieces(j)]).sort((a, b) => b[1] - a[1]).map(([j, n], i) => `<a class="carte ligne" href="#joueur/${encodeURIComponent(j)}"><div class="corps"><b>#${i + 1} ${p(j)}</b><span class="pts">${n} 🪙</span></div></a>`).join("") || "<p>Aucun joueur.</p>"}`;
const etoilesAvant = pages.etoiles;
pages.etoiles = () => etoilesAvant() + classementPieces();
const jeuAvant2 = pages.jeu;
pages.jeu = id => jeuAvant2(id) + (!id ? classementPieces() : "");

SUCCES.push(
  ["🪙", "Première pièce", "Ramasser 1 pièce", j => nbPieces(j) >= 1],
  ["💰", "Trésor", "Ramasser 30 pièces", j => nbPieces(j) >= 30],
  ["🤝", "Sociable", "Avoir 1 ami", j => amisDe(j).length >= 1],
  ["🎉", "La bande", "Avoir 4 amis", j => amisDe(j).length >= 4],
  ["🛠️", "Créateur", "Avoir 1 level accepté", j => M.mini.some(m => m.auteur === j && m.statut === "ok")]);

function boutonAmi(j) {
  if (!D.moi || D.moi.admin || j === D.moi.pseudo || !D.joueurs.includes(j)) return "";
  const a = S.amis.find(a => (a.de === D.moi.pseudo && a.a === j) || (a.a === D.moi.pseudo && a.de === j));
  const b = (action, texte) => `<button data-ami="${action}" data-qui="${p(j)}">${texte}</button>`;
  if (!a) return b("ajouter", "➕ Ajouter en ami");
  if (a.ok) return b("retirer", "✖ Retirer des amis");
  return a.de === D.moi.pseudo ? b("retirer", "⏳ Annuler la demande") : b("accepter", "✅ Accepter") + b("retirer", "Refuser");
}
const ligneAmi = j => `<div class="carte ligne"><div class="corps"><a href="#joueur/${encodeURIComponent(j)}"><b>${p(j)}</b><br><small>${total(finis(j))} pts • ${etoilesDe(j)} ⭐ • ${nbPieces(j)} 🪙</small></a><span>${boutonAmi(j)}</span></div></div>`;
pages.amis = () => {
  if (!D.moi || D.moi.admin) return "<h2>Connecte-toi avec un compte joueur</h2>";
  const moi = D.moi.pseudo, recues = S.amis.filter(a => !a.ok && a.a === moi).map(a => a.de), amis = amisDe(moi);
  return `${recues.length ? `<h2>📨 Demandes reçues</h2>${recues.map(ligneAmi).join("")}` : ""}<h2>👫 Mes amis (${amis.length})</h2>${amis.map(ligneAmi).join("") || "<p>Pas encore d'amis.</p>"}
    <h2>🔎 Tous les joueurs</h2>${D.joueurs.filter(j => j !== moi && !amis.includes(j) && !recues.includes(j)).map(ligneAmi).join("") || "<p>Personne d'autre.</p>"}`;
};
const joueurAvant = pages.joueur;
pages.joueur = j => `<div class="puces">${boutonAmi(j)}<a href="#amis">👫 Liste d'amis</a></div>` + joueurAvant(j);
addEventListener("click", async e => {
  const d = e.target.closest("button")?.dataset;
  if (!d?.ami) return;
  await appel("s_ami", { t: token, p: d.qui, action: d.ami }); await chargerPlus(); afficher();
});
