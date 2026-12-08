"use strict";

(function () {
  const formulaireContact = document.getElementById("formulaire-contact");
  if (formulaireContact) formulaireContact.addEventListener("submit", (evenement) => {
    evenement.preventDefault();
    const formulaire = evenement.currentTarget;
    if (!formulaire.reportValidity()) return;
    const champs = new FormData(formulaire);
    const message = ["Bonjour T-Pack Africa,", "", "Nom : " + champs.get("nom"), "Email : " + champs.get("email"), "Sujet : " + champs.get("sujet"), "", String(champs.get("message"))].join("\n");
    window.tpackAfrica.preparerMessage(evenement.submitter?.value || "email", "Contact T-Pack Africa : " + champs.get("sujet"), message);
    const statut = document.getElementById("contact-statut"); if (statut) statut.textContent = "Vérifiez le message dans l’application choisie, puis confirmez son envoi. Si elle ne s’ouvre pas, contactez-nous directement.";
  });


}());
