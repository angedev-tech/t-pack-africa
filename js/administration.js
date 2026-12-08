"use strict";

(function () {
  const configuration = window.configurationSupabase || {};
  const formulaire = document.getElementById("formulaire-connexion");
  const champsConnexion = document.getElementById("champs-connexion");
  const boutonConnexion = document.getElementById("bouton-connexion");
  const zoneConnexion = document.getElementById("connexion-administration");
  const zoneTableau = document.getElementById("tableau-administration");
  const messageConnexion = document.getElementById("message-connexion");
  const messageTableau = document.getElementById("message-tableau");
  const liste = document.getElementById("liste-demandes");
  const etatDemandes = document.getElementById("etat-demandes");
  const champsStatistiques = ["nombre-produits", "nombre-categories", "nombre-demandes", "nombre-attente", "nombre-traitees"];
  let jeton = "";
  let finSession;
  let version = 0;
  let origine;

  function cleEstPublique(cle) {
    if (typeof cle !== "string") return false;
    if (/^sb_publishable_[A-Za-z0-9_-]+$/.test(cle)) return true;
    try {
      const parties = cle.split(".");
      if (parties.length !== 3) return false;
      const charge = parties[1].replace(/-/g, "+").replace(/_/g, "/");
      return JSON.parse(atob(charge)).role === "anon";
    } catch (_) { return false; }
  }

  function configurationValide() {
    try {
      const adresse = new URL(configuration.url);
      const domaineValide = adresse.protocol === "https:" && /^[a-z0-9-]+\.supabase\.co$/.test(adresse.hostname) && !adresse.port && !adresse.username && !adresse.password && adresse.pathname === "/" && !adresse.search && !adresse.hash;
      const connexionSecurisee = location.protocol === "https:" || (location.protocol === "http:" && ["localhost", "127.0.0.1", "[::1]"].includes(location.hostname));
      if (!domaineValide || !connexionSecurisee || !cleEstPublique(configuration.clePublique)) return false;
      origine = adresse.origin;
      return true;
    } catch (_) { return false; }
  }

  function entetesSession() {
    return { apikey: configuration.clePublique, Authorization: "Bearer " + jeton };
  }

  function viderTableau() {
    champsStatistiques.forEach((id) => { document.getElementById(id).textContent = "—"; });
    liste.replaceChildren();
    etatDemandes.textContent = "Chargement des demandes…";
    messageTableau.textContent = "";
  }

  function fermerSession(message) {
    const ancienJeton = jeton;
    version += 1;
    jeton = "";
    clearTimeout(finSession);
    viderTableau();
    zoneTableau.hidden = true;
    zoneConnexion.hidden = false;
    formulaire.reset();
    boutonConnexion.disabled = !configurationValide();
    messageConnexion.textContent = message || "Vous êtes déconnecté.";
    if (ancienJeton && origine) {
      fetch(origine + "/auth/v1/logout?scope=local", { method: "POST", headers: { apikey: configuration.clePublique, Authorization: "Bearer " + ancienJeton } }).catch(() => {});
    }
  }

  async function compter(table, filtre) {
    const parametres = new URLSearchParams({ select: "id" });
    if (filtre) parametres.set("statut", "eq." + filtre);
    const reponse = await fetch(origine + "/rest/v1/" + table + "?" + parametres, { method: "HEAD", headers: { ...entetesSession(), Prefer: "count=exact" }, cache: "no-store" });
    if (!reponse.ok) throw new Error("Impossible de charger les statistiques.");
    const plage = reponse.headers.get("content-range") || "";
    const total = plage.match(/\/(\d+)$/);
    if (!total) throw new Error("Le nombre de résultats n’est pas disponible.");
    return total[1];
  }

  async function lireDemandes() {
    const parametres = new URLSearchParams({ select: "nom,produit,statut,cree_le", order: "cree_le.desc", limit: "5" });
    const reponse = await fetch(origine + "/rest/v1/demandes_devis?" + parametres, { headers: entetesSession(), cache: "no-store" });
    if (!reponse.ok) throw new Error("Impossible de charger les demandes.");
    const donnees = await reponse.json();
    if (!Array.isArray(donnees)) throw new Error("Réponse de données inattendue.");
    return donnees;
  }

  function afficherDemandes(demandes) {
    liste.replaceChildren();
    etatDemandes.textContent = demandes.length ? "" : "Aucune demande enregistrée pour le moment.";
    const statuts = { nouveau: "Nouveau", en_cours: "En cours", traite: "Traité" };
    demandes.forEach((demande) => {
      const ligne = document.createElement("li");
      const details = document.createElement("div");
      details.className = "demande-principale";
      const nom = document.createElement("strong");
      nom.textContent = demande.nom || "Demande sans nom";
      const description = document.createElement("span");
      const date = new Date(demande.cree_le);
      description.textContent = (demande.produit || "Demande générale") + (Number.isNaN(date.getTime()) ? "" : " · " + new Intl.DateTimeFormat("fr-FR", { dateStyle: "medium" }).format(date));
      const statut = document.createElement("span");
      statut.className = "demande-statut";
      statut.textContent = statuts[demande.statut] || "Statut inconnu";
      details.append(nom, description);
      ligne.append(details, statut);
      liste.append(ligne);
    });
  }

  async function actualiser() {
    if (!jeton) return;
    const versionCourante = ++version;
    messageTableau.textContent = "Actualisation des données…";
    try {
      const valeurs = await Promise.all([compter("produits"), compter("categories"), compter("demandes_devis"), compter("demandes_devis", "nouveau"), compter("demandes_devis", "traite"), lireDemandes()]);
      if (versionCourante !== version || !jeton) return;
      champsStatistiques.forEach((id, indice) => { document.getElementById(id).textContent = valeurs[indice]; });
      afficherDemandes(valeurs[5]);
      messageTableau.textContent = "Données actualisées.";
    } catch (_) {
      if (versionCourante !== version || !jeton) return;
      viderTableau();
      etatDemandes.textContent = "Les demandes sont indisponibles.";
      messageTableau.textContent = "Impossible de charger les données. Vérifiez la configuration et les autorisations, puis réessayez.";
    }
  }

  formulaire.addEventListener("submit", async (evenement) => {
    evenement.preventDefault();
    if (!configurationValide() || !formulaire.reportValidity()) return;
    boutonConnexion.disabled = true;
    messageConnexion.textContent = "Connexion en cours…";
    let candidat = "";
    try {
      const reponse = await fetch(origine + "/auth/v1/token?grant_type=password", {
        method: "POST",
        headers: { apikey: configuration.clePublique, "Content-Type": "application/json" },
        body: JSON.stringify({ email: formulaire.elements.email.value.trim(), password: formulaire.elements["mot-de-passe"].value }),
        cache: "no-store"
      });
      formulaire.elements["mot-de-passe"].value = "";
      if (!reponse.ok) throw new Error("Connexion impossible. Vérifiez vos identifiants.");
      const session = await reponse.json();
      if (!session.access_token || !session.user?.id || !Number.isFinite(session.expires_in) || session.expires_in <= 0) throw new Error("Session invalide.");
      candidat = session.access_token;
      const parametres = new URLSearchParams({ select: "utilisateur_id,actif", utilisateur_id: "eq." + session.user.id, actif: "eq.true" });
      const verification = await fetch(origine + "/rest/v1/administrateurs?" + parametres, { headers: { apikey: configuration.clePublique, Authorization: "Bearer " + candidat }, cache: "no-store" });
      if (!verification.ok) throw new Error("Impossible de vérifier les droits administrateur.");
      const droits = await verification.json();
      if (!Array.isArray(droits) || !droits.some((droit) => droit.utilisateur_id === session.user.id && droit.actif === true)) throw new Error("Ce compte n’a pas accès à l’administration.");
      jeton = candidat;
      candidat = "";
      finSession = setTimeout(() => fermerSession("Votre session a expiré. Reconnectez-vous."), Math.min(session.expires_in * 1000, 2147483647));
      zoneConnexion.hidden = true;
      zoneTableau.hidden = false;
      messageConnexion.textContent = "";
      await actualiser();
    } catch (erreur) {
      formulaire.elements["mot-de-passe"].value = "";
      messageConnexion.textContent = erreur instanceof TypeError ? "Connexion au service impossible. Vérifiez votre réseau." : erreur.message;
      if (candidat) fetch(origine + "/auth/v1/logout?scope=local", { method: "POST", headers: { apikey: configuration.clePublique, Authorization: "Bearer " + candidat } }).catch(() => {});
    } finally { boutonConnexion.disabled = !configurationValide(); }
  });

  document.getElementById("actualiser-tableau").addEventListener("click", actualiser);
  document.getElementById("deconnexion").addEventListener("click", () => fermerSession());
  if (configurationValide()) { champsConnexion.disabled = false; boutonConnexion.disabled = false; }
  else messageConnexion.textContent = "L’administration n’est pas encore configurée. La connexion Supabase doit être préparée avant utilisation.";
}());
