"use strict";

(function () {
  function preparerMessage(canal, sujet, message) {
    if (canal === "whatsapp") {
      const url = new URL("https://wa.me/22892189393");
      url.searchParams.set("text", message);
      window.open(url.toString(), "_blank", "noopener,noreferrer");
    } else {
      window.location.href = "mailto:tpacktogo@gmail.com?subject=" + encodeURIComponent(sujet) + "&body=" + encodeURIComponent(message);
    }
  }

  window.tpackAfrica = window.tpackAfrica || {};
  window.tpackAfrica.preparerMessage = preparerMessage;

}());
