"use strict";

const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const test = require("node:test");
const vm = require("node:vm");

const racine = path.join(__dirname, "..");
const idCategorie = "b6f0b44e-6f95-4b25-9ec7-3e4c3854a71a";

function chargerServiceCategories(appelerAdministrateur) {
  const window = {
    tpackAfrica: {
      supabase: { appeler: async function () { return []; } },
      authentification: { appelerAdministrateur: appelerAdministrateur }
    }
  };
  const code = fs.readFileSync(path.join(racine, "services", "service-categories.js"), "utf8");
  vm.runInNewContext(code, { window: window, URL: URL, URLSearchParams: URLSearchParams }, { filename: "service-categories.js" });
  return window.tpackAfrica.serviceCategories;
}

test("la création et l’activation ou désactivation de catégorie passent par l’administrateur", async function () {
  const appels = [];
  const service = chargerServiceCategories(async function (api, chemin, options) {
    appels.push({ api: api, chemin: chemin, options: options });
    return [{ id: idCategorie, actif: options.corps.actif }];
  });

  await service.enregistrer({ nom: "Emballage test", slug: "emballage-test", actif: true });
  await service.enregistrer({ nom: "Emballage test", slug: "emballage-test", actif: false }, idCategorie);

  assert.deepEqual(appels.map(function (appel) { return appel.options.methode; }), ["POST", "PATCH"]);
  assert.ok(appels.every(function (appel) { return appel.api === "rest"; }));
  assert.equal(appels[0].options.corps.actif, true);
  assert.equal(appels[1].options.corps.actif, false);
});

test("le téléversement d’image exige une session administrateur et respecte les formats autorisés", async function (contexte) {
  const appels = [];
  const jetons = [];
  class FichierImage extends Blob {
    constructor(type) { super(["contenu image"], { type: type }); }
  }
  const window = {
    configurationSupabase: { url: "https://tpack-test.supabase.co" },
    tpackAfrica: {
      authentification: { exigerAdministrateur: async function () { jetons.push("admin"); return { access_token: "session-admin-test" }; } },
      supabase: { appeler: async function (api, chemin, options) { appels.push({ api: api, chemin: chemin, options: options }); return null; } }
    }
  };
  const code = fs.readFileSync(path.join(racine, "services", "service-images.js"), "utf8");
  vm.runInNewContext(code, {
    window: window,
    File: FichierImage,
    Blob: Blob,
    Date: Date,
    crypto: { randomUUID: function () { return "b6f0b44e-6f95-4b25-9ec7-3e4c3854a71a"; } }
  }, { filename: "service-images.js" });

  const resultat = await window.tpackAfrica.serviceImages.televerser(new FichierImage("image/png"));
  assert.equal(jetons.length, 1);
  assert.equal(appels[0].api, "storage");
  assert.equal(appels[0].options.jeton, "session-admin-test");
  assert.match(appels[0].chemin, /^object\/images-produits\//);
  assert.equal(appels[0].options.entetes["Content-Type"], "image/png");
  assert.match(resultat.url, /\/storage\/v1\/object\/public\/images-produits\//);

  await contexte.test("un format refusé n’utilise pas l’accès administrateur", async function () {
    const nombreSessions = jetons.length;
    await assert.rejects(window.tpackAfrica.serviceImages.televerser(new FichierImage("image/gif")), /formats acceptés/i);
    assert.equal(jetons.length, nombreSessions);
  });
});

test("les politiques SQL limitent les écritures catalogue et stockage aux administrateurs actifs", function () {
  const sql = fs.readFileSync(path.join(racine, "base-de-donnees", "politiques-securite.sql"), "utf8");
  assert.match(sql, /create policy categories_admin_completes on public\.categories[\s\S]*?for all to authenticated[\s\S]*?est_administrateur_actif/is);
  assert.match(sql, /create policy produits_admin_complets on public\.produits[\s\S]*?for all to authenticated[\s\S]*?est_administrateur_actif/is);
  assert.match(sql, /create policy produits_publies_publics on public\.produits[\s\S]*?publie\s*=\s*true[\s\S]*?c\.actif\s*=\s*true/is);
  assert.match(sql, /create policy images_produits_ajout_admin on storage\.objects[\s\S]*?for insert to authenticated[\s\S]*?est_administrateur_actif/is);
  assert.doesNotMatch(sql, /grant insert[^;]*public\.(categories|produits)[^;]*to anon/is);
});
