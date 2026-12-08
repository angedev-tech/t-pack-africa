"use strict";

(function () {
  const cleInvitation = "tpack-africa-installation-v1";
  const estInstallee = function () {
    return window.matchMedia("(display-mode: standalone)").matches || navigator.standalone === true;
  };
  const estAppleMobile = function () {
    return /iphone|ipad|ipod/i.test(navigator.userAgent) ||
      (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
  };

  if (estInstallee()) return;

  let invitation;
  let message;
  let bouton;
  let invitationAffichee = false;
  let installationDifferee = null;

  const lireInvitationDejaVue = function () {
    try {
      return window.localStorage.getItem(cleInvitation) === "vue";
    } catch (erreur) {
      return false;
    }
  };

  const memoriserInvitation = function () {
    try {
      window.localStorage.setItem(cleInvitation, "vue");
    } catch (erreur) {
      // L'invitation reste utilisable si le stockage local est indisponible.
    }
  };

  const fermerInvitation = function () {
    if (!invitation) return;
    invitation.classList.remove("invitation-installation-visible");
    window.setTimeout(function () {
      if (invitation) invitation.remove();
    }, 250);
  };

  const afficherInstructions = function () {
    message.textContent = estAppleMobile()
      ? "Dans le menu Partager de Safari, choisissez « Ajouter à l’écran d’accueil »."
      : "Dans le menu de votre navigateur, choisissez « Installer l’application » ou « Ajouter à l’écran d’accueil ».";
    message.classList.add("instructions-installation");
    bouton.textContent = "Compris";
    bouton.setAttribute("data-fermer-instructions", "true");
  };

  const creerInvitation = function () {
    invitation = document.createElement("aside");
    invitation.className = "invitation-installation";
    invitation.setAttribute("aria-label", "Installation de T-Pack Africa");

    const entete = document.createElement("div");
    entete.className = "invitation-installation-entete";

    const icone = document.createElement("img");
    icone.className = "invitation-installation-icone";
    icone.src = "images/icone-application-192.png";
    icone.alt = "";
    icone.width = 48;
    icone.height = 48;

    const textes = document.createElement("div");
    const titre = document.createElement("strong");
    titre.className = "invitation-installation-titre";
    titre.textContent = "Retrouvez T-Pack Africa facilement";
    message = document.createElement("p");
    message.className = "invitation-installation-texte";
    message.textContent = "Ajoutez le site à votre écran d’accueil pour y accéder rapidement.";
    textes.append(titre, message);

    const fermer = document.createElement("button");
    fermer.className = "fermer-installation";
    fermer.type = "button";
    fermer.setAttribute("aria-label", "Fermer l’invitation d’installation");
    fermer.textContent = "×";
    fermer.addEventListener("click", function () {
      memoriserInvitation();
      fermerInvitation();
    });

    entete.append(icone, textes, fermer);
    bouton = document.createElement("button");
    bouton.className = "bouton-installation";
    bouton.type = "button";
    bouton.textContent = "Installer l’application";
    bouton.addEventListener("click", async function () {
      if (bouton.hasAttribute("data-fermer-instructions")) {
        fermerInvitation();
        return;
      }

      if (!installationDifferee) {
        afficherInstructions();
        return;
      }

      bouton.disabled = true;
      try {
        await installationDifferee.prompt();
        const choix = await installationDifferee.userChoice;
        if (choix && choix.outcome === "accepted") fermerInvitation();
      } catch (erreur) {
        afficherInstructions();
      } finally {
        installationDifferee = null;
        bouton.disabled = false;
      }
    });

    invitation.append(entete, bouton);
    document.body.append(invitation);
    window.requestAnimationFrame(function () {
      invitation.classList.add("invitation-installation-visible");
    });
    invitationAffichee = true;
    memoriserInvitation();
  };

  window.addEventListener("beforeinstallprompt", function (evenement) {
    evenement.preventDefault();
    installationDifferee = evenement;
    if (bouton && !bouton.hasAttribute("data-fermer-instructions")) {
      bouton.textContent = "Installer l’application";
    }
  });

  window.addEventListener("appinstalled", function () {
    memoriserInvitation();
    fermerInvitation();
  });

  if ("serviceWorker" in navigator && (location.protocol === "https:" || location.hostname === "localhost")) {
    window.addEventListener("load", function () {
      navigator.serviceWorker.register("service-worker.js", { scope: "./" }).catch(function (erreur) {
        console.warn("Le mode hors connexion n’a pas pu être activé.", erreur);
      });
    }, { once: true });
  }

  if (!lireInvitationDejaVue()) {
    document.addEventListener("DOMContentLoaded", function () {
      window.setTimeout(function () {
        if (!lireInvitationDejaVue() && !estInstallee() && !invitationAffichee) creerInvitation();
      }, 1200);
    }, { once: true });
  }
}());
