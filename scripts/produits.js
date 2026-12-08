"use strict";

(function () {
  const etat = document.getElementById("etat-produits-publics");
  const etatCategories = document.getElementById("etat-categories-publices");
  const grille = document.getElementById("grille-produits-publics");
  const serviceProduits = window.tpackAfrica && window.tpackAfrica.serviceProduits;
  const serviceCategories = window.tpackAfrica && window.tpackAfrica.serviceCategories;
  const configuration = window.tpackAfrica && window.tpackAfrica.supabase;
  if (!etat || !grille) return;

  function normaliser(texte) {
    return String(texte || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().trim();
  }

  function urlImageValide(valeur) {
    try {
      const url = new URL(valeur, location.href);
      return url.protocol === "https:" ? url.href : "";
    } catch (_) {
      return "";
    }
  }

  function lienCategorie(categorie) {
    const lien = "produits.html?categorie=" + encodeURIComponent(categorie.id) + "#produits-detailles";
    return lien;
  }

  function nouvelleCarteCategorie(categorie) {
    const article = document.createElement("article");
    article.className = "categorie";
    article.dataset.nom = categorie.nom;
    article.dataset.usages = "";
    article.dataset.materiau = "";
    const zoneImage = document.createElement("div");
    zoneImage.className = "categorie-image";
    const imageUrl = urlImageValide(categorie.image_url || "");
    if (imageUrl) {
      const image = document.createElement("img");
      image.src = imageUrl;
      image.alt = categorie.nom;
      image.loading = "lazy";
      zoneImage.append(image);
    } else {
      zoneImage.className = "categorie-motif";
      zoneImage.textContent = categorie.nom.slice(0, 1).toUpperCase();
      zoneImage.setAttribute("aria-hidden", "true");
    }
    const corps = document.createElement("div");
    corps.className = "categorie-corps";
    const numero = document.createElement("span");
    numero.className = "categorie-numero";
    numero.textContent = "CATÉGORIE";
    const titre = document.createElement("h3");
    titre.textContent = categorie.nom;
    const description = document.createElement("p");
    description.textContent = categorie.description || "Parcourez les produits de cette catégorie.";
    const lien = document.createElement("a");
    lien.className = "lien-fleche";
    lien.href = lienCategorie(categorie);
    lien.textContent = "Voir les produits";
    const ajout = document.createElement("button");
    ajout.className = "ajout";
    ajout.type = "button";
    ajout.dataset.ajouter = categorie.nom;
    ajout.textContent = "Ajouter au devis";
    ajout.addEventListener("click", function () {
      const ajouter = window.tpackAfrica && window.tpackAfrica.ajouterAuPanier;
      if (ajouter && !ajouter(categorie.nom)) {
        const statut = document.getElementById("selection-statut");
        if (statut) statut.textContent = "Le panier contient déjà huit familles. Retirez-en une avant d’en ajouter une autre.";
      }
    });
    corps.append(numero, titre, description, lien, ajout);
    article.append(zoneImage, corps);
    return article;
  }

  function actualiserCategories(categories) {
    const grilleCategories = document.getElementById("categories");
    if (!grilleCategories) return;
    const anciennesCartes = Array.from(grilleCategories.querySelectorAll(".categorie[data-nom]"));
    if (!categories.length) {
      if (etatCategories) etatCategories.textContent = "Aucune catégorie active n’est enregistrée dans le catalogue en ligne. Les familles de présentation restent consultables ci-dessous; confirmez les disponibilités auprès de notre équipe.";
      if (window.tpackAfrica && window.tpackAfrica.filtrerCatalogue) window.tpackAfrica.filtrerCatalogue();
      return;
    }
    if (etatCategories) etatCategories.textContent = "";
    const cartesParNom = new Map(anciennesCartes.map(function (carte) { return [normaliser(carte.dataset.nom), carte]; }));
    const nomsActifs = new Set();
    categories.forEach(function (categorie) {
      const cle = normaliser(categorie.nom);
      nomsActifs.add(cle);
      let carte = cartesParNom.get(cle);
      if (!carte) {
        carte = nouvelleCarteCategorie(categorie);
        grilleCategories.append(carte);
        cartesParNom.set(cle, carte);
        return;
      }
      carte.hidden = false;
      carte.dataset.nom = categorie.nom;
      const titre = carte.querySelector("h3");
      const description = carte.querySelector(".categorie-corps p:not(.categorie-legende)");
      const lien = carte.querySelector(".categorie-corps a");
      const image = carte.querySelector(".categorie-image img");
      if (titre) titre.textContent = categorie.nom;
      if (description && categorie.description) description.textContent = categorie.description;
      if (lien) { lien.href = lienCategorie(categorie); lien.textContent = "Voir les produits"; }
      const boutonAjout = carte.querySelector("[data-ajouter]");
      if (boutonAjout) boutonAjout.dataset.ajouter = categorie.nom;
      const url = urlImageValide(categorie.image_url || "");
      if (image && url) { image.src = url; image.alt = categorie.nom; }
      else if (!carte.querySelector("img") && url) {
        const zoneImage = carte.querySelector(".categorie-image, .categorie-motif");
        if (zoneImage) {
          zoneImage.replaceChildren();
          zoneImage.className = "categorie-image";
          const nouvelleImage = document.createElement("img");
          nouvelleImage.src = url;
          nouvelleImage.alt = categorie.nom;
          nouvelleImage.loading = "lazy";
          zoneImage.append(nouvelleImage);
        }
      }
    });
    anciennesCartes.forEach(function (carte) {
      if (!nomsActifs.has(normaliser(carte.dataset.nom))) carte.remove();
      else carte.hidden = false;
    });
    const select = document.getElementById("filtre-famille");
    if (select) {
      const optionToutes = document.createElement("option");
      optionToutes.value = "";
      optionToutes.textContent = "Toutes les familles";
      select.replaceChildren(optionToutes);
      categories.forEach(function (categorie) {
        const option = document.createElement("option");
        option.value = categorie.nom;
        option.textContent = categorie.nom;
        select.append(option);
      });
    }
    if (window.tpackAfrica && window.tpackAfrica.filtrerCatalogue) window.tpackAfrica.filtrerCatalogue();
  }

  function carteProduit(produit) {
    const article = document.createElement("article");
    article.className = "carte-produit";
    const imageZone = document.createElement("div");
    imageZone.className = "carte-produit-image";
    const url = urlImageValide(produit.image_url || "");
    if (url) {
      const image = document.createElement("img");
      image.src = url;
      image.alt = produit.nom;
      image.loading = "lazy";
      imageZone.append(image);
    } else {
      imageZone.textContent = "Image à venir";
    }
    const corps = document.createElement("div");
    corps.className = "carte-produit-corps";
    if (produit.categorie && produit.categorie.nom) {
      const categorie = document.createElement("span");
      categorie.className = "carte-produit-categorie";
      categorie.textContent = produit.categorie.nom;
      corps.append(categorie);
    }
    const titre = document.createElement("h3");
    titre.textContent = produit.nom;
    const description = document.createElement("p");
    description.textContent = produit.description || "Contactez-nous pour connaître les détails de ce produit.";
    const lien = document.createElement("a");
    lien.className = "lien-fleche";
    lien.href = "details-produit.html?id=" + encodeURIComponent(produit.id);
    lien.textContent = "Voir le produit";
    corps.append(titre, description, lien);
    article.append(imageZone, corps);
    return article;
  }

  async function charger() {
    if (!configuration || !configuration.estConfigure()) {
      if (etatCategories) etatCategories.textContent = "Le catalogue en ligne n’est pas configuré. Les familles de présentation restent consultables ci-dessous.";
      etat.textContent = "Le catalogue détaillé sera disponible après la configuration de Supabase.";
      return;
    }
    if (serviceCategories) {
      try {
        actualiserCategories(await serviceCategories.listerPublic());
      } catch (_) {
        if (etatCategories) etatCategories.textContent = "Impossible de vérifier les catégories auprès du catalogue en ligne. Les familles de présentation restent affichées.";
      }
    } else if (etatCategories) {
      etatCategories.textContent = "Le service des catégories est indisponible. Les familles de présentation restent affichées.";
    }
    try {
      if (!serviceProduits || typeof serviceProduits.listerPublic !== "function") throw new Error("Service produits indisponible");
      const categorie = new URLSearchParams(location.search).get("categorie");
      const produits = await serviceProduits.listerPublic(categorie || undefined);
      grille.replaceChildren();
      produits.forEach(function (produit) { grille.append(carteProduit(produit)); });
      etat.textContent = produits.length ? "" : "Aucun produit détaillé n’est publié dans cette catégorie pour le moment.";
    } catch (_) {
      etat.textContent = "Impossible de charger le catalogue détaillé pour le moment. Vérifiez votre connexion puis réessayez.";
    }
  }

  charger();
}());
