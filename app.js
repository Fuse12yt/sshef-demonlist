const $ = s => document.querySelector(s);
const p = s => String(s ?? "").replace(/[&<>"']/g, c => "&#" + c.charCodeAt(0) + ";");
const sb = supabase.createClient(SUPA_URL, SUPA_KEY);
let token = localStorage.getItem("s_token"), D = { niveaux: [], joueurs: [], faits: [], attente: [], textes: {}, moi: null };

async function appel(f, a) {
  const { data, error } = await sb.rpc(f, a);
  if (error) { alert(error.code === "23505" ? "Ce pseudo est déjà pris." : error.message); throw error; }
  return data;
}
async function charger() { D = await appel("s_etat", { t: token }); afficher(); }
const niveau = id => D.niveaux.find(n => n.id == id);
const finis = (j, jours) => D.faits.filter(f => f.pseudo === j && (!jours || Date.now() - new Date(f.quand) < jours * 864e5)).map(f => niveau(f.niveau)).filter(Boolean);
const total = l => l.reduce((s, n) => s + n.points, 0);
const admin = () => D.moi?.admin;

const carte = (n, i) => `<a class="carte ${D.moi && finis(D.moi.pseudo).includes(n) ? "fini" : ""}" style="animation-delay:${i * 50}ms" href="#level/${n.id}" data-nom="${p(n.nom.toLowerCase())}">
  <img src="${p(n.image || "images/b.jpg")}" alt=""><div class="corps"><span class="rang">#${n.pos}</span><b>${p(n.nom)}</b><span class="pts">${n.points} pts</span></div></a>`;

const pages = {
  accueil: () => `<div class="hero"><h1>SSHEF DEMONLIST</h1><p>${p(D.textes.accueil)}</p><a class="btn" href="#levels">Voir les levels</a><a class="btn" href="#compte">${D.moi ? "Mon profil" : "Créer mon compte"}</a></div>
    <div class="stats"><div><b>${D.niveaux.length}</b>levels</div><div><b>${D.joueurs.length}</b>joueurs</div><div><b>${D.faits.length}</b>validations</div></div>
    <h2>Le top 3</h2><div class="grille">${D.niveaux.slice(0, 3).map(carte).join("")}</div>
    ${admin() ? `<form data-f="texte" data-cle="accueil"><textarea name="val">${p(D.textes.accueil)}</textarea><button>Enregistrer le texte</button></form>` : ""}`,
  levels: () => `<h2>Tous les levels</h2><input id="recherche" placeholder="🔍 Chercher un level"><div class="grille">${D.niveaux.map(carte).join("")}${admin() ? `<a class="carte plus" href="#edit/nouveau">+</a>` : ""}</div>`,
  level: id => {
    const n = niveau(id);
    if (!n) return "<h2>Level introuvable</h2>";
    let action = `<a class="btn" href="#compte">Connecte-toi pour le valider</a>`;
    if (admin()) action = `<a class="btn" href="#edit/${n.id}">✏️ Modifier</a><button data-suppr="${n.id}">🗑️ Supprimer</button>`;
    else if (D.moi) action = finis(D.moi.pseudo).includes(n) ? "<h2>✅ Validé</h2>" : D.attente.some(a => a.niveau === n.id) ? "<h2>⏳ En attente d'un admin</h2>" : `<button data-fini="${n.id}">J'ai fini ce level</button>`;
    return `<div class="grande"><a href="#levels">← Retour</a><div class="carte"><img src="${p(n.image || "images/b.jpg")}" alt=""></div><h1>#${n.pos} ${p(n.nom)}</h1>
      <div class="stats"><div><b>${n.points}</b>points</div></div><p>${p(n.description)}</p>${/^https:/.test(n.video) ? `<a class="btn" href="${p(n.video)}" target="_blank">▶ Vidéo</a>` : ""}<div>${action}</div></div>`;
  },
  edit: id => {
    if (!admin()) return "<h2>Réservé aux admins</h2>";
    const n = niveau(id) || { nom: "", points: 50, pos: D.niveaux.length + 1, description: "", video: "" };
    return `<form class="boite" data-f="niveau" data-id="${n.id || ""}"><h2>${n.id ? "Modifier" : "Nouveau level"}</h2>
      Nom<input name="nom" required value="${p(n.nom)}">Classement<input name="pos" type="number" min="1" required value="${n.pos}">
      Points<input name="points" type="number" min="0" required value="${n.points}">Description<textarea name="description">${p(n.description)}</textarea>
      Lien vidéo<input name="video" value="${p(n.video)}">Image<input name="fichier" type="file" accept="image/*"><button>Enregistrer</button></form>`;
  },
  classement: (per = "tout") => {
    const jours = { jour: 1, semaine: 7, mois: 30 }[per];
    const liste = D.joueurs.map(j => [j, finis(j, jours)]).sort((a, b) => total(b[1]) - total(a[1]));
    return `<h2>Classement</h2>${[["jour", "24 h"], ["semaine", "7 jours"], ["mois", "30 jours"], ["tout", "Toujours"]].map(([k, t]) => `<a class="btn" href="#classement/${k}">${k === per ? "● " : ""}${t}</a>`).join("")}
      ${liste.map(([j, f], i) => `<a class="carte ligne" style="animation-delay:${i * 80}ms" href="#joueur/${encodeURIComponent(j)}"><div class="corps"><b>${["🥇", "🥈", "🥉"][i] || "#" + (i + 1)} ${p(j)}</b><span class="pts">${total(f)} pts</span></div></a>`).join("") || "<p>Aucun joueur pour l'instant. Sois le premier !</p>"}`;
  },
  joueur: j => `<div class="hero"><h1>${p(j)}</h1><div class="stats"><div><b>${total(finis(j))}</b>points</div><div><b>${finis(j).length}</b>levels</div></div></div><div class="grille">${finis(j).map(carte).join("")}</div>`,
  infos: () => `<div class="grande"><h2>Comment ça marche ?</h2><p style="white-space:pre-line">${p(D.textes.infos)}</p>${admin() ? `<form data-f="texte" data-cle="infos"><textarea name="val" rows="10">${p(D.textes.infos)}</textarea><button>Enregistrer</button></form>` : ""}</div>`,
  compte: () => {
    if (!D.moi) return `<form class="boite" data-f="compte"><h2>Mon compte</h2><input name="pseudo" placeholder="Pseudo" required maxlength="20"><input name="mdp" type="password" placeholder="Mot de passe (6 min.)" required minlength="6">
      <button value="s_connexion">Se connecter</button><button value="s_inscription">Créer un compte</button></form>`;
    const corps = admin() ? `<h2>Demandes à valider</h2>${D.attente.map(a => `<div class="carte ligne"><div class="corps"><b>${p(a.pseudo)} : ${p(niveau(a.niveau)?.nom)}</b><span>
      <button data-juge="${a.niveau}" data-j="${p(a.pseudo)}" data-oui="1">Oui</button><button data-juge="${a.niveau}" data-j="${p(a.pseudo)}" data-oui="">Non</button></span></div></div>`).join("") || "<p>Aucune demande.</p>"}` : pages.joueur(D.moi.pseudo);
    return corps + `<p><button id="sortir">Se déconnecter</button></p>`;
  }
};
function afficher() {
  const [nom, arg] = location.hash.slice(1).split("/");
  const page = pages[nom] ? nom : "accueil";
  $("#page").innerHTML = pages[page](arg ? decodeURIComponent(arg) : undefined);
  $("#page").style.animation = "none"; $("#page").offsetWidth; $("#page").style.animation = "";
  document.querySelectorAll("nav a").forEach(a => a.classList.toggle("actif", a.hash === "#" + page));
  $("#lienCompte").textContent = D.moi ? D.moi.pseudo : "Connexion";
}
function tuto() {
  document.body.insertAdjacentHTML("beforeend", `<div id="tuto"><div class="boite"><h2>Bienvenue ! 🎉</h2><p>1. Ouvre « Levels » et choisis un level.</p><p>2. Clique sur « J'ai fini ce level ».</p><p>3. Un admin vérifie et répond Oui ou Non.</p><p>4. Si c'est Oui, tes points montent au classement.</p><button id="ferme">C'est parti</button></div></div>`);
}
function image(fichier) {
  return new Promise((ok, non) => {
    const i = new Image();
    i.onload = () => { const c = document.createElement("canvas"); c.width = 480; c.height = 270;
      const e = Math.max(480 / i.width, 270 / i.height);
      c.getContext("2d").drawImage(i, (480 - i.width * e) / 2, (270 - i.height * e) / 2, i.width * e, i.height * e);
      ok(c.toDataURL("image/jpeg", .8)); };
    i.onerror = () => { alert("Image illisible : utilise un JPG ou un PNG."); non(); };
    i.src = URL.createObjectURL(fichier);
  });
}
addEventListener("hashchange", () => { afficher(); scrollTo(0, 0); });
addEventListener("input", e => { if (e.target.id === "recherche") document.querySelectorAll("a[data-nom]").forEach(c => c.hidden = !c.dataset.nom.includes(e.target.value.toLowerCase())); });
addEventListener("submit", async e => {
  e.preventDefault();
  const f = e.target, v = Object.fromEntries(new FormData(f));
  if (f.dataset.f === "compte") {
    const action = e.submitter.value;
    token = await appel(action, { p: v.pseudo, m: v.mdp });
    localStorage.setItem("s_token", token);
    await charger();
    if (action === "s_inscription") tuto();
  } else if (f.dataset.f === "texte") {
    await appel("s_texte", { t: token, c: f.dataset.cle, v: v.val });
    await charger(); alert("Enregistré ✅");
  } else {
    const img = v.fichier.size ? await image(v.fichier) : null;
    await appel("s_niveau", { t: token, i: f.dataset.id ? +f.dataset.id : null, n: v.nom, pts: +v.points, rang: +v.pos, img, d: v.description, vid: v.video });
    location.hash = "levels"; await charger();
  }
});
addEventListener("click", async e => {
  const b = e.target.closest("button");
  if (!b) return;
  const d = b.dataset;
  if (b.id === "ferme") return $("#tuto").remove();
  if (b.id === "sortir") { localStorage.removeItem("s_token"); location.reload(); return; }
  if (d.fini) await appel("s_demander", { t: token, n: +d.fini });
  else if (d.juge) await appel("s_juger", { t: token, p: d.j, n: +d.juge, oui: !!d.oui });
  else if (d.suppr && confirm("Supprimer ce level ?")) { await appel("s_supprimer", { t: token, i: +d.suppr }); location.hash = "levels"; }
  else return;
  await charger();
});
charger();
setInterval(() => { if (!document.activeElement.matches("input,textarea") && !/#edit|#infos/.test(location.hash) && !$("#tuto")) charger(); }, 30000);
