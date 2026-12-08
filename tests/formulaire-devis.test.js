"use strict";

const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const test = require("node:test");
const vm = require("node:vm");

const code = fs.readFileSync(path.join(__dirname, "..", "scripts", "demande-devis.js"), "utf8");

function creerFormulaire(service, valeurPiege) {
  const gestionnaires = {};
  const valeurs = {
    nom: "Afi Mensah",
    entreprise: "",
    email: "afi@example.com",
    telephone: "",
    secteur: "",
    produit: "Boîte",
    quantite: "50",
    dimensions: "",
    delai: "",
    lieu: "Lomé",
    besoins: "",
    consentement: "on"
  };
  const formulaire = {
    elements: { produit: { value: "" } },
    ajouteReinitialisation: false,
    ajouteBusy: false,
    ajouteGestionnaire: function (nom, gestionnaire) { gestionnaires[nom] = gestionnaire; },
    addEventListener: function (nom, gestionnaire) { gestionnaires[nom] = gestionnaire; },
    reportValidity: function () { return true; },
    querySelectorAll: function () { return boutons; },
    setAttribute: function (nom, valeur) { if (nom === "aria-busy" && valeur === "true") this.ajouteBusy = true; },
    removeAttribute: function (nom) { if (nom === "aria-busy") this.ajouteBusy = false; },
    reset: function () { this.ajouteReinitialisation = true; }
  };
  const statut = { textContent: "" };
  const champPiege = { value: valeurPiege || "" };
  const boutons = [
    { value: "whatsapp", textContent: "Préparer sur WhatsApp", disabled: false },
    { value: "email", textContent: "Préparer un e-mail", disabled: false },
    { value: "enregistrer", textContent: "Enregistrer la demande", disabled: false, hidden: true }
  ];
  const window = {
    tpackAfrica: {
      serviceDevis: service,
      supabase: { estConfigure: function () { return true; } },
      obtenirPanier: function () { return []; },
      viderPanier: function () {},
      preparerMessage: function () {}
    }
  };
  class FormDataSimulee {
    get(nom) { return valeurs[nom] || null; }
  }
  const contexte = {
    window: window,
    document: { getElementById: function (id) { return id === "formulaire-devis" ? formulaire : id === "devis-statut" ? statut : id === "devis-site" ? champPiege : boutons[2]; } },
    location: { search: "" },
    URLSearchParams: URLSearchParams,
    FormData: FormDataSimulee,
    setTimeout: setTimeout,
    clearTimeout: clearTimeout
  };
  vm.runInNewContext(code, contexte, { filename: "demande-devis.js" });
  return { formulaire: formulaire, statut: statut, boutons: boutons, soumettre: gestionnaires.submit };
}

test("un double clic n’envoie qu’une demande et réinitialise après confirmation", async function () {
  let confirmer;
  let appels = 0;
  const service = { creer: function () { appels += 1; return new Promise(function (resolve) { confirmer = resolve; }); } };
  const page = creerFormulaire(service);
  const evenement = { preventDefault: function () {}, submitter: page.boutons[2] };
  const envoiInitial = page.soumettre(evenement);

  assert.equal(page.formulaire.ajouteBusy, true);
  assert.ok(page.boutons.every(function (bouton) { return bouton.disabled; }));
  await page.soumettre(evenement);
  assert.equal(appels, 1);
  assert.equal(page.formulaire.ajouteReinitialisation, false);

  confirmer(true);
  await envoiInitial;
  assert.equal(page.formulaire.ajouteReinitialisation, true);
  assert.equal(page.formulaire.ajouteBusy, false);
  assert.ok(page.statut.textContent.includes("bien été enregistrée"));
  assert.ok(page.boutons.every(function (bouton) { return !bouton.disabled; }));
});

test("une erreur Supabase conserve le formulaire et affiche un message compréhensible", async function () {
  const page = creerFormulaire({ creer: async function () { throw new Error("réponse technique privée"); } });
  await page.soumettre({ preventDefault: function () {}, submitter: page.boutons[2] });

  assert.equal(page.formulaire.ajouteReinitialisation, false);
  assert.ok(page.statut.textContent.includes("n’a pas pu être enregistrée"));
  assert.equal(page.statut.textContent.includes("réponse technique privée"), false);
  assert.ok(page.boutons.every(function (bouton) { return !bouton.disabled; }));
});

test("un champ piège rempli est rejeté avant tout appel réseau", async function () {
  let appels = 0;
  const page = creerFormulaire({ creer: async function () { appels += 1; } }, "https://robot.test");
  await page.soumettre({ preventDefault: function () {}, submitter: page.boutons[2] });

  assert.equal(appels, 0);
  assert.equal(page.formulaire.ajouteReinitialisation, false);
  assert.ok(page.statut.textContent.includes("n’a pas pu être vérifiée"));
});
