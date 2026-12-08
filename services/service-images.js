"use strict";

(function () {
  const nomSeau = "images-produits";
  const tailleMaximale = 8 * 1024 * 1024;
  const typesAutorises = new Set(["image/jpeg", "image/png", "image/webp"]);
  const auth = function () { return window.tpackAfrica && window.tpackAfrica.authentification; };
  const client = function () { return window.tpackAfrica && window.tpackAfrica.supabase; };

  async function televerser(fichier) {
    if (!(fichier instanceof File)) throw new Error("Choisissez une image à téléverser.");
    if (!typesAutorises.has(fichier.type)) throw new Error("Formats acceptés : JPEG, PNG ou WebP.");
    if (fichier.size > tailleMaximale) throw new Error("L’image ne doit pas dépasser 8 Mo.");
    const extension = fichier.type === "image/jpeg" ? "jpg" : fichier.type.split("/")[1];
    const chemin = new Date().toISOString().slice(0, 10) + "/" + crypto.randomUUID() + "." + extension;
    const session = await auth().exigerAdministrateur();
    await client().appeler("storage", "object/" + nomSeau + "/" + chemin.split("/").map(encodeURIComponent).join("/"), {
      methode: "POST",
      jeton: session.access_token,
      corps: fichier,
      entetes: { "Content-Type": fichier.type, "x-upsert": "false" }
    });
    const configuration = window.configurationSupabase || {};
    return {
      chemin: chemin,
      url: configuration.url.replace(/\/$/, "") + "/storage/v1/object/public/" + nomSeau + "/" + chemin.split("/").map(encodeURIComponent).join("/")
    };
  }

  async function supprimer(chemin) {
    if (typeof chemin !== "string" || !/^[0-9]{4}-[0-9]{2}-[0-9]{2}\/[0-9a-f-]+\.(jpg|png|webp)$/.test(chemin)) throw new Error("Chemin d’image invalide.");
    const session = await auth().exigerAdministrateur();
    return client().appeler("storage", "object/" + nomSeau + "/" + chemin.split("/").map(encodeURIComponent).join("/"), { methode: "DELETE", jeton: session.access_token });
  }

  window.tpackAfrica = window.tpackAfrica || {};
  window.tpackAfrica.serviceImages = Object.freeze({ televerser, supprimer });
}());
