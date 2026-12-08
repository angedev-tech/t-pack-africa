"use strict";

(function () {
  const client = function () { return window.tpackAfrica && window.tpackAfrica.supabase; };
  const auth = function () { return window.tpackAfrica && window.tpackAfrica.authentification; };
  const idValide = function (id) { return typeof id === "string" && /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(id); };

  async function lirePublic(cle) {
    if (typeof cle !== "string" || !/^[a-z0-9-]{1,80}$/.test(cle)) throw new Error("Clé de contenu invalide.");
    const parametres = new URLSearchParams({ select: "cle,titre,contenu", cle: "eq." + cle, publie: "eq.true", limit: "1" });
    const lignes = await client().appeler("rest", "contenu_site?" + parametres);
    return lignes[0] || null;
  }

  async function listerPublic() {
    const parametres = new URLSearchParams({ select: "cle,titre,contenu", publie: "eq.true", order: "cle.asc" });
    return client().appeler("rest", "contenu_site?" + parametres);
  }

  async function listerAdministration() {
    const parametres = new URLSearchParams({ select: "id,cle,titre,contenu,publie,modifie_le", order: "cle.asc" });
    return auth().appelerAdministrateur("rest", "contenu_site?" + parametres);
  }

  async function enregistrer(donnees, id) {
    const contenu = {
      cle: String(donnees.cle || "").trim(),
      titre: String(donnees.titre || "").trim(),
      contenu: String(donnees.contenu || "").trim(),
      publie: donnees.publie === true
    };
    if (!/^[a-z0-9-]{1,80}$/.test(contenu.cle)) throw new Error("La clé utilise des minuscules, des chiffres et des tirets.");
    if (!contenu.titre || contenu.titre.length > 160 || contenu.contenu.length > 12000) throw new Error("Vérifiez le titre et la longueur du contenu.");
    const options = { methode: id ? "PATCH" : "POST", corps: contenu, entetes: { Prefer: "return=representation" } };
    if (id) {
      if (!idValide(id)) throw new Error("Identifiant de contenu invalide.");
      const filtre = new URLSearchParams({ id: "eq." + id });
      const lignes = await auth().appelerAdministrateur("rest", "contenu_site?" + filtre, options);
      return lignes[0] || null;
    }
    const lignes = await auth().appelerAdministrateur("rest", "contenu_site", options);
    return lignes[0] || null;
  }

  async function supprimer(id) {
    if (!idValide(id)) throw new Error("Identifiant de contenu invalide.");
    const filtre = new URLSearchParams({ id: "eq." + id });
    return auth().appelerAdministrateur("rest", "contenu_site?" + filtre, { methode: "DELETE" });
  }

  window.tpackAfrica = window.tpackAfrica || {};
  window.tpackAfrica.serviceContenu = Object.freeze({ lirePublic, listerPublic, listerAdministration, enregistrer, supprimer });
}());
