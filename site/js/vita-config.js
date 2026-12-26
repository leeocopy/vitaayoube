/* =====================================================================
   Centre Dentaire VITA — Configuration centralisée (WhatsApp, GA4, RDV)
   ===================================================================== */

// 👉 Collez ici le numéro WhatsApp officiel du cabinet (format 2126XXXXXXXX, sans + ni espaces)
// Tant que cette variable reste vide (""), les boutons RDV ouvrent la modale de contact sécurisée
// (Téléphone 05 24 43 49 53, Email, Instagram) et n'ouvrent JAMAIS un faux numéro WhatsApp.
const VITA_WHATSAPP_NUMBER = "";

// 👉 Collez ici votre identifiant Google Analytics 4 (ex: "G-XXXXXXXXXX")
// Le bandeau cookies (Loi 09-08 / RGPD) et le chargement de GA4 s'activent automatiquement dès qu'un ID est renseigné.
const VITA_GA_MEASUREMENT_ID = "";

window.VITA_CONFIG = {
  whatsappNumber: VITA_WHATSAPP_NUMBER,
  gaMeasurementId: VITA_GA_MEASUREMENT_ID,
  phoneDisplay: "05 24 43 49 53",
  phoneHref: "tel:+212524434953",
  email: "contact@centredentairevita.com",
  instagramUrl: "https://www.instagram.com/dr.ayoub_el_harradi/",
  instagramHandle: "@dr.ayoub_el_harradi",
  mapsUrl: "https://www.google.com/maps/search/?api=1&query=Centre+Dentaire+VITA+Dr+Ayoub+El+Harradi",
  defaultMessage: "Bonjour Centre Dentaire VITA, je souhaite prendre rendez-vous."
};

