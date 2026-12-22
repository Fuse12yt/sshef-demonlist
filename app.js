NOUVEAUX.forEach(n => LEVELS.splice(n.rang - 1, 0, { victors: [], verifier: "?", ...n, id: n.nom.toLowerCase().replace(/[^a-z0-9]+/g, "-") }));
const $ = id => document.getElementById(id);
const norme = s => s.trim().toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
const propre = s => String(s).replace(/[&<>"]/g, c => "&#" + c.charCodeAt(0) + ";");
const actif = SUPA_URL !== "A_REMPLACER";
const sb = actif ? supabase.createClient(SUPA_URL, SUPA_KEY) : null;
let token = localStorage.getItem("token"), moi = null, comptes = [], demandes = [], neufs = [];

const valides = p => demandes.filter(d => d.ok && norme(d.pseudo) === norme(p)).map(d => d.level);
const aFini = (l, p) => valides(p).includes(l.id) || [l.verifier, ...l.victors].some(x => norme(x) === norme(p));
const finis = p => LEVELS.filter(l => aFini(l, p));
const total = p => finis(p).reduce((s, l) => s + l.points, 0);
function joueurs() {
  const j = {};
  LEVELS.forEach(l => [l.verifier, ...l.victors].forEach(n => { if (n !== "?") j[norme(n)] = n; }));
  comptes.forEach(p => j[norme(p)] = p);
  return Object.values(j).sort((a, b) => total(b) - total(a));
}

const carte = (l, i) => `<a class="carte ${moi && !moi.admin && aFini(l, moi.pseudo) ? "fini" : ""} ${neufs.includes(l.id) ? "neuf" : ""}"
  style="animation-delay:${i * 50}ms" href="#level/${l.id}" data-nom="${propre(norme(l.nom))}">
  <img src="${propre(l.image)}" alt=""><div class="corps"><span class="rang">#${LEVELS.indexOf(l) + 1}</span><b>${propre(l.nom)}</b><span class="pts">${l.points}</span></div></a>`;
const ligne = (gauche, droite, lien) => `<a class="carte ligne" ${lien ? `href="${lien}"` : ""}><div class="corps"><b>${gauche}</b><span class="pts">${droite}</span></div></a>`;
const lienJoueur = p => `<a class="btn" href="#joueur/${encodeURIComponent(p)}">${propre(p)}</a>`;

const pages = {
  accueil: () => `<div class="hero"><h1>SSHEF DEMONLIST</h1><p>Les demons les plus durs de notre groupe. Qui sera n°1 ?</p>
    <a class="btn" href="#levels">Voir les levels</a><a class="btn" href="#classement">Classement</a></div>
    <div class="stats"><div><b>${LEVELS.length}</b>levels</div><div><b>${joueurs().length}</b>joueurs</div></div>
    <h2>Le top 3</h2><div class="grille">${LEVELS.slice(0, 3).map(carte).join("")}</div>`,
  levels: () => `<h2>Tous les levels</h2><input id="recherche" placeholder="🔍 Chercher un level"><div class="grille">${LEVELS.map(carte).join("")}</div>`,
  level: id => {
    const l = LEVELS.find(x => x.id === id);
    if (!l) return "<h2>Level introuvable</h2>";
    const gagnants = joueurs().filter(p => aFini(l, p) && norme(p) !== norme(l.verifier));
    let action = `<a class="btn" href="#compte">Connecte-toi pour le valider</a>`;
    if (moi?.admin) action = "";
    else if (moi) action = aFini(l, moi.pseudo) ? "<h2>✅ Tu l'as fini</h2>"
      : demandes.some(d => d.level === id && d.pseudo === moi.pseudo) ? "<h2>⏳ En attente d'un admin</h2>"
      : `<button data-id="${l.id}">J'ai fini ce level</button>`;
    return `<div class="grande"><a href="#levels">← Retour</a><div class="carte"><img src="${propre(l.image)}" alt=""></div>
      <h1>#${LEVELS.indexOf(l) + 1} ${propre(l.nom)}</h1>
      <div class="stats"><div><b>${l.points}</b>points</div><div><b>${gagnants.length}</b>victors</div></div>
      <p>Verifier : ${lienJoueur(l.verifier)}</p><p>Victors : ${gagnants.map(lienJoueur).join("") || "Aucun pour l'instant"}</p>
      ${l.createur ? `<p>Créateur : ${propre(l.createur)}</p>` : ""}${l.idGD ? `<p>ID du level : ${propre(l.idGD)}</p>` : ""}
      ${l.description ? `<p>${propre(l.description)}</p>` : ""}${/^https:/.test(l.video) ? `<a class="btn" href="${propre(l.video)}" target="_blank">▶ Voir la vidéo</a>` : ""}
      <div>${action}</div></div>`;
  },
  classement: () => `<h2>Classement des joueurs</h2>${joueurs().map((p, i) =>
    ligne(`${["🥇", "🥈", "🥉"][i] || "#" + (i + 1)} ${propre(p)}`, total(p) + " pts", "#joueur/" + encodeURIComponent(p))).join("")}`,
  joueur: p => `<div class="hero"><h1>${propre(p)}</h1><div class="stats"><div><b>${total(p)}</b>points</div><div><b>${finis(p).length}</b>levels finis</div></div></div>
    <div class="grille">${finis(p).map(carte).join("")}</div>`,
  infos: () => `<div class="grande"><h2>Comment ça marche ?</h2><p>1. Crée ton compte.<br>2. Ouvre un level et clique sur « J'ai fini ».<br>3. Un admin répond Oui ou Non.<br>4. Si c'est Oui, tu gagnes les points.</p>
    <h2>Les points</h2><p>Plus le level est dur, plus il rapporte. Le verifier d'un level reçoit aussi les points.</p></div>`,
  compte: () => {
    if (!actif) return `<div class="boite">⚠️ Comptes pas encore activés : remplis config.js</div>`;
    if (!moi) return `<form class="boite" id="connexion"><h2>Mon compte</h2><input id="pseudo" placeholder="Pseudo" required maxlength="20">
      <input id="mdp" type="password" placeholder="Mot de passe (6 min.)" required minlength="6"><button value="connexion">Se connecter</button><button value="inscription">Créer un compte</button></form>`;
    const attente = demandes.filter(d => !d.ok);
    const corps = moi.admin ? `<h2>Demandes à valider</h2>` + (attente.map(d => `<div class="carte ligne"><div class="corps"><b>${propre(d.pseudo)} : ${propre(LEVELS.find(l => l.id === d.level)?.nom || d.level)}</b>
      <span><button data-p="${propre(d.pseudo)}" data-l="${propre(d.level)}" data-oui="1">Oui</button><button data-p="${propre(d.pseudo)}" data-l="${propre(d.level)}" data-oui="">Non</button></span></div></div>`).join("") || "<p>Aucune demande.</p>")
      : pages.joueur(moi.pseudo);
    return `${corps}<p><button id="sortir">Se déconnecter</button></p>`;
  }
};

function afficher() {
  const [nom, arg] = location.hash.slice(1).split("/");
  const page = pages[nom] ? nom : "accueil";
  $("page").innerHTML = pages[page](decodeURIComponent(arg || ""));
  $("page").style.animation = "none"; $("page").offsetWidth; $("page").style.animation = "";
  document.querySelectorAll("nav a").forEach(a => a.classList.toggle("actif", a.hash === "#" + page));
  $("lienCompte").textContent = moi ? moi.pseudo : "Connexion";
  scrollTo(0, 0);
}
async function appel(f, args) {
  const { data, error } = await sb.rpc(f, args);
  if (error) { alert(error.code === "23505" ? "Ce pseudo est déjà pris." : error.message); throw error; }
  return data;
}
async function charger() {
  if (actif) {
    const e = await appel("etat");
    comptes = e.joueurs; demandes = e.demandes;
    moi = token ? await appel("moi", { t: token }) : null;
    if (moi) {
      const ids = LEVELS.map(l => l.id);
      if (moi.vus) neufs = [...new Set([...neufs, ...ids.filter(i => !moi.vus.includes(i))])];
      await appel("marquer_vus", { t: token, v: ids });
      if (neufs.length && !location.hash) location.hash = "levels";
    }
  }
  afficher();
}
addEventListener("hashchange", afficher);
addEventListener("input", e => {
  if (e.target.id === "recherche") document.querySelectorAll(".grille .carte").forEach(c => c.hidden = !c.dataset.nom.includes(norme(e.target.value)));
});
addEventListener("submit", async e => {
  e.preventDefault();
  token = await appel(e.submitter.value, { p: $("pseudo").value, m: $("mdp").value });
  localStorage.setItem("token", token);
  await charger();
});
addEventListener("click", async e => {
  const b = e.target.closest("button");
  if (!b) return;
  if (b.id === "sortir") { localStorage.removeItem("token"); location.reload(); return; }
  if (b.dataset.id) await appel("demander", { t: token, l: b.dataset.id });
  else if (b.dataset.l) await appel("juger", { t: token, p: b.dataset.p, l: b.dataset.l, oui: !!b.dataset.oui });
  else return;
  await charger();
});
charger();
