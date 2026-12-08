"use strict";

(function () {
  const produits = window.tpackAfrica && window.tpackAfrica.serviceProduits;
  const categories = window.tpackAfrica && window.tpackAfrica.serviceCategories;
  const devis = window.tpackAfrica && window.tpackAfrica.serviceDevis;
  const liste = document.getElementById("liste-demandes");
  if (!liste) return;
  const formatDate = new Intl.DateTimeFormat("fr-FR", { dateStyle: "medium" });

  async function charger() {
    const acces = await window.tpackAdmin.exigerAcces();
    const resultats = await Promise.all([
      produits.listerAdministration(),
      categories.listerAdministration(),
      devis.compter(),
      devis.compter("nouveau"),
      devis.compter("en_cours"),
      devis.compter("traite"),
      devis.lister({ limite: 5, ordre: "recent" })
    ]);
    document.getElementById("nombre-produits").textContent = String(resultats[0].length);
    document.getElementById("nombre-categories").textContent = String(resultats[1].length);
    document.getElementById("nombre-demandes").textContent = String(resultats[2]);
    document.getElementById("nombre-nouvelles-demandes").textContent = String(resultats[3]);
    document.getElementById("nombre-demandes-en-cours").textContent = String(resultats[4]);
    document.getElementById("nombre-demandes-traitees").textContent = String(resultats[5]);
    liste.replaceChildren();
    const recentes = resultats[6];
    document.getElementById("etat-demandes").textContent = recentes.length ? "" : "Aucune demande enregistrée pour le moment.";
    recentes.forEach(function (demande) {
      const ligne = document.createElement("li");
      const details = document.createElement("div");
      details.className = "demande-principale";
      const nom = document.createElement("strong");
      nom.textContent = demande.nom || "Demande sans nom";
      const description = document.createElement("span");
      const date = new Date(demande.cree_le);
      description.textContent = (demande.produit || "Demande générale") + (Number.isNaN(date.getTime()) ? "" : " · " + formatDate.format(date));
      const statut = document.createElement("span");
      statut.className = "demande-statut";
      statut.textContent = demande.statut === "nouveau" ? "Nouveau" : demande.statut === "en_cours" ? "En cours" : "Traité";
      details.append(nom, description);
      ligne.append(details, statut);
      liste.append(ligne);
    });
    window.tpackAdmin.afficherMessage("Tableau actualisé pour " + acces.user.email + ".");
  }

  charger().catch(function (erreur) { window.tpackAdmin.afficherMessage(erreur.message); });
}());
