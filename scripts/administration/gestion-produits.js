"use strict";

(function () {
  const conteneurListe = document.getElementById("liste-produits");
  const formulaire = document.getElementById("formulaire-produit");
  const serviceProduits = window.tpackAfrica && window.tpackAfrica.serviceProduits;
  const serviceCategories = window.tpackAfrica && window.tpackAfrica.serviceCategories;
  const serviceImages = window.tpackAfrica && window.tpackAfrica.serviceImages;
  const formatDate = new Intl.DateTimeFormat("fr-FR", { dateStyle: "medium" });

  function ajouterLigneProduit(produit) {
    const ligne = document.createElement("article");
    ligne.className = "ligne-tableau-administration";
    const texte = document.createElement("div");
    const nom = document.createElement("strong");
    nom.textContent = produit.nom;
    const detail = document.createElement("span");
    detail.textContent = [produit.reference, produit.categorie && produit.categorie.nom, produit.publie ? "Publié" : "Masqué"].filter(Boolean).join(" · ");
    texte.append(nom, detail);
    const actions = document.createElement("div");
    actions.className = "actions-ligne-administration";
    const modifier = document.createElement("a");
    modifier.className = "lien-retour";
    modifier.href = "ajouter-produit.html?id=" + encodeURIComponent(produit.id);
    modifier.textContent = "Modifier";
    const supprimer = document.createElement("button");
    supprimer.className = "bouton bouton-ligne";
    supprimer.type = "button";
    supprimer.textContent = "Supprimer";
    supprimer.addEventListener("click", async function () {
      if (!window.confirm("Supprimer le produit « " + produit.nom + " » ?")) return;
      supprimer.disabled = true;
      try {
        await serviceProduits.supprimer(produit.id);
        let avertissement = "";
        if (produit.image_chemin && serviceImages) {
          try { await serviceImages.supprimer(produit.image_chemin); }
          catch (_) { avertissement = " L’ancienne image reste dans le stockage et pourra être retirée plus tard."; }
        }
        ligne.remove();
        document.getElementById("etat-produits").textContent = conteneurListe.childElementCount ? "" : "Aucun produit enregistré.";
        window.tpackAdmin.afficherMessage("Produit supprimé." + avertissement);
      } catch (erreur) {
        supprimer.disabled = false;
        window.tpackAdmin.afficherMessage(erreur.message);
      }
    });
    actions.append(modifier, supprimer);
    ligne.append(texte, actions);
    conteneurListe.append(ligne);
  }

  async function chargerListe() {
    await window.tpackAdmin.exigerAcces();
    const lignes = await serviceProduits.listerAdministration();
    conteneurListe.replaceChildren();
    lignes.forEach(ajouterLigneProduit);
    document.getElementById("etat-produits").textContent = lignes.length ? "" : "Aucun produit enregistré.";
  }

  async function chargerFormulaire() {
    await window.tpackAdmin.exigerAcces();
    const select = document.getElementById("categorie-produit");
    const categories = await serviceCategories.listerAdministration();
    categories.forEach(function (categorie) {
      const option = document.createElement("option");
      option.value = categorie.id;
      option.textContent = categorie.nom;
      select.append(option);
    });
    const id = new URLSearchParams(location.search).get("id");
    if (!id) return;
    const tous = await serviceProduits.listerAdministration();
    const produit = tous.find(function (ligne) { return ligne.id === id; });
    if (!produit) throw new Error("Produit introuvable.");
    document.getElementById("titre-page-produit").textContent = "Modifier un produit";
    formulaire.elements.nom.value = produit.nom || "";
    formulaire.elements.reference.value = produit.reference || "";
    formulaire.elements.categorie_id.value = produit.categorie_id || "";
    formulaire.elements.description.value = produit.description || "";
    formulaire.elements.image_url.value = produit.image_url || "";
    formulaire.elements.image_url_initiale.value = produit.image_url || "";
    formulaire.elements.image_chemin.value = produit.image_chemin || "";
    formulaire.elements.publie.checked = produit.publie === true;
    const apercu = document.getElementById("apercu-image-produit");
    if (produit.image_url) { apercu.src = produit.image_url; apercu.hidden = false; }
  }

  if (conteneurListe) {
    chargerListe().catch(function (erreur) { window.tpackAdmin.afficherMessage(erreur.message); });
    return;
  }
  if (!formulaire) return;
  const fichier = document.getElementById("image-produit");
  const apercu = document.getElementById("apercu-image-produit");
  fichier.addEventListener("change", function () {
    if (!fichier.files[0]) return;
    apercu.src = URL.createObjectURL(fichier.files[0]);
    apercu.hidden = false;
  });
  chargerFormulaire().catch(function (erreur) { window.tpackAdmin.afficherMessage(erreur.message); });
  formulaire.addEventListener("submit", async function (evenement) {
    evenement.preventDefault();
    if (!formulaire.reportValidity()) return;
    const bouton = formulaire.querySelector('[type="submit"]');
    bouton.disabled = true;
    try {
      let imageUrl = formulaire.elements.image_url.value.trim();
      let imageChemin = formulaire.elements.image_chemin.value.trim();
      const ancienChemin = imageChemin;
      if (fichier.files[0]) {
        const televersement = await serviceImages.televerser(fichier.files[0]);
        imageUrl = televersement.url;
        imageChemin = televersement.chemin;
      } else if (imageUrl !== formulaire.elements.image_url_initiale.value.trim()) {
        imageChemin = "";
      }
      const id = new URLSearchParams(location.search).get("id");
      await serviceProduits.enregistrer({
        nom: formulaire.elements.nom.value,
        reference: formulaire.elements.reference.value,
        categorie_id: formulaire.elements.categorie_id.value,
        description: formulaire.elements.description.value,
        image_url: imageUrl,
        image_chemin: imageChemin,
        publie: formulaire.elements.publie.checked
      }, id);
      if (ancienChemin && ancienChemin !== imageChemin) {
        try { await serviceImages.supprimer(ancienChemin); }
        catch (_) { window.tpackAdmin.afficherMessage("Produit enregistré. L’ancienne image reste dans le stockage et pourra être retirée plus tard."); }
      }
      window.location.assign("produits.html");
    } catch (erreur) {
      window.tpackAdmin.afficherMessage(erreur.message);
      bouton.disabled = false;
    }
  });
}());
