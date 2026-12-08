"use strict";

(function () {
  const formulaire = document.getElementById("formulaire-devis");
  if (!formulaire) return;
  const statut = document.getElementById("devis-statut");
  const champPiege = document.getElementById("devis-site");
  const service = window.tpackAfrica && window.tpackAfrica.serviceDevis;
  const configuration = window.tpackAfrica && window.tpackAfrica.supabase;
  const boutonEnregistrer = document.getElementById("enregistrer-devis");
  let envoiEnCours = false;

  const produitDepuisAdresse = new URLSearchParams(location.search).get("produit");
  if (produitDepuisAdresse && formulaire.elements.produit && !formulaire.elements.produit.value) {
    formulaire.elements.produit.value = produitDepuisAdresse.slice(0, 120);
  }
  if (boutonEnregistrer && service && configuration && configuration.estConfigure()) boutonEnregistrer.hidden = false;

  function preparerMessage(canal, donnees) {
    const panier = window.tpackAfrica.obtenirPanier();
    const lignes = [
      "Bonjour T-Pack Africa,",
      "Je souhaite obtenir un devis.",
      "",
      "Nom : " + donnees.get("nom"),
      "Entreprise : " + (donnees.get("entreprise") || "Non renseignée"),
      "Email : " + donnees.get("email"),
      "Téléphone : " + (donnees.get("telephone") || "Non renseigné")
    ];
    if (panier.length) {
      lignes.push("", "Familles souhaitées :");
      panier.forEach(function (ligne) {
        lignes.push("- " + ligne.nom + (ligne.quantite.trim() ? " : " + ligne.quantite.trim() : ""));
      });
    }
    const etiquettes = {
      secteur: "Secteur d’activité",
      produit: "Produit recherché",
      quantite: "Quantité souhaitée",
      dimensions: "Dimensions ou spécifications",
      delai: "Délai souhaité",
      lieu: "Ville ou lieu de livraison"
    };
    Object.keys(etiquettes).forEach(function (nom) {
      const valeur = String(donnees.get(nom) || "").trim();
      if (valeur) lignes.push(etiquettes[nom] + " : " + valeur);
    });
    const besoins = String(donnees.get("besoins") || "").trim();
    if (besoins) lignes.push("", "Message complémentaire : " + besoins);
    window.tpackAfrica.preparerMessage(canal, "Demande de devis T-Pack Africa", lignes.join("\n"));
  }

  formulaire.addEventListener("submit", async function (evenement) {
    evenement.preventDefault();
    if (envoiEnCours || !formulaire.reportValidity()) return;
    if (champPiege && champPiege.value.trim()) {
      statut.textContent = "La demande n’a pas pu être vérifiée. Vérifiez les champs puis réessayez.";
      return;
    }

    const donnees = new FormData(formulaire);
    const canal = evenement.submitter && evenement.submitter.value || "whatsapp";
    if (canal !== "enregistrer") {
      try {
        preparerMessage(canal, donnees);
        statut.textContent = "Vérifiez le message dans l’application choisie, puis confirmez son envoi. Si elle ne s’ouvre pas, contactez-nous directement.";
      } catch (_) {
        statut.textContent = "Le message n’a pas pu être préparé. Vous pouvez nous écrire directement par e-mail ou par téléphone.";
      }
      return;
    }

    if (!service || !configuration || !configuration.estConfigure()) {
      statut.textContent = "L’enregistrement n’est pas disponible pour le moment. Choisissez WhatsApp ou e-mail pour préparer votre message.";
      return;
    }

    envoiEnCours = true;
    const boutons = Array.from(formulaire.querySelectorAll('button[type="submit"]'));
    const etatsBoutons = boutons.map(function (bouton) {
      return { bouton: bouton, libelle: bouton.textContent, desactive: bouton.disabled };
    });
    boutons.forEach(function (bouton) { bouton.disabled = true; });
    if (evenement.submitter) evenement.submitter.textContent = "Enregistrement…";
    formulaire.setAttribute("aria-busy", "true");
    statut.textContent = "Enregistrement de votre demande…";

    try {
      const selection = window.tpackAfrica.obtenirPanier();
      const message = [
        String(donnees.get("besoins") || "").trim(),
        selection.length
          ? "Familles souhaitées : " + selection.map(function (ligne) {
            return ligne.nom + (ligne.quantite.trim() ? " (" + ligne.quantite.trim() + ")" : "");
          }).join(", ")
          : ""
      ].filter(Boolean).join("\n\n");

      await service.creer({
        nom: donnees.get("nom"),
        entreprise: donnees.get("entreprise"),
        email: donnees.get("email"),
        telephone: donnees.get("telephone"),
        secteur: donnees.get("secteur"),
        produit: donnees.get("produit"),
        quantite: donnees.get("quantite"),
        dimensions: donnees.get("dimensions"),
        delai: donnees.get("delai"),
        lieu: donnees.get("lieu"),
        message: message,
        consentement_donne: donnees.get("consentement") === "on"
      });
      formulaire.reset();
      if (window.tpackAfrica.viderPanier) window.tpackAfrica.viderPanier();
      statut.textContent = "Votre demande de devis a bien été enregistrée. Notre équipe vous contactera dans les meilleurs délais. Merci de votre confiance.";
    } catch (_) {
      statut.textContent = "Votre demande n’a pas pu être enregistrée. Réessayez dans quelques instants ou choisissez WhatsApp ou e-mail.";
    } finally {
      etatsBoutons.forEach(function (etat) {
        etat.bouton.textContent = etat.libelle;
        etat.bouton.disabled = etat.desactive;
      });
      formulaire.removeAttribute("aria-busy");
      envoiEnCours = false;
    }
  });
}());
