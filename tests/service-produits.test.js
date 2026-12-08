"use strict";

const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const test = require("node:test");
const vm = require("node:vm");

const code = fs.readFileSync(path.join(__dirname, "..", "services", "service-produits.js"), "utf8");
const idProduit = "b6f0b44e-6f95-4b25-9ec7-3e4c3854a71a";

function chargerService(appeler, appelerAdministrateur) {
  const window = {
    tpackAfrica: {
      supabase: { appeler: appeler },
      authentification: { appelerAdministrateur: appelerAdministrateur }
    }
  };
  vm.runInNewContext(code, { window: window, URL: URL, URLSearchParams: URLSearchParams }, { filename: "service-produits.js" });
  return window.tpackAfrica.serviceProduits;
}

test("le catalogue conserve les réponses vides et ne retourne que les produits publiés", async function () {
  const appels = [];
  const service = chargerService(async function (api, chemin) {
    appels.push({ api: api, chemin: chemin });
    return [
      { id: "publie", nom: "Produit publié", publie: true },
      { id: "masque", nom: "Produit masqué", publie: false }
    ];
  });

  const lignes = await service.listerPublic();
  const adresse = new URL("https://local.test/" + appels[0].chemin);

  assert.equal(appels[0].api, "rest");
  assert.equal(adresse.searchParams.get("publie"), "eq.true");
  assert.match(adresse.searchParams.get("select"), /publie/);
  assert.doesNotMatch(adresse.searchParams.get("select"), /image_chemin/);
  assert.deepEqual(JSON.parse(JSON.stringify(lignes)), [{ id: "publie", nom: "Produit publié", publie: true }]);
});

test("une base sans produit publié reste une liste vide", async function () {
  const service = chargerService(async function () { return []; });
  assert.deepEqual(await service.listerPublic(), []);
});

test("les erreurs Supabase et les réponses mal formées sont signalées", async function (contexte) {
  await contexte.test("erreur réseau", async function () {
    const service = chargerService(async function () { throw new Error("service indisponible"); });
    await assert.rejects(service.listerPublic(), /service indisponible/);
  });
  await contexte.test("réponse qui n’est pas une liste", async function () {
    const service = chargerService(async function () { return null; });
    await assert.rejects(service.listerPublic(), /réponse du catalogue est invalide/i);
  });
  await contexte.test("client absent", async function () {
    const service = chargerService(null);
    await assert.rejects(service.listerPublic(), /catalogue en ligne est momentanément indisponible/i);
  });
});

test("une fiche publique ne retourne jamais un produit masqué", async function () {
  let chemin;
  const service = chargerService(async function (api, valeur) {
    chemin = valeur;
    return [{ id: idProduit, nom: "Produit masqué", publie: false }];
  });

  assert.equal(await service.obtenirPublic(idProduit), null);
  assert.equal(new URL("https://local.test/" + chemin).searchParams.get("publie"), "eq.true");
  await assert.rejects(service.obtenirPublic("123"), /Identifiant de produit invalide/);
});

test("la création et la modification passent par l’opération administrateur", async function () {
  const appels = [];
  const service = chargerService(null, async function (api, chemin, options) {
    appels.push({ api: api, chemin: chemin, options: options });
    return [{ id: idProduit, publie: options.corps.publie, categorie_id: options.corps.categorie_id }];
  });
  const donnees = { nom: "Produit validé", categorie_id: idProduit, publie: true };

  await service.enregistrer(donnees);
  await service.enregistrer({ ...donnees, publie: false }, idProduit);

  assert.deepEqual(appels.map(function (appel) { return appel.options.methode; }), ["POST", "PATCH"]);
  assert.ok(appels.every(function (appel) { return appel.api === "rest"; }));
  assert.equal(appels[0].options.corps.categorie_id, idProduit);
  assert.equal(appels[0].options.corps.publie, true);
  assert.equal(appels[1].options.corps.publie, false);
});
