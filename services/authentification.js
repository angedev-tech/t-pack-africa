"use strict";

(function () {
  const cleSession = "tpack-session-administration-v1";
  const client = function () { return window.tpackAfrica && window.tpackAfrica.supabase; };

  function lireSession() {
    try {
      const session = JSON.parse(sessionStorage.getItem(cleSession) || "null");
      if (session && typeof session.access_token === "string" && typeof session.refresh_token === "string" && Number.isFinite(session.expires_at)) return session;
    } catch (_) {}
    return null;
  }

  function enregistrerSession(session) {
    const copie = { ...session, expires_at: Date.now() + Math.max(0, Number(session.expires_in) || 0) * 1000 };
    sessionStorage.setItem(cleSession, JSON.stringify(copie));
    return copie;
  }

  function effacerSession() {
    sessionStorage.removeItem(cleSession);
  }

  async function sessionValide() {
    const service = client();
    let session = lireSession();
    if (!session || !service || !service.estConfigure()) return null;
    if (session.expires_at > Date.now() + 60000) return session;
    try {
      const actualisee = await service.appeler("auth", "token?grant_type=refresh_token", {
        methode: "POST",
        corps: { refresh_token: session.refresh_token }
      });
      session = enregistrerSession(actualisee);
      return session;
    } catch (_) {
      effacerSession();
      return null;
    }
  }

  async function connecter(email, motDePasse) {
    const service = client();
    if (!service || !service.estConfigure()) throw new Error("Supabase n’est pas configuré.");
    const session = await service.appeler("auth", "token?grant_type=password", {
      methode: "POST",
      corps: { email: String(email || "").trim(), password: String(motDePasse || "") }
    });
    if (!session.access_token || !session.refresh_token || !session.user || !session.user.id || !Number.isFinite(session.expires_in)) {
      throw new Error("La réponse d’authentification est incomplète.");
    }
    const sauvegardee = enregistrerSession(session);
    try {
      await verifierDroits(sauvegardee);
    } catch (erreur) {
      effacerSession();
      throw erreur;
    }
    return sauvegardee;
  }

  async function verifierDroits(session) {
    const service = client();
    const parametres = new URLSearchParams({
      select: "utilisateur_id,actif",
      utilisateur_id: "eq." + session.user.id,
      actif: "eq.true",
      limit: "1"
    });
    const lignes = await service.appeler("rest", "administrateurs?" + parametres, { jeton: session.access_token });
    if (!Array.isArray(lignes) || !lignes.some(function (ligne) { return ligne.utilisateur_id === session.user.id && ligne.actif === true; })) {
      throw new Error("Ce compte n’a pas d’autorisation administrateur active.");
    }
    return session;
  }

  async function exigerAdministrateur() {
    const session = await sessionValide();
    if (!session) throw new Error("Session expirée. Reconnectez-vous.");
    return verifierDroits(session);
  }

  async function appelerAdministrateur(api, chemin, options) {
    const service = client();
    const session = await exigerAdministrateur();
    return service.appeler(api || "rest", chemin, { ...(options || {}), jeton: session.access_token });
  }

  async function deconnecter() {
    const service = client();
    const session = lireSession();
    effacerSession();
    if (session && service && service.estConfigure()) {
      try {
        await service.appeler("auth", "logout?scope=local", { methode: "POST", jeton: session.access_token });
      } catch (_) {}
    }
  }

  window.tpackAfrica = window.tpackAfrica || {};
  window.tpackAfrica.authentification = Object.freeze({
    connecter,
    deconnecter,
    sessionValide,
    exigerAdministrateur,
    appelerAdministrateur
  });
}());
