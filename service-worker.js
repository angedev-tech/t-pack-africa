"use strict";

const NOM_CACHE = "tpack-africa-public-v1";
const FICHIERS_DEPART = [
  "./",
  "./index.html",
  "./manifest.json",
  "./styles/base.css",
  "./styles/prechargement.css",
  "./styles/installation-pwa.css",
  "./scripts/prechargement.js",
  "./scripts/installation-pwa.js",
  "./images/logo.jpg",
  "./images/icone-application-192.png",
  "./images/icone-application-512.png"
];

self.addEventListener("install", function (evenement) {
  evenement.waitUntil(caches.open(NOM_CACHE).then(function (cache) {
    return cache.addAll(FICHIERS_DEPART);
  }).then(function () {
    return self.skipWaiting();
  }));
});

self.addEventListener("activate", function (evenement) {
  evenement.waitUntil(caches.keys().then(function (noms) {
    return Promise.all(noms.filter(function (nom) {
      return nom.startsWith("tpack-africa-") && nom !== NOM_CACHE;
    }).map(function (nom) {
      return caches.delete(nom);
    }));
  }).then(function () {
    return self.clients.claim();
  }));
});

function estCheminPrive(url) {
  return /(?:^|\/)administration(?:\/|$)/.test(url.pathname) ||
    /(?:^|\/)administration\.html$/.test(url.pathname) ||
    /\/(?:rest|auth|storage|functions)\/v1(?:\/|$)/.test(url.pathname);
}

self.addEventListener("fetch", function (evenement) {
  const requete = evenement.request;
  const url = new URL(requete.url);
  if (requete.method !== "GET" || url.origin !== self.location.origin || estCheminPrive(url)) return;

  if (requete.mode === "navigate") {
    evenement.respondWith(fetch(requete).then(async function (reponse) {
      if (reponse.ok && !url.search) {
        const chemin = new URL(url.pathname, self.location.origin);
        try {
          const cache = await caches.open(NOM_CACHE);
          await cache.put(chemin.href, reponse.clone());
        } catch (erreur) {
          // La navigation reste disponible même si le cache ne peut pas être écrit.
        }
      }
      return reponse;
    }).catch(async function () {
      const cache = await caches.open(NOM_CACHE);
      const chemin = new URL(url.pathname, self.location.origin);
      return await cache.match(chemin.href) || await cache.match(new URL("index.html", self.registration.scope).href);
    }));
    return;
  }

  evenement.respondWith(caches.open(NOM_CACHE).then(async function (cache) {
    const enCache = await cache.match(requete);
    const miseAJour = fetch(requete).then(function (reponse) {
      if (reponse.ok && reponse.type === "basic") cache.put(requete, reponse.clone());
      return reponse;
    }).catch(function () {
      return null;
    });
    return enCache || await miseAJour || Response.error();
  }));
});
