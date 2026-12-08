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
      let charge = parties[1].replace(/-/g, "+").replace(/_/g, "/");
      charge += "=".repeat((4 - charge.length % 4) % 4);
      return JSON.parse(atob(charge)).role === "anon";
    } catch (_) {
      return false;
    }
  }

  function diagnosticConfiguration() {
    if (typeof configuration.url !== "string" || !configuration.url.trim()) {
      return "Renseignez l’URL du projet Supabase.";
    }
    try {
      const adresse = new URL(configuration.url);
      const domaineValide = adresse.protocol === "https:" && /^[a-z0-9-]+\.supabase\.co$/.test(adresse.hostname) && !adresse.port && !adresse.username && !adresse.password && adresse.pathname === "/" && !adresse.search && !adresse.hash;
      const origineSure = location.protocol === "https:" || (location.protocol === "http:" && ["localhost", "127.0.0.1", "[::1]"].includes(location.hostname));
      if (!domaineValide) return "L’URL Supabase doit être l’URL HTTPS du projet, au format https://<projet>.supabase.co.";
      if (!origineSure) return "Le site doit être chargé en HTTPS (ou depuis localhost) pour communiquer avec Supabase.";
      if (!estClePublique(configuration.clePublique)) {
        return "La clé Supabase n’est pas une clé publique reconnue. Copiez la clé sb_publishable_… exacte du projet ou son ancienne clé JWT anon. N’utilisez jamais sb_secret_ ou service_role dans le navigateur.";
      }
      origine = adresse.origin;
      return "";
    } catch (_) {
      return "L’URL du projet Supabase est invalide.";
    }
  }

  function estConfigure() { return diagnosticConfiguration() === ""; }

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
    const diagnostic = diagnosticConfiguration();
    if (diagnostic) throw new Error(diagnostic);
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
    if (!type.includes("application/json")) return reponse;
    const contenu = await reponse.text();
    return contenu ? JSON.parse(contenu) : null;
  }

  window.tpackAfrica = window.tpackAfrica || {};
  window.tpackAfrica.supabase = Object.freeze({
    estConfigure,
    diagnosticConfiguration,
    appeler,
    clePublique: function () { return configuration.clePublique || ""; }
  });
}());
