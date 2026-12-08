"use strict";

(function () {
  const recherche = document.getElementById("recherche");
  const cartes = Array.from(document.querySelectorAll(".categorie[data-nom]"));
  const filtreFamille = document.getElementById("filtre-famille");
  const filtreUsage = document.getElementById("filtre-usage");
  const filtreMateriau = document.getElementById("filtre-materiau");
  const resultat = document.getElementById("resultats");
  const aucun = document.getElementById("aucun-resultat");
  const normaliser = (texte) => texte.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().trim();
  function filtrer() {
    const saisie = normaliser(recherche.value);
    let nombre = 0;
    cartes.forEach((carte) => { const visible = normaliser(carte.dataset.nom + " " + carte.textContent).includes(saisie) && (!filtreFamille || !filtreFamille.value || carte.dataset.nom === filtreFamille.value) && (!filtreUsage || !filtreUsage.value || (carte.dataset.usages || "").split(" ").includes(filtreUsage.value)) && (!filtreMateriau || !filtreMateriau.value || carte.dataset.materiau === filtreMateriau.value); carte.hidden = !visible; if (visible) nombre += 1; });
    resultat.textContent = nombre + " famille" + (nombre > 1 ? "s" : "") + " affichée" + (nombre > 1 ? "s" : "");
    aucun.hidden = nombre !== 0;
  }
  if (recherche && resultat && aucun) { recherche.addEventListener("input", filtrer); [filtreFamille, filtreUsage, filtreMateriau].filter(Boolean).forEach((filtre) => filtre.addEventListener("change", filtrer)); filtrer(); }


}());
