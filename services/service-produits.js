"use strict";

(function () {
  const client = function () { return window.tpackAfrica && window.tpackAfrica.supabase; };
  const auth = function () { return window.tpackAfrica && window.tpackAfrica.authentification; };
  const clientPublic = function () {
    const instance = client();
    if (!instance || typeof instance.appeler !== "function") throw new Error("Le catalogue en ligne est momentanément indisponible.");
    return instance;
  };
  const idValide = function (id) { return typeof id === "string" && /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(id); };

  async function listerPublic(categorieId) {
    const filtres = {
      select: "id,nom,reference,description,image_url,categorie_id,publie,categorie:categories(nom)",
      publie: "eq.true",
      order: "nom.asc"
    };
    if (categorieId) {
      if (!idValide(categorieId)) throw new Error("Identifiant de catégorie invalide.");
      filtres.categorie_id = "eq." + categorieId;
    }
    const parametres = new URLSearchParams(filtres);
    const lignes = await clientPublic().appeler("rest", "produits?" + parametres);
    if (!Array.isArray(lignes)) throw new Error("La réponse du catalogue est invalide.");
    return lignes.filter(function (produit) { return produit && produit.publie === true; });
  }

  async function obtenirPublic(id) {
    if (!idValide(id)) throw new Error("Identifiant de produit invalide.");
    const parametres = new URLSearchParams({ select: "id,nom,reference,description,image_url,categorie_id,publie,categorie:categories(nom)", id: "eq." + id, publie: "eq.true", limit: "1" });
    const lignes = await clientPublic().appeler("rest", "produits?" + parametres);
    if (!Array.isArray(lignes)) throw new Error("La réponse du catalogue est invalide.");
    const produit = lignes[0];
    return produit && produit.publie === true ? produit : null;
  }

  async function listerAdministration() {
    const parametres = new URLSearchParams({ select: "id,nom,reference,description,image_url,image_chemin,categorie_id,publie,cree_le,categorie:categories(nom)", order: "cree_le.desc" });
    return auth().appelerAdministrateur("rest", "produits?" + parametres);
  }

  async function enregistrer(donnees, id) {
    const produit = {
      nom: String(donnees.nom || "").trim(),
      reference: String(donnees.reference || "").trim() || null,
      description: String(donnees.description || "").trim() || null,
      categorie_id: donnees.categorie_id || null,
      image_url: String(donnees.image_url || "").trim() || null,
      image_chemin: String(donnees.image_chemin || "").trim() || null,
      publie: donnees.publie === true
    };
    if (produit.nom.length < 1 || produit.nom.length > 200) throw new Error("Le nom du produit doit contenir de 1 à 200 caractères.");
    if (produit.description && produit.description.length > 4000) throw new Error("La description est trop longue.");
    if (produit.reference && produit.reference.length > 100) throw new Error("La référence est trop longue.");
    if (produit.categorie_id && !idValide(produit.categorie_id)) throw new Error("Identifiant de catégorie invalide.");
    if (produit.image_url) {
      try {
        const url = new URL(produit.image_url);
        if (url.protocol !== "https:" || produit.image_url.length > 1000) throw new Error();
      } catch (_) {
        throw new Error("L’adresse de l’image doit être une URL HTTP ou HTTPS valide.");
      }
    }
    const options = { methode: id ? "PATCH" : "POST", corps: produit, entetes: { Prefer: "return=representation" } };
    if (id) {
      if (!idValide(id)) throw new Error("Identifiant de produit invalide.");
      options.entetes["Content-Type"] = "application/json";
      options.entetes["Prefer"] = "return=representation";
      const parametres = new URLSearchParams({ id: "eq." + id });
      const lignes = await auth().appelerAdministrateur("rest", "produits?" + parametres, options);
      return lignes[0] || null;
    }
    const lignes = await auth().appelerAdministrateur("rest", "produits", options);
    return lignes[0] || null;
  }

  async function supprimer(id) {
    if (!idValide(id)) throw new Error("Identifiant de produit invalide.");
    const parametres = new URLSearchParams({ id: "eq." + id });
    return auth().appelerAdministrateur("rest", "produits?" + parametres, { methode: "DELETE" });
  }

  window.tpackAfrica = window.tpackAfrica || {};
  window.tpackAfrica.serviceProduits = Object.freeze({ listerPublic, obtenirPublic, listerAdministration, enregistrer, supprimer });
}());
