"use strict";

(function () {
  const section = document.getElementById("contenus-publies");
  const grille = document.getElementById("grille-contenus-publies");
  const service = window.tpackAfrica && window.tpackAfrica.serviceContenu;
  const configuration = window.tpackAfrica && window.tpackAfrica.supabase;
  if (!section || !grille || !service || !configuration || !configuration.estConfigure()) return;

  async function charger() {
    try {
      const blocs = await service.listerPublic();
      if (!blocs.length) return;
      blocs.forEach(function (bloc) {
        const article = document.createElement("article");
        article.className = "carte-contenu-site";
        const titre = document.createElement("h3");
        titre.textContent = bloc.titre;
        const texte = document.createElement("p");
        texte.textContent = bloc.contenu;
        article.append(titre, texte);
        grille.append(article);
      });
      section.hidden = false;
    } catch (_) {
      // Le contenu éditorial reste facultatif si Supabase est indisponible.
    }
  }

  charger();
}());
