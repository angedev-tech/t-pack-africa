"use strict";

(function () {
  const client = function () { return window.tpackAfrica && window.tpackAfrica.supabase; };
  const auth = function () { return window.tpackAfrica && window.tpackAfrica.authentification; };
  const idValide = function (id) { return typeof id === "string" && /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(id); };

  async function creer(donnees) {
    const demande = {
      nom: String(donnees.nom || "").trim(),
      entreprise: String(donnees.entreprise || "").trim() || null,
      email: String(donnees.email || "").trim(),
      telephone: String(donnees.telephone || "").trim() || null,
      secteur: String(donnees.secteur || "").trim() || null,
      produit: String(donnees.produit || "").trim() || null,
      quantite: String(donnees.quantite || "").trim() || null,
      dimensions: String(donnees.dimensions || "").trim() || null,
      delai: String(donnees.delai || "").trim() || null,
      lieu: String(donnees.lieu || "").trim() || null,
      message: String(donnees.message || "").trim() || null,
      consentement_donne: donnees.consentement_donne === true
    };
    if (demande.nom.length < 1 || demande.nom.length > 120) throw new Error("Le nom doit contenir de 1 à 120 caractères.");
    if (demande.email.length < 3 || demande.email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(demande.email)) throw new Error("Adresse e-mail invalide.");
    if (demande.telephone && demande.telephone.length > 30) throw new Error("Le numéro de téléphone est trop long.");
    if (!demande.consentement_donne) throw new Error("Le consentement au traitement de la demande est requis.");
    const longueurs = { entreprise: 100, secteur: 120, produit: 120, quantite: 60, dimensions: 160, delai: 80, lieu: 120, message: 3000 };
    for (const [cle, maximum] of Object.entries(longueurs)) {
      if (demande[cle] && demande[cle].length > maximum) throw new Error("Le champ « " + cle + " » dépasse la longueur autorisée.");
    }
    await client().appeler("rest", "demandes_devis", { methode: "POST", corps: demande, entetes: { Prefer: "return=minimal" } });
    return true;
  }

  function normaliserRecherche(valeur) {
    return String(valeur || "")
      .normalize("NFC")
      .slice(0, 80)
      .replace(/[^\p{L}\p{N}@.\s-]/gu, " ")
      .replace(/\s+/g, " ")
      .trim();
  }

  function appliquerFiltres(parametres, options) {
    const statut = options.statut || "";
    if (statut && !["nouveau", "en_cours", "traite"].includes(statut)) {
      throw new Error("Filtre de statut invalide.");
    }
    if (statut) parametres.set("statut", "eq." + statut);
    const recherche = normaliserRecherche(options.recherche);
    if (recherche) {
      const terme = "*" + recherche + "*";
      parametres.set("or", "(nom.ilike." + terme + ",entreprise.ilike." + terme + ",email.ilike." + terme + ")");
    }
  }

  async function lister(options) {
    const filtres = options || {};
    const limiteDemandee = Number(filtres.limite);
    const debutDemande = Number(filtres.debut);
    const limite = Number.isFinite(limiteDemandee) ? Math.min(100, Math.max(1, Math.floor(limiteDemandee))) : 50;
    const debut = Number.isFinite(debutDemande) ? Math.max(0, Math.floor(debutDemande)) : 0;
    const ordre = filtres.ordre === "ancien" ? "asc" : "desc";
    const parametres = new URLSearchParams({
      select: "id,nom,entreprise,email,telephone,secteur,produit,quantite,dimensions,delai,lieu,message,statut,cree_le",
      order: "cree_le." + ordre
    });
    appliquerFiltres(parametres, filtres);
    return auth().appelerAdministrateur("rest", "demandes_devis?" + parametres, {
      entetes: { Range: debut + "-" + (debut + limite - 1) }
    });
  }

  async function compter(options) {
    const filtres = typeof options === "string" ? { statut: options } : (options || {});
    const parametres = new URLSearchParams({ select: "id" });
    appliquerFiltres(parametres, filtres);
    const reponse = await auth().appelerAdministrateur("rest", "demandes_devis?" + parametres, {
      methode: "HEAD",
      entetes: { Prefer: "count=exact", Range: "0-0" }
    });
    const plage = reponse.headers.get("content-range") || "";
    const resultat = plage.match(/\/(\d+)$/);
    if (!resultat) throw new Error("Le nombre de demandes n’est pas disponible.");
    return Number(resultat[1]);
  }

  async function modifierStatut(id, statut) {
    if (!idValide(id)) throw new Error("Identifiant de demande invalide.");
    if (!["nouveau", "en_cours", "traite"].includes(statut)) throw new Error("Statut de demande invalide.");
    const parametres = new URLSearchParams({ id: "eq." + id });
    const lignes = await auth().appelerAdministrateur("rest", "demandes_devis?" + parametres, {
      methode: "PATCH",
      corps: { statut: statut },
      entetes: { Prefer: "return=representation" }
    });
    return lignes[0] || null;
  }

  window.tpackAfrica = window.tpackAfrica || {};
  window.tpackAfrica.serviceDevis = Object.freeze({ creer, lister, compter, modifierStatut });
}());
