"use strict";

(function () {
  const clePanier = "tpack-statique-panier-v1";
  const boutonsAjout = Array.from(document.querySelectorAll("[data-ajouter]"));
  function nomValide(nom) {
    return typeof nom === "string" && nom.trim().length >= 1 && nom.trim().length <= 120 && !/[\u0000-\u001f\u007f]/.test(nom);
  }
  const zonePanier = document.getElementById("panier");
  const messagePanier = document.getElementById("panier-message");
  const selectionStatut = document.getElementById("selection-statut");
  let stockageDisponible = true;

  function lirePanier() {
    try {
      const donnees = JSON.parse(localStorage.getItem(clePanier) || "[]");
      if (!Array.isArray(donnees)) return [];
      return donnees.filter(function (ligne, indice) {
        return ligne && nomValide(ligne.nom) && typeof ligne.quantite === "string" && ligne.quantite.length <= 60 && donnees.findIndex(function (autre) { return autre && autre.nom === ligne.nom; }) === indice;
      }).slice(0, 8);
    } catch (_) {
      stockageDisponible = false;
      return [];
    }
  }

  let panier = lirePanier();

  function enregistrer() {
    try { localStorage.setItem(clePanier, JSON.stringify(panier)); }
    catch (_) { stockageDisponible = false; }
  }

  function afficherPanier() {
    boutonsAjout.forEach(function (bouton) {
      bouton.textContent = panier.some(function (ligne) { return ligne.nom === bouton.dataset.ajouter; }) ? "Ajouté au devis ✓" : "Ajouter au devis";
    });
    document.querySelectorAll("[data-compteur]").forEach(function (compteur) {
      compteur.textContent = String(panier.length);
      compteur.hidden = panier.length === 0;
      compteur.setAttribute("aria-label", panier.length + " famille(s) dans la demande de devis");
    });
    if (!zonePanier || !messagePanier) return;
    zonePanier.replaceChildren();
    messagePanier.textContent = panier.length
      ? panier.length + (panier.length > 1 ? " familles sélectionnées." : " famille sélectionnée.")
      : "Aucune famille sélectionnée. Vous pouvez aussi envoyer une demande générale.";
    if (!stockageDisponible) messagePanier.textContent += " Le stockage est indisponible : décrivez votre besoin directement dans le formulaire.";

    panier.forEach(function (ligne) {
      const conteneur = document.createElement("div");
      conteneur.className = "panier-ligne";
      const titre = document.createElement("strong");
      titre.textContent = ligne.nom;
      const champ = document.createElement("div");
      const etiquette = document.createElement("label");
      const identifiant = "quantite-" + Array.from(nomsAutorises).indexOf(ligne.nom);
      etiquette.htmlFor = identifiant;
      etiquette.textContent = "Quantité souhaitée";
      const saisie = document.createElement("input");
      saisie.id = identifiant;
      saisie.type = "text";
      saisie.maxLength = 60;
      saisie.value = ligne.quantite;
      saisie.placeholder = "Ex. 500 pièces";
      saisie.addEventListener("input", function () { ligne.quantite = saisie.value; enregistrer(); });
      champ.append(etiquette, saisie);
      const supprimer = document.createElement("button");
      supprimer.type = "button";
      supprimer.textContent = "Retirer";
      supprimer.setAttribute("aria-label", "Retirer " + ligne.nom + " de la demande");
      supprimer.addEventListener("click", function () {
        panier = panier.filter(function (element) { return element.nom !== ligne.nom; });
        enregistrer();
        afficherPanier();
        messagePanier.focus();
      });
      conteneur.append(titre, champ, supprimer);
      zonePanier.append(conteneur);
    });
  }

  function ajouterAuPanier(nom) {
    if (!nomValide(nom)) return false;
    if (!panier.some(function (ligne) { return ligne.nom === nom; })) {
      if (panier.length >= 8) return false;
      panier.push({ nom: nom, quantite: "" });
    }
    enregistrer();
    afficherPanier();
    if (selectionStatut) selectionStatut.textContent = stockageDisponible
      ? nom + " : ajouté à votre demande. Vous pouvez ouvrir la page de devis."
      : "Le panier ne peut pas être conservé entre les pages. Décrivez votre besoin directement dans le formulaire de devis.";
    return true;
  }

  boutonsAjout.forEach(function (bouton) {
    bouton.addEventListener("click", function () { ajouterAuPanier(bouton.dataset.ajouter); });
  });

  afficherPanier();
  window.tpackAfrica = window.tpackAfrica || {};
  window.tpackAfrica.obtenirPanier = function () { return panier; };
  window.tpackAfrica.viderPanier = function () { panier = []; enregistrer(); afficherPanier(); };
  window.tpackAfrica.ajouterAuPanier = ajouterAuPanier;
}());
