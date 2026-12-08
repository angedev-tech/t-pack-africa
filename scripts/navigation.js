"use strict";

(function () {
  const bouton = document.querySelector(".menu-bouton");
  const navigation = document.getElementById("navigation");
  if (!bouton || !navigation) return;

  function fermerMenu() {
    navigation.dataset.ouverte = "false";
    bouton.setAttribute("aria-expanded", "false");
  }

  bouton.hidden = false;
  fermerMenu();
  bouton.addEventListener("click", function () {
    const ouvrir = bouton.getAttribute("aria-expanded") !== "true";
    navigation.dataset.ouverte = String(ouvrir);
    bouton.setAttribute("aria-expanded", String(ouvrir));
  });
  navigation.addEventListener("click", function (evenement) {
    if (evenement.target.closest("a")) fermerMenu();
  });
  document.addEventListener("keydown", function (evenement) {
    if (evenement.key === "Escape" && bouton.getAttribute("aria-expanded") === "true") {
      fermerMenu();
      bouton.focus();
    }
  });
}());
