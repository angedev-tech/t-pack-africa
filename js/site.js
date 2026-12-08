"use strict";

// Le panier reste dans le navigateur : aucune donnée n'est envoyée à un serveur par ce site.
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
    categories.forEach((bouton) => { bouton.textContent = panier.some((ligne) => ligne.nom === bouton.dataset.ajouter) ? "Ajouté au devis ✓" : "Ajouter au devis ↗"; });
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
      conteneur.className = "panier__ligne";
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

  const recherche = document.getElementById("recherche");
  const cartes = Array.from(document.querySelectorAll(".categorie[data-nom]"));
  const resultat = document.getElementById("resultats");
  const aucun = document.getElementById("aucun-resultat");
  const normaliser = (texte) => texte.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().trim();
  function filtrer() {
    const saisie = normaliser(recherche.value);
    let nombre = 0;
    cartes.forEach((carte) => { const visible = normaliser(carte.dataset.nom + " " + carte.textContent).includes(saisie); carte.hidden = !visible; if (visible) nombre += 1; });
    resultat.textContent = nombre + " famille" + (nombre > 1 ? "s" : "") + " affichée" + (nombre > 1 ? "s" : "");
    aucun.hidden = nombre !== 0;
  }
  if (recherche && resultat && aucun) { recherche.addEventListener("input", filtrer); filtrer(); }

  const menu = document.querySelector(".menu-bouton");
  const navigation = document.getElementById("navigation");
  function fermerMenu() { navigation.dataset.ouverte = "false"; menu.setAttribute("aria-expanded", "false"); }
  menu.hidden = false;
  fermerMenu();
  menu.addEventListener("click", () => { const ouvrir = menu.getAttribute("aria-expanded") !== "true"; navigation.dataset.ouverte = String(ouvrir); menu.setAttribute("aria-expanded", String(ouvrir)); });
  navigation.addEventListener("click", (evenement) => { if (evenement.target.closest("a")) fermerMenu(); });
  document.addEventListener("keydown", (evenement) => { if (evenement.key === "Escape" && menu.getAttribute("aria-expanded") === "true") { fermerMenu(); menu.focus(); } });
  document.documentElement.classList.add("js");

  function preparerMessage(canal, sujet, message) {
    if (canal === "whatsapp") {
      const url = new URL("https://wa.me/22892189393");
      url.searchParams.set("text", message);
      window.open(url.toString(), "_blank", "noopener,noreferrer");
    } else {
      window.location.href = "mailto:tpacktogo@gmail.com?subject=" + encodeURIComponent(sujet) + "&body=" + encodeURIComponent(message);
    }
  }

  const formulaireDevis = document.getElementById("formulaire-devis");
  if (formulaireDevis) formulaireDevis.addEventListener("submit", (evenement) => {
    evenement.preventDefault();
    const formulaire = evenement.currentTarget;
    if (!formulaire.reportValidity()) return;
    const champs = new FormData(formulaire);
    const lignes = ["Bonjour T-Pack Africa,", "Je souhaite obtenir un devis.", "", "Nom : " + champs.get("nom"), "Entreprise : " + (champs.get("entreprise") || "Non renseignée"), "Email : " + champs.get("email"), "Téléphone : " + champs.get("telephone")];
    if (panier.length) { lignes.push("", "Familles souhaitées :"); panier.forEach((ligne) => lignes.push("- " + ligne.nom + (ligne.quantite.trim() ? " : " + ligne.quantite.trim() : ""))); }
    if (String(champs.get("besoins") || "").trim()) lignes.push("", "Besoins : " + champs.get("besoins"));
    preparerMessage(evenement.submitter?.value || "whatsapp", "Demande de devis T-Pack Africa", lignes.join("\n"));
  });

  const formulaireContact = document.getElementById("formulaire-contact");
  if (formulaireContact) formulaireContact.addEventListener("submit", (evenement) => {
    evenement.preventDefault();
    const formulaire = evenement.currentTarget;
    if (!formulaire.reportValidity()) return;
    const champs = new FormData(formulaire);
    const message = ["Bonjour T-Pack Africa,", "", "Nom : " + champs.get("nom"), "Email : " + champs.get("email"), "Sujet : " + champs.get("sujet"), "", String(champs.get("message"))].join("\n");
    preparerMessage(evenement.submitter?.value || "email", "Contact T-Pack Africa : " + champs.get("sujet"), message);
  });

  document.getElementById("annee").textContent = String(new Date().getFullYear());
}());