(function () {
  var cfg = window.VITA_CONFIG;

  function cleanWaNumber() {
    return String(cfg.whatsappNumber || "").replace(/[^\d]/g, "");
  }

  function buildWaUrl(message) {
    var num = cleanWaNumber();
    if (!num) return null;
    var msg = message || cfg.defaultMessage;
    return "https://wa.me/" + num + "?text=" + encodeURIComponent(msg);
  }

  /* ----- 1. Modale RDV propre (fallback quand VITA_WHATSAPP_NUMBER est vide) ----- */
  var rdvModal = null;
  function ensureRdvModal() {
    if (rdvModal) return rdvModal;
    var el = document.createElement("div");
    el.className = "vita-modal-backdrop";
    el.id = "vita-rdv-modal";
    el.setAttribute("role", "dialog");
    el.setAttribute("aria-modal", "true");
    el.setAttribute("aria-labelledby", "vita-rdv-modal-title");
    el.hidden = true;
    el.innerHTML =
      '<div class="vita-modal-card">' +
      '  <button type="button" class="vita-modal-close" data-vita-modal-close aria-label="Fermer">✕</button>' +
      '  <h3 id="vita-rdv-modal-title" class="vita-modal-title">Prendre rendez-vous</h3>' +
      '  <p class="vita-modal-sub">Contactez directement le cabinet du <strong>Dr. Ayoub El Harradi</strong> (Lun – Sam : 09h00 – 19h00, Guéliz, Marrakech).</p>' +
      '  <p class="vita-modal-context" data-rdv-context hidden></p>' +
      '  <div class="vita-modal-actions">' +
      '    <a class="vita-modal-btn vita-modal-btn--primary" href="' + cfg.phoneHref + '">Appeler le cabinet · ' + cfg.phoneDisplay + '</a>' +
      '    <a class="vita-modal-btn vita-modal-btn--outline" data-rdv-email href="mailto:' + cfg.email + '">Écrire par email · ' + cfg.email + '</a>' +
      '    <a class="vita-modal-btn vita-modal-btn--outline" href="' + cfg.instagramUrl + '" target="_blank" rel="noopener noreferrer">Contacter sur Instagram · ' + cfg.instagramHandle + '</a>' +
      '  </div>' +
      '</div>';
    document.body.appendChild(el);
    el.addEventListener("click", function (e) {
      if (e.target === el || e.target.closest("[data-vita-modal-close]")) closeModal(el);
    });
    rdvModal = el;
    return el;
  }

  function openRdvModal(message) {
    var el = ensureRdvModal();
    var ctx = el.querySelector("[data-rdv-context]");
    var emailBtn = el.querySelector("[data-rdv-email]");
    var msg = message || cfg.defaultMessage;
    if (ctx) {
      if (message && message !== cfg.defaultMessage) {
        ctx.textContent = "Motif sélectionné : " + message;
        ctx.hidden = false;
      } else {
        ctx.hidden = true;
      }
    }
    if (emailBtn) {
      emailBtn.setAttribute(
        "href",
        "mailto:" + cfg.email + "?subject=" + encodeURIComponent("Demande de rendez-vous — Centre Dentaire VITA") + "&body=" + encodeURIComponent(msg)
      );
    }
    openModal(el);
  }

  /* ----- 2. Modale Mentions légales & Confidentialité (Loi 09-08 CNDP Maroc) ----- */
  var legalModal = null;
  var LEGAL_CONTENT = {
    mentions: {
      title: "Mentions légales",
      html:
        "<p><strong>Éditeur du site :</strong> Centre Dentaire VITA — Dr. Ayoub El Harradi, Chirurgien-Dentiste.</p>" +
        "<p><strong>Adresse du cabinet :</strong> 1er étage, bureau n°03, Résidence Aya, Boulevard Abdelkrim Al Khattabi, Guéliz, 40000 Marrakech, Maroc.</p>" +
        "<p><strong>Téléphone :</strong> <a href='tel:+212524434953'>05 24 43 49 53</a> · <strong>Email :</strong> <a href='mailto:contact@centredentairevita.com'>contact@centredentairevita.com</a></p>" +
        "<p><strong>Site officiel :</strong> https://centredentairevita.com/</p>" +
        "<p><strong>Propriété intellectuelle :</strong> L’ensemble des contenus (textes, photographies du cabinet, vidéos, logo Centre Dentaire VITA) est protégé par le droit d’auteur. Toute reproduction sans autorisation préalable est interdite.</p>" +
        "<p><strong>Information médicale :</strong> Les informations publiées sur ce site ont un caractère purement informatif et ne remplacent en aucun cas une consultation ou un diagnostic médical au cabinet.</p>"
    },
    privacy: {
      title: "Politique de confidentialité (Loi 09-08 — CNDP Maroc)",
      html:
        "<p>Le <strong>Centre Dentaire VITA — Dr. Ayoub El Harradi</strong> s’engage à protéger la vie privée et les données personnelles de ses patients conformément à la <strong>Loi marocaine n° 09-08</strong> relative à la protection des personnes physiques à l’égard du traitement des données à caractère personnel (CNDP).</p>" +
        "<p><strong>Finalité des échanges :</strong> Les données que vous nous transmettez volontairement (par téléphone, email, WhatsApp ou Instagram) sont utilisées exclusivement pour la prise de rendez-vous, l’information patient et le suivi de vos soins dentaires.</p>" +
        "<p><strong>Confidentialité & conservation :</strong> Vos données ne sont jamais vendues ni cédées à des tiers commerciaux. Elles sont conservées uniquement pour la durée nécessaire à la gestion de la relation patient et au respect des obligations légales et déontologiques médicales.</p>" +
        "<p><strong>Vos droits (Loi 09-08) :</strong> Vous disposez d’un droit d’accès, de rectification et d’opposition au traitement de vos données en écrivant à <a href='mailto:contact@centredentairevita.com'>contact@centredentairevita.com</a> ou en appelant le <a href='tel:+212524434953'>05 24 43 49 53</a>.</p>" +
        "<p><strong>Cookies & mesure d’audience :</strong> Ce site n’active aucun cookie publicitaire ni analytique sans votre consentement préalable.</p>"
    }
  };

  function ensureLegalModal() {
    if (legalModal) return legalModal;
    var el = document.createElement("div");
    el.className = "vita-modal-backdrop";
    el.id = "vita-legal-modal";
    el.setAttribute("role", "dialog");
    el.setAttribute("aria-modal", "true");
    el.setAttribute("aria-labelledby", "vita-legal-modal-title");
    el.hidden = true;
    el.innerHTML =
      '<div class="vita-modal-card vita-modal-card--wide">' +
      '  <button type="button" class="vita-modal-close" data-vita-modal-close aria-label="Fermer">✕</button>' +
      '  <h3 id="vita-legal-modal-title" class="vita-modal-title" data-legal-title></h3>' +
      '  <div class="vita-modal-prose" data-legal-body></div>' +
      '</div>';
    document.body.appendChild(el);
    el.addEventListener("click", function (e) {
      if (e.target === el || e.target.closest("[data-vita-modal-close]")) closeModal(el);
    });
    legalModal = el;
    return el;
  }

  function openLegalModal(kind) {
    var content = LEGAL_CONTENT[kind] || LEGAL_CONTENT.mentions;
    var el = ensureLegalModal();
    el.querySelector("[data-legal-title]").textContent = content.title;
    el.querySelector("[data-legal-body]").innerHTML = content.html;
    openModal(el);
  }

  function openModal(el) {
    el.hidden = false;
    document.body.classList.add("vita-modal-open");
    var closeBtn = el.querySelector("[data-vita-modal-close]");
    if (closeBtn) closeBtn.focus();
  }

  function closeModal(el) {
    el.hidden = true;
    document.body.classList.remove("vita-modal-open");
  }

  document.addEventListener("keydown", function (e) {
    if (e.key !== "Escape") return;
    if (rdvModal && !rdvModal.hidden) closeModal(rdvModal);
    if (legalModal && !legalModal.hidden) closeModal(legalModal);
  });

  /* ----- 3. Synchronisation globale de tous les liens [data-vita-wa] ----- */
  function syncWaLinks(root) {
    var scope = root || document;
    var num = cleanWaNumber();
    scope.querySelectorAll("[data-vita-wa]").forEach(function (el) {
      var msg = el.getAttribute("data-vita-wa-msg") || cfg.defaultMessage;
      if (num) {
        el.setAttribute("href", buildWaUrl(msg));
        el.setAttribute("target", "_blank");
        el.setAttribute("rel", "noopener noreferrer");
      } else {
        el.setAttribute("href", "#prendre-rdv");
        el.removeAttribute("target");
        el.removeAttribute("rel");
      }
    });
  }

  document.addEventListener("click", function (e) {
    var waEl = e.target.closest("[data-vita-wa]");
    if (waEl) {
      var num = cleanWaNumber();
      if (!num) {
        e.preventDefault();
        openRdvModal(waEl.getAttribute("data-vita-wa-msg") || cfg.defaultMessage);
      }
      return;
    }
    var legalEl = e.target.closest("[data-vita-legal]");
    if (legalEl) {
      e.preventDefault();
      openLegalModal(legalEl.getAttribute("data-vita-legal"));
    }
  });

  window.vitaSyncWaLinks = syncWaLinks;
  window.vitaOpenRdvModal = openRdvModal;

  /* ----- 4. Google Analytics 4 + Bandeau Cookies (Loi 09-08 / RGPD) ----- */
  function loadGA4(id) {
    if (!id || window.__vitaGA4Loaded) return;
    window.__vitaGA4Loaded = true;
    var s = document.createElement("script");
    s.async = true;
    s.src = "https://www.googletagmanager.com/gtag/js?id=" + encodeURIComponent(id);
    document.head.appendChild(s);
    window.dataLayer = window.dataLayer || [];
    function gtag() { window.dataLayer.push(arguments); }
    window.gtag = gtag;
    gtag("js", new Date());
    gtag("config", id, { anonymize_ip: true });
  }

  function initConsentAndGA4() {
    var gaId = String(cfg.gaMeasurementId || "").trim();
    if (!gaId) return; // Inactif tant qu'aucun GA_MEASUREMENT_ID n'est renseigné
    var pref = null;
    try { pref = localStorage.getItem("vita_cookie_consent"); } catch (e) {}
    if (pref === "accepted") {
      loadGA4(gaId);
      return;
    }
    if (pref === "declined") return;

    var bar = document.createElement("div");
    bar.className = "vita-cookie-banner";
    bar.setAttribute("role", "dialog");
    bar.setAttribute("aria-label", "Gestion des cookies");
    bar.innerHTML =
      '<p>Ce site utilise des cookies de mesure d’audience (Google Analytics) dans le respect de la Loi 09-08. Vous pouvez accepter ou refuser.</p>' +
      '<div class="vita-cookie-actions">' +
      '  <button type="button" class="vita-cookie-decline">Refuser</button>' +
      '  <button type="button" class="vita-cookie-accept">Accepter</button>' +
      '</div>';
    document.body.appendChild(bar);
    bar.querySelector(".vita-cookie-accept").addEventListener("click", function () {
      try { localStorage.setItem("vita_cookie_consent", "accepted"); } catch (e) {}
      bar.remove();
      loadGA4(gaId);
    });
    bar.querySelector(".vita-cookie-decline").addEventListener("click", function () {
      try { localStorage.setItem("vita_cookie_consent", "declined"); } catch (e) {}
      bar.remove();
    });
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", function () {
      syncWaLinks(document);
      initConsentAndGA4();
    });
  } else {
    syncWaLinks(document);
    initConsentAndGA4();
  }
})();

