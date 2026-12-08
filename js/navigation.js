"use strict";

(function () {
  const menu = document.querySelector(".menu-bouton");
  const navigation = document.getElementById("navigation");
  function fermerMenu() { navigation.dataset.ouverte = "false"; menu.setAttribute("aria-expanded", "false"); }
  menu.hidden = false;
  fermerMenu();
  menu.addEventListener("click", () => { const ouvrir = menu.getAttribute("aria-expanded") !== "true"; navigation.dataset.ouverte = String(ouvrir); menu.setAttribute("aria-expanded", String(ouvrir)); });
  navigation.addEventListener("click", (evenement) => { if (evenement.target.closest("a")) fermerMenu(); });
  document.addEventListener("keydown", (evenement) => { if (evenement.key === "Escape" && menu.getAttribute("aria-expanded") === "true") { fermerMenu(); menu.focus(); } });
  document.documentElement.classList.add("script-actif");

  const annee = document.getElementById("annee");
  if (annee) annee.textContent = String(new Date().getFullYear());

}());
