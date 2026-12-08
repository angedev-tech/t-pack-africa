"use strict";

(function () {
  const formulaire = document.getElementById("formulaire-categorie");
  const liste = document.getElementById("liste-categories");
  const service = window.tpackAfrica && window.tpackAfrica.serviceCategories;
  if (!formulaire || !liste) return;

  function viderFormulaire() {
    formulaire.reset();
    formulaire.elements.id.value = "";
    formulaire.elements.actif.checked = true;
    document.getElementById("titre-formulaire-categorie").textContent = "Ajouter une catégorie";
    document.getElementById("annuler-categorie").hidden = true;
  }

  async function charger() {
    await window.tpackAdmin.exigerAcces();
    const categories = await service.listerAdministration();
    liste.replaceChildren();
    categories.forEach(function (categorie) {
      const ligne = document.createElement("article");
      ligne.className = "ligne-tableau-administration";
      const infos = document.createElement("div");
      const nom = document.createElement("strong");
      nom.textContent = categorie.nom;
      const detail = document.createElement("span");
      detail.textContent = categorie.slug + (categorie.actif ? " · Visible" : " · Masquée");
      infos.append(nom, detail);
      const actions = document.createElement("div");
      actions.className = "actions-ligne-administration";
      const modifier = document.createElement("button");
      modifier.className = "lien-retour";
      modifier.type = "button";
      modifier.textContent = "Modifier";
      modifier.addEventListener("click", function () {
        formulaire.elements.id.value = categorie.id;
        formulaire.elements.nom.value = categorie.nom;
        formulaire.elements.slug.value = categorie.slug || "";
        formulaire.elements.description.value = categorie.description || "";
        formulaire.elements.actif.checked = categorie.actif;
        document.getElementById("titre-formulaire-categorie").textContent = "Modifier une catégorie";
        document.getElementById("annuler-categorie").hidden = false;
        formulaire.elements.nom.focus();
      });
      const supprimer = document.createElement("button");
      supprimer.className = "bouton bouton-ligne";
      supprimer.type = "button";
      supprimer.textContent = "Supprimer";
      supprimer.addEventListener("click", async function () {
        if (!window.confirm("Supprimer la catégorie « " + categorie.nom + " » ?")) return;
        supprimer.disabled = true;
        try {
          await service.supprimer(categorie.id);
          await charger();
          window.tpackAdmin.afficherMessage("Catégorie supprimée.");
        } catch (erreur) {
          supprimer.disabled = false;
          window.tpackAdmin.afficherMessage(erreur.message);
        }
      });
      actions.append(modifier, supprimer);
      ligne.append(infos, actions);
      liste.append(ligne);
    });
    document.getElementById("etat-categories").textContent = categories.length ? "" : "Aucune catégorie enregistrée.";
  }

  formulaire.elements.nom.addEventListener("input", function () {
    const slug = formulaire.elements.slug;
    if (slug.dataset.modifie === "true") return;
    slug.value = formulaire.elements.nom.value.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
  });
  formulaire.elements.slug.addEventListener("input", function () { formulaire.elements.slug.dataset.modifie = "true"; });
  document.getElementById("annuler-categorie").addEventListener("click", viderFormulaire);
  formulaire.addEventListener("submit", async function (evenement) {
    evenement.preventDefault();
    if (!formulaire.reportValidity()) return;
    const bouton = formulaire.querySelector('[type="submit"]');
    bouton.disabled = true;
    try {
      const id = formulaire.elements.id.value || null;
      await service.enregistrer({ nom: formulaire.elements.nom.value, slug: formulaire.elements.slug.value, description: formulaire.elements.description.value, actif: formulaire.elements.actif.checked }, id);
      viderFormulaire();
      await charger();
      window.tpackAdmin.afficherMessage("Catégorie enregistrée.");
    } catch (erreur) {
      window.tpackAdmin.afficherMessage(erreur.message);
    } finally {
      bouton.disabled = false;
    }
  });
  charger().catch(function (erreur) { window.tpackAdmin.afficherMessage(erreur.message); });
}());
