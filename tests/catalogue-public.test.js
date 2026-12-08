"use strict";

const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const test = require("node:test");
const vm = require("node:vm");

const code = fs.readFileSync(path.join(__dirname, "..", "scripts", "produits.js"), "utf8");

async function chargerCatalogue(categories, produits) {
  const cartesStatiques = [{ retiree: false, remove: function () { this.retiree = true; } }];
  const optionsFamille = { conservees: true, replaceChildren: function () { this.conservees = false; } };
  const etatCategories = { textContent: "" };
  const etatProduits = { textContent: "Chargement" };
  const grilleProduits = {
    enfants: [],
    replaceChildren: function () { this.enfants = []; },
    append: function (element) { this.enfants.push(element); }
  };
  const grilleCategories = { querySelectorAll: function () { return cartesStatiques; } };
  const elements = {
    "etat-produits-publics": etatProduits,
    "etat-categories-publices": etatCategories,
    "grille-produits-publics": grilleProduits,
    categories: grilleCategories,
    "filtre-famille": optionsFamille
  };
  const window = {
    tpackAfrica: {
      supabase: { estConfigure: function () { return true; } },
      serviceCategories: { listerPublic: categories },
      serviceProduits: { listerPublic: produits },
      filtrerCatalogue: function () {}
    }
  };
  vm.runInNewContext(code, {
    window: window,
    document: { getElementById: function (id) { return elements[id] || null; } },
    URL: URL,
    URLSearchParams: URLSearchParams,
    location: { href: "https://tpack.test/produits.html", search: "" }
  }, { filename: "produits.js" });
  await new Promise(function (resolve) { setImmediate(resolve); });
  return { cartesStatiques: cartesStatiques, optionsFamille: optionsFamille, etatCategories: etatCategories, etatProduits: etatProduits };
}

test("une liste Supabase vide conserve les familles statiques et l’explique", async function () {
  const page = await chargerCatalogue(async function () { return []; }, async function () { return []; });

  assert.equal(page.cartesStatiques[0].retiree, false);
  assert.equal(page.optionsFamille.conservees, true);
  assert.match(page.etatCategories.textContent, /aucune catégorie active/i);
  assert.match(page.etatProduits.textContent, /aucun produit détaillé n’est publié/i);
});

test("une panne de connexion est distincte d’une liste vide", async function () {
  const page = await chargerCatalogue(async function () { throw new Error("détail interne"); }, async function () { throw new Error("détail réseau"); });

  assert.equal(page.cartesStatiques[0].retiree, false);
  assert.match(page.etatCategories.textContent, /impossible de vérifier/i);
  assert.match(page.etatProduits.textContent, /impossible de charger/i);
  assert.doesNotMatch(page.etatProduits.textContent, /détail réseau/);
});
