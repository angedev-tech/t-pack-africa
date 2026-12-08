"use strict";

(function () {
  const auth = window.tpackAfrica && window.tpackAfrica.authentification;
  const message = document.getElementById("message-global-administration");
  let autorisation;

  function afficherMessage(texte) {
    if (message) message.textContent = texte || "";
  }

  async function exigerAcces() {
    if (!autorisation) {
      autorisation = auth.exigerAdministrateur().catch(function (erreur) {
        afficherMessage(erreur.message);
        window.setTimeout(function () { window.location.replace("connexion.html"); }, 800);
        throw erreur;
      });
    }
    return autorisation;
  }

  document.querySelectorAll("[data-deconnexion]").forEach(function (bouton) {
    bouton.addEventListener("click", async function () {
      bouton.disabled = true;
      await auth.deconnecter();
      window.location.replace("connexion.html");
    });
  });

  window.tpackAdmin = Object.freeze({ exigerAcces: exigerAcces, afficherMessage: afficherMessage });
  exigerAcces().catch(function () {});
}());
