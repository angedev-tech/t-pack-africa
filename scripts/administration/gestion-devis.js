"use strict";

(function () {
  const liste = document.getElementById("liste-devis");
  const service = window.tpackAfrica && window.tpackAfrica.serviceDevis;
  const nomsStatuts = { nouveau: "Nouveau", en_cours: "En cours", traite: "Traité" };
  const formatDate = new Intl.DateTimeFormat("fr-FR", { dateStyle: "medium", timeStyle: "short" });
  if (!liste) return;

  async function charger() {
    await window.tpackAdmin.exigerAcces();
    const demandes = await service.lister();
    liste.replaceChildren();
    demandes.forEach(function (demande) {
      const carte = document.createElement("article");
      carte.className = "demande-administration";
      const titre = document.createElement("h2");
      titre.textContent = demande.nom + (demande.entreprise ? " · " + demande.entreprise : "");
      const contact = document.createElement("p");
      const email = document.createElement("a");
      email.href = "mailto:" + encodeURIComponent(demande.email);
      email.textContent = demande.email;
      contact.append(email);
      if (demande.telephone) {
        const telephone = document.createElement("a");
        telephone.href = "tel:" + demande.telephone.replace(/[^+\d]/g, "");
        telephone.textContent = " · " + demande.telephone;
        contact.append(telephone);
      }
      const besoin = document.createElement("p");
      besoin.textContent = [demande.produit, demande.quantite && "Quantité : " + demande.quantite, demande.dimensions, demande.delai && "Délai : " + demande.delai, demande.lieu && "Livraison : " + demande.lieu, demande.message].filter(Boolean).join(" · ") || "Demande générale";
      const date = document.createElement("p");
      const dateObjet = new Date(demande.cree_le);
      date.textContent = Number.isNaN(dateObjet.getTime()) ? "Date inconnue" : formatDate.format(dateObjet);
      const statut = document.createElement("div");
      statut.className = "champ-administration champ-statut-devis";
      const etiquette = document.createElement("label");
      etiquette.textContent = "Statut";
      const select = document.createElement("select");
      select.setAttribute("aria-label", "Statut de la demande de " + demande.nom);
      Object.entries(nomsStatuts).forEach(function ([valeur, libelle]) {
        const option = document.createElement("option");
        option.value = valeur;
        option.textContent = libelle;
        select.append(option);
      });
      select.value = demande.statut;
      select.addEventListener("change", async function () {
        select.disabled = true;
        try {
          await service.modifierStatut(demande.id, select.value);
          window.tpackAdmin.afficherMessage("Statut de la demande mis à jour.");
        } catch (erreur) {
          select.value = demande.statut;
          window.tpackAdmin.afficherMessage(erreur.message);
        } finally {
          select.disabled = false;
        }
      });
      statut.append(etiquette, select);
      carte.append(titre, contact, besoin, date, statut);
      liste.append(carte);
    });
    document.getElementById("etat-devis").textContent = demandes.length ? "Affichage des " + demandes.length + " demandes les plus récentes (maximum 200)." : "Aucune demande enregistrée.";
  }

  charger().catch(function (erreur) { window.tpackAdmin.afficherMessage(erreur.message); });
}());
