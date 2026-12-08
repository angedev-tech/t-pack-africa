"use strict";

(function () {
  const racine = document.documentElement;
  const dureePrechargement = 5000;
  const mouvementReduit = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const dureeTransition = mouvementReduit ? 0 : 350;
  racine.classList.add("chargement-actif");

  let ferme = false;
  const fermerPrechargement = function () {
    if (ferme) return;
    ferme = true;
    racine.classList.add("chargement-termine");
    window.setTimeout(function () {
      racine.classList.remove("chargement-actif");
      const prechargement = document.querySelector("[data-prechargement]");
      if (prechargement) prechargement.remove();
    }, dureeTransition);
  };

  window.setTimeout(fermerPrechargement, dureePrechargement - dureeTransition);
}());
