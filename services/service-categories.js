"use strict";

(function () {
  const client = function () { return window.tpackAfrica && window.tpackAfrica.supabase; };
  const auth = function () { return window.tpackAfrica && window.tpackAfrica.authentification; };
  const idValide = function (id) { return typeof id === "string" && /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(id); };

  async function listerPublic() {
    const parametres = new URLSearchParams({ select: "id,nom,slug,description,image_url", actif: "eq.true", order: "nom.asc" });
    return client().appeler("rest", "categories?" + parametres);
  }

  async function listerAdministration() {
    const parametres = new URLSearchParams({ select: "id,nom,slug,description,image_url,actif,cree_le", order: "nom.asc" });
    return auth().appelerAdministrateur("rest", "categories?" + parametres);
  }

  async function enregistrer(donnees, id) {
    const categorie = {
      nom: String(donnees.nom || "").trim(),
      slug: String(donnees.slug || "").trim(),
      description: String(donnees.description || "").trim() || null,
      image_url: String(donnees.image_url || "").trim() || null,
      actif: donnees.actif !== false
    };
    if (!categorie.nom || categorie.nom.length > 120) throw new Error("Le nom de la catégorie doit contenir de 1 à 120 caractères.");
    if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(categorie.slug)) throw new Error("Le slug doit utiliser des lettres minuscules sans accent, des chiffres et des tirets.");
    if (categorie.description && categorie.description.length > 1000) throw new Error("La description de catégorie est trop longue.");
    if (categorie.image_url) {
      try {
        const url = new URL(categorie.image_url);
        if (url.protocol !== "https:" || categorie.image_url.length > 1000) throw new Error();
      } catch (_) {
        throw new Error("L’adresse de l’image doit être une URL HTTP ou HTTPS valide.");
      }
    }
    const options = { methode: id ? "PATCH" : "POST", corps: categorie, entetes: { Prefer: "return=representation" } };
    if (id) {
      if (!idValide(id)) throw new Error("Identifiant de catégorie invalide.");
      const parametres = new URLSearchParams({ id: "eq." + id });
      const lignes = await auth().appelerAdministrateur("rest", "categories?" + parametres, options);
      return lignes[0] || null;
    }
    const lignes = await auth().appelerAdministrateur("rest", "categories", options);
    return lignes[0] || null;
  }

  async function supprimer(id) {
    if (!idValide(id)) throw new Error("Identifiant de catégorie invalide.");
    const parametres = new URLSearchParams({ id: "eq." + id });
    return auth().appelerAdministrateur("rest", "categories?" + parametres, { methode: "DELETE" });
  }

  window.tpackAfrica = window.tpackAfrica || {};
  window.tpackAfrica.serviceCategories = Object.freeze({ listerPublic, listerAdministration, enregistrer, supprimer });
}());
