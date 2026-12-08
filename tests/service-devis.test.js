"use strict";

const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const test = require("node:test");
const vm = require("node:vm");

const racine = path.join(__dirname, "..");

function chargerServiceDevis(appeler, appelerAdministrateur) {
  const window = {
    tpackAfrica: {
      supabase: { appeler: appeler },
      authentification: { appelerAdministrateur: appelerAdministrateur }
    }
  };
  const contexte = { window: window, URLSearchParams: URLSearchParams };
  const code = fs.readFileSync(path.join(racine, "services", "service-devis.js"), "utf8");
  vm.runInNewContext(code, contexte, { filename: "service-devis.js" });
  return window.tpackAfrica.serviceDevis;
}

test("une demande valide utilise les colonnes SQL et ne demande aucun droit de lecture public", async function () {
  const appels = [];
  const service = chargerServiceDevis(async function (api, chemin, options) {
    appels.push({ api: api, chemin: chemin, options: options });
    return null;
  });
  const resultat = await service.creer({
    nom: "Afi Mensah",
    entreprise: "Togo Emballage",
    email: "afi@example.com",
    telephone: "",
    secteur: "Commerce",
    produit: "Boîtes alimentaires",
    quantite: "500",
    dimensions: "20 x 15 cm",
    delai: "Mai",
    lieu: "Lomé",
    message: "Boîtes personnalisées",
    consentement_donne: true
  });

  assert.equal(resultat, true);
  assert.equal(appels.length, 1);
  assert.equal(appels[0].api, "rest");
  assert.equal(appels[0].chemin, "demandes_devis");
  assert.equal(appels[0].options.methode, "POST");
  assert.equal(appels[0].options.entetes.Prefer, "return=minimal");
  assert.deepEqual(JSON.parse(JSON.stringify(appels[0].options.corps)), {
    nom: "Afi Mensah",
    entreprise: "Togo Emballage",
    email: "afi@example.com",
    telephone: null,
    secteur: "Commerce",
    produit: "Boîtes alimentaires",
    quantite: "500",
    dimensions: "20 x 15 cm",
    delai: "Mai",
    lieu: "Lomé",
    message: "Boîtes personnalisées",
    consentement_donne: true
  });
});

test("le nom, l’adresse e-mail et le consentement sont validés avant l’appel réseau", async function (contexte) {
  let nombreAppels = 0;
  const service = chargerServiceDevis(async function () { nombreAppels += 1; return null; });
  const base = { nom: "Afi Mensah", email: "afi@example.com", consentement_donne: true };

  await contexte.test("nom vide", async function () {
    await assert.rejects(service.creer({ ...base, nom: " " }), /nom/i);
  });
  await contexte.test("adresse e-mail invalide", async function () {
    await assert.rejects(service.creer({ ...base, email: "afi@" }), /e-mail/i);
  });
  await contexte.test("consentement absent", async function () {
    await assert.rejects(service.creer({ ...base, consentement_donne: false }), /consentement/i);
  });

  assert.equal(nombreAppels, 0);
});

test("la recherche admin est assainie et la liste est paginée côté Supabase", async function () {
  let appel;
  const service = chargerServiceDevis(null, async function (api, chemin, options) {
    appel = { api: api, chemin: chemin, options: options };
    return [];
  });

  await service.lister({ statut: "en_cours", recherche: "Koffi@tpack.tg (test)*", ordre: "ancien", limite: 25, debut: 50 });
  const adresse = new URL("https://local.test/" + appel.chemin);

  assert.equal(appel.api, "rest");
  assert.equal(adresse.searchParams.get("statut"), "eq.en_cours");
  assert.equal(adresse.searchParams.get("order"), "cree_le.asc");
  assert.match(adresse.searchParams.get("or"), /Koffi@tpack\.tg test/);
  assert.equal(appel.options.entetes.Range, "50-74");
});

test("les statistiques interrogent le nombre exact du statut demandé", async function () {
  let appel;
  const service = chargerServiceDevis(null, async function (api, chemin, options) {
    appel = { api: api, chemin: chemin, options: options };
    return { headers: { get: function () { return "0-0/7"; } } };
  });

  assert.equal(await service.compter("traite"), 7);
  assert.equal(appel.options.methode, "HEAD");
  assert.equal(appel.options.entetes.Prefer, "count=exact");
  assert.equal(new URL("https://local.test/" + appel.chemin).searchParams.get("statut"), "eq.traite");
});

test("la consultation et la modification de statut passent par le service authentifié", async function () {
  const appels = [];
  const id = "b6f0b44e-6f95-4b25-9ec7-3e4c3854a71a";
  const service = chargerServiceDevis(null, async function (api, chemin, options) {
    appels.push({ api: api, chemin: chemin, options: options });
    return [{ id: id, statut: "en_cours" }];
  });

  await service.lister({ limite: 10 });
  const resultat = await service.modifierStatut(id, "en_cours");

  assert.equal(appels.length, 2);
  assert.ok(appels.every(function (appel) { return appel.api === "rest"; }));
  assert.match(appels[0].chemin, /^demandes_devis\?/);
  assert.equal(appels[1].options.methode, "PATCH");
  assert.equal(new URL("https://local.test/" + appels[1].chemin).searchParams.get("id"), "eq." + id);
  assert.equal(appels[1].options.corps.statut, "en_cours");
  assert.equal(resultat.statut, "en_cours");
  await assert.rejects(service.modifierStatut(id, "inconnu"), /Statut/);
  await assert.rejects(service.modifierStatut("123", "traite"), /Identifiant/);
  assert.equal(appels.length, 2);
});

test("une indisponibilité Supabase est propagée au formulaire", async function () {
  const service = chargerServiceDevis(async function () { throw new Error("service indisponible"); });
  await assert.rejects(service.creer({ nom: "Afi", email: "afi@example.com", consentement_donne: true }), /service indisponible/);
});

test("le client accepte une insertion 201 sans corps avec return=minimal", async function () {
  const window = {
    configurationSupabase: {
      url: "https://tpack-test.supabase.co",
      clePublique: "sb_publishable_test-key"
    }
  };
  const reponse = {
    ok: true,
    status: 201,
    headers: { get: function () { return "application/json"; } },
    text: async function () { return ""; }
  };
  const contexte = {
    window: window,
    URL: URL,
    URLSearchParams: URLSearchParams,
    Blob: Blob,
    location: { protocol: "https:", hostname: "site.test" },
    fetch: async function () { return reponse; }
  };
  const code = fs.readFileSync(path.join(racine, "services", "client-supabase.js"), "utf8");
  vm.runInNewContext(code, contexte, { filename: "client-supabase.js" });

  const resultat = await window.tpackAfrica.supabase.appeler("rest", "demandes_devis", {
    methode: "POST",
    corps: { nom: "Afi" },
    entetes: { Prefer: "return=minimal" }
  });

  assert.equal(resultat, null);
});

test("les politiques SQL ne donnent pas de lecture publique des demandes", function () {
  const sql = fs.readFileSync(path.join(racine, "base-de-donnees", "politiques-securite.sql"), "utf8");
  assert.match(sql, /create policy demandes_devis_insertion_publique on public\.demandes_devis\s+for insert to anon/is);
  assert.match(sql, /consentement_donne\s*=\s*true/i);
  assert.match(sql, /create policy demandes_devis_lecture_admin on public\.demandes_devis\s+for select to authenticated/is);
  assert.match(sql, /create policy demandes_devis_statut_admin on public\.demandes_devis\s+for update to authenticated/is);
  assert.doesNotMatch(sql, /grant select on public\.demandes_devis to anon/i);
});
