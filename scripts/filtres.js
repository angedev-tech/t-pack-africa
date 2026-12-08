"use strict";

(function () {
  const recherche = document.getElementById("recherche");
  const filtreFamille = document.getElementById("filtre-famille");
  const filtreUsage = document.getElementById("filtre-usage");
  const filtreMateriau = document.getElementById("filtre-materiau");
  const resultat = document.getElementById("resultats");
  const aucun = document.getElementById("aucun-resultat");
  if (!recherche || !resultat || !aucun || !window.tpackAfrica || !window.tpackAfrica.normaliserCatalogue) return;

  function filtrer() {
    const normaliser = window.tpackAfrica.normaliserCatalogue;
    const saisie = normaliser(recherche.value);
    const cartes = Array.from(document.querySelectorAll(".categorie[data-nom]"));
    let nombre = 0;
    cartes.forEach(function (carte) {
      const correspondRecherche = normaliser(carte.dataset.nom + " " + carte.textContent).includes(saisie);
      const correspondFamille = !filtreFamille || !filtreFamille.value || carte.dataset.nom === filtreFamille.value;
      const correspondUsage = !filtreUsage || !filtreUsage.value || (carte.dataset.usages || "").split(" ").includes(filtreUsage.value);
      const correspondMateriau = !filtreMateriau || !filtreMateriau.value || carte.dataset.materiau === filtreMateriau.value;
      const visible = correspondRecherche && correspondFamille && correspondUsage && correspondMateriau;
      carte.hidden = !visible;
      if (visible) nombre += 1;
    });
    resultat.textContent = nombre + " famille" + (nombre > 1 ? "s" : "") + " affichée" + (nombre > 1 ? "s" : "");
    aucun.hidden = nombre !== 0;
  }

  window.tpackAfrica.filtrerCatalogue = filtrer;
  [filtreFamille, filtreUsage, filtreMateriau].filter(Boolean).forEach(function (filtre) { filtre.addEventListener("change", filtrer); });
  filtrer();
}());
