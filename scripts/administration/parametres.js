"use strict";

(function () {
  const formulaire = document.getElementById("formulaire-contenu");
  const liste = document.getElementById("liste-contenu");
  const service = window.tpackAfrica && window.tpackAfrica.serviceContenu;
  if (!formulaire || !liste) return;

  function viderFormulaire() {
    formulaire.reset();
    formulaire.elements.id.value = "";
    document.getElementById("titre-formulaire-contenu").textContent = "Ajouter un bloc de contenu";
    document.getElementById("annuler-contenu").hidden = true;
  }

  async function charger() {
    await window.tpackAdmin.exigerAcces();
    const blocs = await service.listerAdministration();
    liste.replaceChildren();
    blocs.forEach(function (bloc) {
      const ligne = document.createElement("article");
      ligne.className = "ligne-tableau-administration";
      const infos = document.createElement("div");
      const titre = document.createElement("strong");
      titre.textContent = bloc.titre;
      const extrait = document.createElement("span");
      extrait.textContent = bloc.cle + (bloc.publie ? " · Publié" : " · Brouillon");
      infos.append(titre, extrait);
      const actions = document.createElement("div");
      actions.className = "actions-ligne-administration";
      const modifier = document.createElement("button");
      modifier.className = "lien-retour";
      modifier.type = "button";
      modifier.textContent = "Modifier";
      modifier.addEventListener("click", function () {
        formulaire.elements.id.value = bloc.id;
        formulaire.elements.cle.value = bloc.cle;
        formulaire.elements.titre.value = bloc.titre;
        formulaire.elements.contenu.value = bloc.contenu;
        formulaire.elements.publie.checked = bloc.publie;
        document.getElementById("titre-formulaire-contenu").textContent = "Modifier un bloc de contenu";
        document.getElementById("annuler-contenu").hidden = false;
        formulaire.elements.titre.focus();
      });
      const supprimer = document.createElement("button");
      supprimer.className = "bouton bouton-ligne";
      supprimer.type = "button";
      supprimer.textContent = "Supprimer";
      supprimer.addEventListener("click", async function () {
        if (!window.confirm("Supprimer le bloc « " + bloc.titre + " » ?")) return;
        supprimer.disabled = true;
        try {
          await service.supprimer(bloc.id);
          await charger();
          window.tpackAdmin.afficherMessage("Bloc de contenu supprimé.");
        } catch (erreur) {
          supprimer.disabled = false;
          window.tpackAdmin.afficherMessage(erreur.message);
        }
      });
      actions.append(modifier, supprimer);
      ligne.append(infos, actions);
      liste.append(ligne);
    });
    document.getElementById("etat-contenu").textContent = blocs.length ? "" : "Aucun bloc de contenu enregistré.";
  }

  document.getElementById("annuler-contenu").addEventListener("click", viderFormulaire);
  formulaire.addEventListener("submit", async function (evenement) {
    evenement.preventDefault();
    if (!formulaire.reportValidity()) return;
    const bouton = formulaire.querySelector('[type="submit"]');
    bouton.disabled = true;
    try {
      await service.enregistrer({ cle: formulaire.elements.cle.value, titre: formulaire.elements.titre.value, contenu: formulaire.elements.contenu.value, publie: formulaire.elements.publie.checked }, formulaire.elements.id.value || null);
      viderFormulaire();
      await charger();
      window.tpackAdmin.afficherMessage("Bloc de contenu enregistré.");
    } catch (erreur) {
      window.tpackAdmin.afficherMessage(erreur.message);
    } finally {
      bouton.disabled = false;
    }
  });
  charger().catch(function (erreur) { window.tpackAdmin.afficherMessage(erreur.message); });
}());
