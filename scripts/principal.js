"use strict";

(function () {
  document.documentElement.classList.add("script-actif");
  const annee = document.getElementById("annee");
  if (annee) annee.textContent = String(new Date().getFullYear());
}());
