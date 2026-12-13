/* ==========================================================================
   AhorraEnviosMx — JavaScript puro (menú móvil y preferencias de cookies)
   ========================================================================== */

(function () {
  "use strict";

  /* ------------------------------------------------------------------------
     1. Menú móvil desplegable
     ------------------------------------------------------------------------ */
  var menuToggle = document.getElementById("menu-toggle");
  var mobileDrawer = document.getElementById("mobile-drawer");

  if (menuToggle && mobileDrawer) {
    function setMenuOpen(open) {
      menuToggle.setAttribute("aria-expanded", String(open));
      menuToggle.setAttribute("aria-label", open ? "Cerrar menú" : "Abrir menú");
      mobileDrawer.classList.toggle("is-open", open);
    }

    menuToggle.addEventListener("click", function () {
      var isOpen = menuToggle.getAttribute("aria-expanded") === "true";
      setMenuOpen(!isOpen);
    });

    // Cerrar al hacer clic en un enlace del menú móvil
    var mobileLinks = mobileDrawer.querySelectorAll("a");
    mobileLinks.forEach(function (link) {
      link.addEventListener("click", function () {
        setMenuOpen(false);
      });
    });

    // Cerrar con la tecla Escape
    document.addEventListener("keydown", function (event) {
      if (event.key === "Escape" && mobileDrawer.classList.contains("is-open")) {
        setMenuOpen(false);
        menuToggle.focus();
      }
    });
  }

  /* ------------------------------------------------------------------------
     2. Modal de Ajustes de Cookies (persistido en localStorage)
     ------------------------------------------------------------------------ */
  var STORAGE_KEY = "ahorraenviosmx_cookie_prefs";
  var consentButtons = document.querySelectorAll("[data-open-cookie-settings]");

  function loadPrefs() {
    try {
      var raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        return JSON.parse(raw);
      }
    } catch (err) {
      // Ignorar si localStorage no está disponible
    }
    return { essential: true, marketing: false };
  }

  function savePrefs(prefs) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(prefs));
    } catch (err) {
      // Ignorar si localStorage no está disponible
    }
  }

  function ensureCookieModal() {
    var existing = document.getElementById("cookie-modal-backdrop");
    if (existing) {
      return existing;
    }

    var backdrop = document.createElement("div");
    backdrop.id = "cookie-modal-backdrop";
    backdrop.className = "cookie-modal-backdrop";
    backdrop.setAttribute("role", "dialog");
    backdrop.setAttribute("aria-modal", "true");
    backdrop.setAttribute("aria-labelledby", "cookie-modal-title");

    backdrop.innerHTML =
      '<div class="cookie-modal">' +
        '<div class="cookie-modal__head">' +
          '<h3 id="cookie-modal-title" class="cookie-modal__title">Ajustes de cookies</h3>' +
          '<button type="button" class="cookie-modal__close" data-close-cookie-modal aria-label="Cerrar">' +
            '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
              '<path d="M18 6 6 18"></path><path d="m6 6 12 12"></path>' +
            '</svg>' +
          '</button>' +
        '</div>' +
        '<p class="cookie-modal__desc">Puedes controlar qué tecnologías opcionales autorizas en este sitio. Las cookies esenciales permanecen activas para garantizar el funcionamiento básico.</p>' +
        '<div class="cookie-option">' +
          '<div>' +
            '<p class="cookie-option__title">Cookies esenciales</p>' +
            '<p class="cookie-option__desc">Necesarias para cargar la página y recordar tu selección de privacidad.</p>' +
          '</div>' +
          '<span class="cookie-option__badge">Siempre activas</span>' +
        '</div>' +
        '<div class="cookie-option">' +
          '<div>' +
            '<p class="cookie-option__title">Publicidad (Meta Pixel)</p>' +
            '<p class="cookie-option__desc">Ayuda a medir y optimizar campañas publicitarias en Facebook e Instagram.</p>' +
          '</div>' +
          '<label class="cookie-switch" aria-label="Activar cookies de publicidad">' +
            '<input type="checkbox" id="cookie-marketing-toggle">' +
            '<span class="cookie-switch__slider"></span>' +
          '</label>' +
        '</div>' +
        '<div class="cookie-modal__actions">' +
          '<button type="button" class="btn btn--sm btn--outline-brand" id="cookie-reject-btn">Rechazar opcionales</button>' +
          '<button type="button" class="btn btn--sm btn--brand" id="cookie-save-btn">Guardar preferencias</button>' +
        '</div>' +
      '</div>';

    document.body.appendChild(backdrop);

    function closeModal() {
      backdrop.classList.remove("is-open");
    }

    backdrop.addEventListener("click", function (event) {
      if (event.target === backdrop) {
        closeModal();
      }
    });

    backdrop.querySelector("[data-close-cookie-modal]").addEventListener("click", closeModal);

    backdrop.querySelector("#cookie-reject-btn").addEventListener("click", function () {
      savePrefs({ essential: true, marketing: false });
      closeModal();
    });

    backdrop.querySelector("#cookie-save-btn").addEventListener("click", function () {
      var toggle = backdrop.querySelector("#cookie-marketing-toggle");
      savePrefs({ essential: true, marketing: Boolean(toggle && toggle.checked) });
      closeModal();
    });

    document.addEventListener("keydown", function (event) {
      if (event.key === "Escape" && backdrop.classList.contains("is-open")) {
        closeModal();
      }
    });

    return backdrop;
  }

  consentButtons.forEach(function (button) {
    button.addEventListener("click", function () {
      var backdrop = ensureCookieModal();
      var prefs = loadPrefs();
      var toggle = backdrop.querySelector("#cookie-marketing-toggle");
      if (toggle) {
        toggle.checked = Boolean(prefs.marketing);
      }
      backdrop.classList.add("is-open");
    });
  });
})();
