"use strict";

(function () {
  const formulaire = document.getElementById("formulaire-devis");
  if (!formulaire) return;
  const statut = document.getElementById("devis-statut");
  const service = window.tpackAfrica && window.tpackAfrica.serviceDevis;
  const configuration = window.tpackAfrica && window.tpackAfrica.supabase;
  const boutonEnregistrer = document.getElementById("enregistrer-devis");
  const produitDepuisAdresse = new URLSearchParams(location.search).get("produit");
  if (produitDepuisAdresse && formulaire.elements.produit && !formulaire.elements.produit.value) {
    formulaire.elements.produit.value = produitDepuisAdresse.slice(0, 120);
  }
  if (boutonEnregistrer && service && configuration && configuration.estConfigure()) boutonEnregistrer.hidden = false;

  formulaire.addEventListener("submit", async function (evenement) {
    evenement.preventDefault();
    if (!formulaire.reportValidity()) return;
    const donnees = new FormData(formulaire);
    const canal = evenement.submitter && evenement.submitter.value || "whatsapp";

    if (canal === "enregistrer") {
      if (!service || !configuration || !configuration.estConfigure()) {
        statut.textContent = "L’enregistrement n’est pas configuré. Choisissez WhatsApp ou e-mail pour préparer votre message.";
        return;
      }
      const bouton = evenement.submitter;
      bouton.disabled = true;
      statut.textContent = "Enregistrement de votre demande…";
      const selection = window.tpackAfrica.obtenirPanier();
      const message = [
        String(donnees.get("besoins") || "").trim(),
        selection.length ? "Familles souhaitées : " + selection.map(function (ligne) { return ligne.nom + (ligne.quantite.trim() ? " (" + ligne.quantite.trim() + ")" : ""); }).join(", ") : ""
      ].filter(Boolean).join("\n\n");
      try {
        await service.creer({
          nom: donnees.get("nom"), entreprise: donnees.get("entreprise"), email: donnees.get("email"), telephone: donnees.get("telephone"),
          secteur: donnees.get("secteur"), produit: donnees.get("produit"), quantite: donnees.get("quantite"), dimensions: donnees.get("dimensions"),
          delai: donnees.get("delai"), lieu: donnees.get("lieu"), message: message,
          consentement_donne: donnees.get("consentement") === "on"
        });
        formulaire.reset();
        if (window.tpackAfrica.viderPanier) window.tpackAfrica.viderPanier();
        statut.textContent = "Votre demande a été enregistrée. T-Pack Africa pourra vous recontacter avec les coordonnées indiquées.";
      } catch (erreur) {
        statut.textContent = "La demande n’a pas pu être enregistrée : " + erreur.message + " Vous pouvez préparer votre message avec WhatsApp ou e-mail.";
      } finally {
        bouton.disabled = false;
      }
      return;
    }

    const panier = window.tpackAfrica.obtenirPanier();
    const lignes = [
      "Bonjour T-Pack Africa,",
      "Je souhaite obtenir un devis.",
      "",
      "Nom : " + donnees.get("nom"),
      "Entreprise : " + (donnees.get("entreprise") || "Non renseignée"),
      "Email : " + donnees.get("email"),
      "Téléphone : " + donnees.get("telephone")
    ];
    if (panier.length) {
      lignes.push("", "Familles souhaitées :");
      panier.forEach(function (ligne) { lignes.push("- " + ligne.nom + (ligne.quantite.trim() ? " : " + ligne.quantite.trim() : "")); });
    }
    const etiquettes = {
      secteur: "Secteur d’activité", produit: "Produit recherché", quantite: "Quantité souhaitée",
      dimensions: "Dimensions ou spécifications", delai: "Délai souhaité", lieu: "Ville ou lieu de livraison"
    };
    Object.keys(etiquettes).forEach(function (nom) {
      const valeur = String(donnees.get(nom) || "").trim();
      if (valeur) lignes.push(etiquettes[nom] + " : " + valeur);
    });
    if (String(donnees.get("besoins") || "").trim()) lignes.push("", "Message complémentaire : " + donnees.get("besoins"));
    window.tpackAfrica.preparerMessage(canal, "Demande de devis T-Pack Africa", lignes.join("\n"));
    statut.textContent = "Vérifiez le message dans l’application choisie, puis confirmez son envoi. Si elle ne s’ouvre pas, contactez-nous directement.";
  });
}());
