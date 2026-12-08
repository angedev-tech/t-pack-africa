"use strict";

(function () {
  const configuration = window.configurationSupabase || {};
  let origine = "";

  function estClePublique(cle) {
    if (typeof cle !== "string") return false;
    if (/^sb_publishable_[A-Za-z0-9_-]+$/.test(cle)) return true;
    try {
      const parties = cle.split(".");
      if (parties.length !== 3) return false;
      const charge = parties[1].replace(/-/g, "+").replace(/_/g, "/");
      return JSON.parse(atob(charge)).role === "anon";
    } catch (_) {
      return false;
    }
  }

  function estConfigure() {
    try {
      const adresse = new URL(configuration.url);
      const domaineValide = adresse.protocol === "https:" && /^[a-z0-9-]+\.supabase\.co$/.test(adresse.hostname) && !adresse.port && !adresse.username && !adresse.password && adresse.pathname === "/" && !adresse.search && !adresse.hash;
      const origineSure = location.protocol === "https:" || (location.protocol === "http:" && ["localhost", "127.0.0.1", "[::1]"].includes(location.hostname));
      if (!domaineValide || !origineSure || !estClePublique(configuration.clePublique)) return false;
      origine = adresse.origin;
      return true;
    } catch (_) {
      return false;
    }
  }

  function entetes(jeton, contenuJson) {
    const entetesRequete = {
      apikey: configuration.clePublique,
      Authorization: "Bearer " + (jeton || configuration.clePublique)
    };
    if (contenuJson) entetesRequete["Content-Type"] = "application/json";
    return entetesRequete;
  }

  async function appeler(api, chemin, options) {
    const parametres = options || {};
    if (!estConfigure()) throw new Error("Supabase n’est pas configuré. Renseignez l’URL du projet et sa clé publiable.");
    const racine = api === "auth" ? "/auth/v1/" : api === "storage" ? "/storage/v1/" : "/rest/v1/";
    const methode = parametres.methode || "GET";
    const contientJson = parametres.corps !== undefined && !(parametres.corps instanceof Blob);
    const entetesRequete = { ...entetes(parametres.jeton, contientJson), ...(parametres.entetes || {}) };
    const corps = contientJson ? JSON.stringify(parametres.corps) : parametres.corps;
    let reponse;
    try {
      reponse = await fetch(origine + racine + chemin, {
        method: methode,
        headers: entetesRequete,
        body: corps,
        cache: "no-store"
      });
    } catch (_) {
      throw new Error("Le service Supabase est injoignable. Vérifiez la connexion réseau.");
    }
    if (!reponse.ok) {
      let detail = "";
      try {
        const erreur = await reponse.json();
        detail = erreur.message || erreur.msg || "";
      } catch (_) {}
      throw new Error(detail || "La requête Supabase a échoué (" + reponse.status + ").");
    }
    if (reponse.status === 204) return null;
    if (methode === "HEAD") return reponse;
    const type = reponse.headers.get("content-type") || "";
    return type.includes("application/json") ? reponse.json() : reponse;
  }

  window.tpackAfrica = window.tpackAfrica || {};
  window.tpackAfrica.supabase = Object.freeze({
    estConfigure,
    appeler,
    clePublique: function () { return configuration.clePublique || ""; }
  });
}());
