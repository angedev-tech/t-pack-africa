"use strict";

(function () {
  const etat = document.getElementById("etat-produit");
  const fiche = document.getElementById("fiche-produit");
  const service = window.tpackAfrica && window.tpackAfrica.serviceProduits;
  const configuration = window.tpackAfrica && window.tpackAfrica.supabase;
  if (!etat || !fiche) return;
  const id = new URLSearchParams(location.search).get("id");

  function urlImageValide(valeur) {
    try {
      const url = new URL(valeur, location.href);
      return url.protocol === "https:" ? url.href : "";
    } catch (_) {
      return "";
    }
  }

  async function charger() {
    if (!id) { etat.textContent = "Aucun identifiant de produit n’a été fourni."; return; }
    if (!configuration || !configuration.estConfigure()) { etat.textContent = "Le détail des produits sera disponible après la configuration du catalogue."; return; }
    try {
      const produit = await service.obtenirPublic(id);
      if (!produit) { etat.textContent = "Ce produit n’existe pas ou n’est pas publié."; return; }
      document.getElementById("nom-produit").textContent = produit.nom;
      document.getElementById("description-produit").textContent = produit.description || "Contactez notre équipe pour obtenir les informations sur ce produit.";
      document.getElementById("reference-produit").textContent = produit.reference ? "Référence : " + produit.reference : "";
      document.getElementById("categorie-produit").textContent = produit.categorie && produit.categorie.nom || "Produit T-Pack Africa";
      const zoneImage = document.getElementById("image-produit");
      const url = urlImageValide(produit.image_url || "");
      if (url) {
        const image = document.createElement("img");
        image.src = url;
        image.alt = produit.nom;
        image.fetchPriority = "high";
        zoneImage.append(image);
      } else {
        zoneImage.textContent = "Image à venir";
      }
      document.getElementById("lien-devis-produit").href = "demande-devis.html?produit=" + encodeURIComponent(produit.nom);
      fiche.hidden = false;
      etat.hidden = true;
    } catch (erreur) {
      etat.textContent = "Impossible de charger le produit. " + erreur.message;
    }
  }

  charger();
}());
