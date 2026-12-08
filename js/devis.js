"use strict";

(function () {
  const formulaireDevis = document.getElementById("formulaire-devis");
  if (formulaireDevis) formulaireDevis.addEventListener("submit", (evenement) => {
    evenement.preventDefault();
    const formulaire = evenement.currentTarget;
    if (!formulaire.reportValidity()) return;
    const champs = new FormData(formulaire);
    const panier = window.tpackAfrica.obtenirPanier();
    const lignes = ["Bonjour T-Pack Africa,", "Je souhaite obtenir un devis.", "", "Nom : " + champs.get("nom"), "Entreprise : " + (champs.get("entreprise") || "Non renseignée"), "Email : " + champs.get("email"), "Téléphone : " + champs.get("telephone")];
    if (panier.length) { lignes.push("", "Familles souhaitées :"); panier.forEach((ligne) => lignes.push("- " + ligne.nom + (ligne.quantite.trim() ? " : " + ligne.quantite.trim() : ""))); }
    ["secteur", "produit", "quantite", "dimensions", "delai", "lieu"].forEach((nom) => { const valeur = String(champs.get(nom) || "").trim(); const etiquettes = { secteur: "Secteur d’activité", produit: "Produit recherché", quantite: "Quantité souhaitée", dimensions: "Dimensions ou spécifications", delai: "Délai souhaité", lieu: "Ville ou lieu de livraison" }; if (valeur) lignes.push(etiquettes[nom] + " : " + valeur); });
    if (String(champs.get("besoins") || "").trim()) lignes.push("", "Message complémentaire : " + champs.get("besoins"));
    window.tpackAfrica.preparerMessage(evenement.submitter?.value || "whatsapp", "Demande de devis T-Pack Africa", lignes.join("\n"));
    const statut = document.getElementById("devis-statut"); if (statut) statut.textContent = "Vérifiez le message dans l’application choisie, puis confirmez son envoi. Si elle ne s’ouvre pas, contactez-nous directement.";
  });


}());
