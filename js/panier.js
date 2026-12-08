"use strict";

(function () {
  const clePanier = "tpack-statique-panier-v1";
  const categories = Array.from(document.querySelectorAll("[data-ajouter]"));
  const noms = ["Sacs et sachets", "Emballages alimentaires", "Pots et bols", "Boîtes et cartons", "Gobelets et bouteilles", "Emballages cosmétiques", "Pochettes et accessoires", "Fournitures professionnelles"];
  const nomsAutorises = new Set(noms);
  const zonePanier = document.getElementById("panier");
  const messagePanier = document.getElementById("panier-message");
  const selectionStatut = document.getElementById("selection-statut");
  let stockageDisponible = true;

  function lirePanier() {
    try {
      const donnees = JSON.parse(localStorage.getItem(clePanier) || "[]");
      if (!Array.isArray(donnees)) return [];
      return donnees.filter((ligne, indice) => ligne && nomsAutorises.has(ligne.nom) && typeof ligne.quantite === "string" && ligne.quantite.length <= 60 && donnees.findIndex((autre) => autre && autre.nom === ligne.nom) === indice).slice(0, 8);
    } catch (erreur) {
      stockageDisponible = false;
      return [];
    }
  }
  let panier = lirePanier();

  function enregistrer() {
    try { localStorage.setItem(clePanier, JSON.stringify(panier)); }
    catch (erreur) { stockageDisponible = false; }
  }

  function afficherPanier() {
    categories.forEach((bouton) => { bouton.textContent = panier.some((ligne) => ligne.nom === bouton.dataset.ajouter) ? "Ajouté au devis ✓" : "Ajouter au devis"; });
    document.querySelectorAll("[data-compteur]").forEach((compteur) => {
      compteur.textContent = String(panier.length);
      compteur.hidden = panier.length === 0;
      compteur.setAttribute("aria-label", panier.length + " famille(s) dans la demande de devis");
    });
    if (!zonePanier || !messagePanier) return;
    zonePanier.replaceChildren();
    messagePanier.textContent = panier.length
      ? panier.length + " famille" + (panier.length > 1 ? "s sélectionnées." : " sélectionnée.")
      : "Aucune famille sélectionnée. Vous pouvez aussi envoyer une demande générale.";
    if (!stockageDisponible) messagePanier.textContent += " Le stockage est indisponible : décrivez votre besoin directement dans le formulaire.";
    panier.forEach((ligne) => {
      const conteneur = document.createElement("div");
      conteneur.className = "panier-ligne";
      const titre = document.createElement("strong");
      titre.textContent = ligne.nom;
      const champ = document.createElement("div");
      const etiquette = document.createElement("label");
      const identifiant = "quantite-" + noms.indexOf(ligne.nom);
      etiquette.htmlFor = identifiant;
      etiquette.textContent = "Quantité souhaitée";
      const saisie = document.createElement("input");
      saisie.id = identifiant;
      saisie.type = "text";
      saisie.maxLength = 60;
      saisie.value = ligne.quantite;
      saisie.placeholder = "Ex. 500 pièces";
      saisie.addEventListener("input", () => { ligne.quantite = saisie.value; enregistrer(); });
      champ.append(etiquette, saisie);
      const supprimer = document.createElement("button");
      supprimer.type = "button";
      supprimer.textContent = "Retirer";
      supprimer.setAttribute("aria-label", "Retirer " + ligne.nom + " de la demande");
      supprimer.addEventListener("click", () => { panier = panier.filter((element) => element.nom !== ligne.nom); enregistrer(); afficherPanier(); messagePanier.focus(); });
      conteneur.append(titre, champ, supprimer);
      zonePanier.append(conteneur);
    });
  }

  categories.forEach((bouton) => bouton.addEventListener("click", () => {
    const nom = bouton.dataset.ajouter;
    if (!panier.some((ligne) => ligne.nom === nom)) panier.push({ nom, quantite: "" });
    enregistrer();
    afficherPanier();
    if (selectionStatut) selectionStatut.textContent = stockageDisponible ? nom + " : ajouté à votre demande. Vous pouvez ouvrir la page Devis." : "Le panier ne peut pas être conservé entre les pages. Décrivez votre besoin directement dans le formulaire de devis.";
  }));
  afficherPanier();

  window.tpackAfrica = window.tpackAfrica || {};
  window.tpackAfrica.obtenirPanier = () => panier;

}());
