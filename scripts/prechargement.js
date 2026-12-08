"use strict";

(function () {
  const racine = document.documentElement;
  racine.classList.add("chargement-actif");

  let ferme = false;
  const fermerPrechargement = function () {
    if (ferme) return;
    ferme = true;
    racine.classList.add("chargement-termine");
    const mouvementReduit = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    window.setTimeout(function () {
      racine.classList.remove("chargement-actif");
      const prechargement = document.querySelector("[data-prechargement]");
      if (prechargement) prechargement.remove();
    }, mouvementReduit ? 0 : 380);
  };

  document.addEventListener("DOMContentLoaded", function () {
    const mouvementReduit = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    window.setTimeout(fermerPrechargement, mouvementReduit ? 0 : 320);
  }, { once: true });

  window.setTimeout(fermerPrechargement, 4500);
}());
