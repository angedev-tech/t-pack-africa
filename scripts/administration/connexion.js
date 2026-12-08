"use strict";

(function () {
  const formulaire = document.getElementById("formulaire-connexion");
  if (!formulaire) return;
  const configuration = window.tpackAfrica && window.tpackAfrica.supabase;
  const auth = window.tpackAfrica && window.tpackAfrica.authentification;
  const champs = document.getElementById("champs-connexion");
  const bouton = document.getElementById("bouton-connexion");
  const etat = document.getElementById("etat-configuration");
  const message = document.getElementById("message-connexion");

  if (configuration && configuration.estConfigure()) {
    champs.disabled = false;
    bouton.disabled = false;
    auth.exigerAdministrateur().then(function () {
      window.location.replace("tableau-de-bord.html");
    }).catch(function () {});
  } else {
    etat.textContent = configuration && configuration.diagnosticConfiguration
      ? configuration.diagnosticConfiguration()
      : "Le client Supabase n’est pas chargé. Vérifiez les fichiers JavaScript de configuration.";
  }

  formulaire.addEventListener("submit", async function (evenement) {
    evenement.preventDefault();
    if (!configuration || !configuration.estConfigure() || !formulaire.reportValidity()) return;
    bouton.disabled = true;
    message.textContent = "Connexion en cours…";
    const email = formulaire.elements.email.value.trim();
    const motDePasse = formulaire.elements["mot-de-passe"].value;
    formulaire.elements["mot-de-passe"].value = "";
    try {
      await auth.connecter(email, motDePasse);
      window.location.replace("tableau-de-bord.html");
    } catch (erreur) {
      message.textContent = erreur.message;
      bouton.disabled = false;
    }
  });
}());
