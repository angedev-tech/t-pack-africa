"use strict";

(function () {
  function normaliser(texte) {
    return String(texte || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().trim();
  }

  window.tpackAfrica = window.tpackAfrica || {};
  window.tpackAfrica.normaliserCatalogue = normaliser;

  const recherche = document.getElementById("recherche");
  if (recherche) recherche.addEventListener("input", function () {
    if (typeof window.tpackAfrica.filtrerCatalogue === "function") window.tpackAfrica.filtrerCatalogue();
  });
}());
