"use strict";

// Renseigner l’URL du projet et sa clé publiable exacte (sb_publishable_…).
// Une ancienne clé JWT anon reste acceptée. Ne jamais ajouter sb_secret_,
// service_role, mot de passe ou jeton privé dans le code du navigateur.
window.configurationSupabase = Object.freeze({
  url: "https://ddiucplqijvsgykgvenl.supabase.co",
  clePublique: "sb_publishable_rESGXdHFNR_FyYhSQew9Lw_vuId4n8S"
});
