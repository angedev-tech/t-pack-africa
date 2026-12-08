"use strict";

(function () {
  const liste = document.getElementById("liste-devis");
  const formulaireFiltres = document.getElementById("filtres-devis");
  const recherche = document.getElementById("recherche-devis");
  const filtreStatut = document.getElementById("filtre-statut-devis");
  const ordre = document.getElementById("ordre-devis");
  const etat = document.getElementById("etat-devis");
  const boutonPrecedent = document.getElementById("devis-precedent");
  const boutonSuivant = document.getElementById("devis-suivant");
  const page = document.getElementById("devis-page");
  const service = window.tpackAfrica && window.tpackAfrica.serviceDevis;
  const libellesStatut = { nouveau: "Nouveau", en_cours: "En cours", traite: "Traité" };
  const formatDate = new Intl.DateTimeFormat("fr-FR", { dateStyle: "medium", timeStyle: "short" });
  const taillePage = 50;
  let debut = 0;
  let total = 0;
  let minuteurRecherche;
  let numeroChargement = 0;
  if (!liste || !formulaireFiltres || !service) return;

  function optionsFiltres() {
    return {
      statut: filtreStatut.value,
      recherche: recherche.value,
      ordre: ordre.value,
      limite: taillePage,
      debut: debut
    };
  }

  function creerChampDetail(conteneur, nom, valeur) {
    if (!valeur) return;
    const element = document.createElement("p");
    const etiquette = document.createElement("strong");
    etiquette.textContent = nom + " : ";
    const contenu = document.createElement("span");
    contenu.textContent = valeur;
    element.append(etiquette, contenu);
    conteneur.append(element);
  }

  function libelleDate(valeur) {
    const date = new Date(valeur);
    return Number.isNaN(date.getTime()) ? "Date inconnue" : formatDate.format(date);
  }

  function creerCarte(demande) {
    const carte = document.createElement("article");
    carte.className = "demande-administration";
    const titre = document.createElement("h2");
    titre.textContent = demande.nom || "Demande sans nom";
    const date = document.createElement("p");
    date.className = "date-demande";
    date.textContent = libelleDate(demande.cree_le);
    const badge = document.createElement("span");
    const statutInitial = libellesStatut[demande.statut] ? demande.statut : "nouveau";
    badge.className = "statut-devis statut-devis--" + (statutInitial === "en_cours" ? "en-cours" : statutInitial);
    badge.textContent = libellesStatut[statutInitial];

    const contact = document.createElement("p");
    const email = document.createElement("a");
    email.href = "mailto:" + encodeURIComponent(demande.email || "");
    email.textContent = demande.email || "Adresse e-mail absente";
    contact.append(email);
    if (demande.telephone) {
      const telephone = document.createElement("a");
      telephone.href = "tel:" + demande.telephone.replace(/[^+\d]/g, "");
      telephone.textContent = " · " + demande.telephone;
      contact.append(telephone);
    }

    const details = document.createElement("div");
    details.className = "details-demande";
    creerChampDetail(details, "Entreprise", demande.entreprise);
    creerChampDetail(details, "Secteur", demande.secteur);
    creerChampDetail(details, "Produit", demande.produit);
    creerChampDetail(details, "Quantité", demande.quantite);
    creerChampDetail(details, "Dimensions", demande.dimensions);
    creerChampDetail(details, "Délai", demande.delai);
    creerChampDetail(details, "Lieu de livraison", demande.lieu);
    creerChampDetail(details, "Message", demande.message);

    const zoneStatut = document.createElement("div");
    zoneStatut.className = "champ-administration champ-statut-devis";
    const etiquette = document.createElement("label");
    const select = document.createElement("select");
    const idSelect = "statut-devis-" + demande.id;
    etiquette.htmlFor = idSelect;
    etiquette.textContent = "Modifier le statut";
    select.id = idSelect;
    Object.entries(libellesStatut).forEach(function ([valeur, libelle]) {
      const option = document.createElement("option");
      option.value = valeur;
      option.textContent = libelle;
      select.append(option);
    });
    select.value = statutInitial;
    select.addEventListener("change", async function () {
      const ancienStatut = demande.statut;
      const nouveauStatut = select.value;
      select.disabled = true;
      try {
        await service.modifierStatut(demande.id, nouveauStatut);
        demande.statut = nouveauStatut;
        badge.className = "statut-devis statut-devis--" + (nouveauStatut === "en_cours" ? "en-cours" : nouveauStatut);
        badge.textContent = libellesStatut[nouveauStatut];
        window.tpackAdmin.afficherMessage("Statut de la demande mis à jour.");
      } catch (erreur) {
        select.value = ancienStatut;
        window.tpackAdmin.afficherMessage(erreur.message);
      } finally {
        select.disabled = false;
      }
    });
    zoneStatut.append(etiquette, select);
    carte.append(titre, date, badge, contact, details, zoneStatut);
    return carte;
  }

  function actualiserPagination() {
    const pageCourante = Math.floor(debut / taillePage) + 1;
    const nombrePages = Math.max(1, Math.ceil(total / taillePage));
    page.textContent = "Page " + pageCourante + " sur " + nombrePages + " · " + total + " demande" + (total === 1 ? "" : "s");
    boutonPrecedent.disabled = debut === 0;
    boutonSuivant.disabled = debut + taillePage >= total;
  }

  async function charger() {
    const numero = ++numeroChargement;
    liste.setAttribute("aria-busy", "true");
    etat.textContent = "Chargement des demandes…";
    boutonPrecedent.disabled = true;
    boutonSuivant.disabled = true;
    try {
      await window.tpackAdmin.exigerAcces();
      const filtres = optionsFiltres();
      const resultat = await Promise.all([service.lister(filtres), service.compter(filtres)]);
      if (numero !== numeroChargement) return;
      const demandes = resultat[0];
      total = resultat[1];
      liste.replaceChildren();
      demandes.forEach(function (demande) { liste.append(creerCarte(demande)); });
      const premiere = total ? debut + 1 : 0;
      const derniere = Math.min(debut + demandes.length, total);
      etat.textContent = total
        ? "Affichage des demandes " + premiere + " à " + derniere + "."
        : "Aucune demande ne correspond à ces filtres.";
      actualiserPagination();
    } catch (erreur) {
      if (numero === numeroChargement) {
        liste.replaceChildren();
        total = 0;
        page.textContent = "Demandes indisponibles";
        etat.textContent = "Les demandes n’ont pas pu être chargées. Vérifiez la connexion et les droits administrateur.";
        window.tpackAdmin.afficherMessage(erreur.message);
      }
    } finally {
      if (numero === numeroChargement) liste.setAttribute("aria-busy", "false");
    }
  }

  formulaireFiltres.addEventListener("submit", function (evenement) {
    evenement.preventDefault();
    debut = 0;
    charger();
  });
  filtreStatut.addEventListener("change", function () { debut = 0; charger(); });
  ordre.addEventListener("change", function () { debut = 0; charger(); });
  recherche.addEventListener("input", function () {
    window.clearTimeout(minuteurRecherche);
    minuteurRecherche = window.setTimeout(function () { debut = 0; charger(); }, 300);
  });
  boutonPrecedent.addEventListener("click", function () {
    debut = Math.max(0, debut - taillePage);
    charger();
  });
  boutonSuivant.addEventListener("click", function () {
    if (debut + taillePage < total) {
      debut += taillePage;
      charger();
    }
  });

  charger();
}());
