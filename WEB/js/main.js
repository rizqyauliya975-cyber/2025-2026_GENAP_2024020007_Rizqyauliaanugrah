/**
 * Main JavaScript — Core logic, Component loading, Bilingual switcher, and Animations
 * Built with Vanilla JS + jQuery
 */

$(document).ready(function() {
  // Nonaktifkan cache AJAX agar browser selalu memuat file header.html dan footer.html terbaru
  $.ajaxSetup({ cache: false });

  // 1. Load Shared Header and Footer Components
  loadComponents();

  // 2. Initialize Scroll Animations & Reveal
  initScrollReveal();
});

/**
 * Helper to get base path for subfolder pages (e.g. inside berita/ directory)
 */
function getBasePath() {
  const path = window.location.pathname;
  return path.includes('/berita/') || path.includes('\\berita\\') ? '../' : '';
}

/**
 * Adjust relative links inside header and footer when loaded inside a subdirectory
 */
function adjustRelativePathsForSubfolder(container) {
  const basePath = getBasePath();
  if (!basePath) return;

  container.find('a[href]').each(function() {
    const href = $(this).attr('href');
    if (!href.startsWith('http') && !href.startsWith('#') && !href.startsWith('mailto:') && !href.startsWith('tel:') && !href.startsWith(basePath)) {
      $(this).attr('href', basePath + href);
    }
  });

  container.find('img[src]').each(function() {
    const src = $(this).attr('src');
    if (!src.startsWith('http') && !src.startsWith('data:') && !src.startsWith(basePath)) {
      $(this).attr('src', basePath + src);
    }
  });
}

/**
 * Load Header and Footer via jQuery AJAX (.load)
 */
function loadComponents() {
  const headerElem = $("#header-placeholder");
  const footerElem = $("#footer-placeholder");

  let headerLoaded = false;
  let footerLoaded = false;
  const basePath = getBasePath();
  const cacheBuster = "?v=" + new Date().getTime();

  if (headerElem.length) {
    headerElem.load(basePath + "components/header.html" + cacheBuster, function(response, status, xhr) {
      if (status == "error") {
        console.error("Error loading header:", xhr.statusText);
      } else {
        headerLoaded = true;
        adjustRelativePathsForSubfolder(headerElem);
        initNavbar();
        initLanguageSwitcher();
        highlightActiveNav();
      }
    });
  } else {
    headerLoaded = true;
  }

  if (footerElem.length) {
    footerElem.load(basePath + "components/footer.html" + cacheBuster, function(response, status, xhr) {
      if (status == "error") {
        console.error("Error loading footer:", xhr.statusText);
      } else {
        footerLoaded = true;
        adjustRelativePathsForSubfolder(footerElem);
        if (headerLoaded) {
          applyLanguage(getCurrentLang());
        }
      }
    });
  } else {
    footerLoaded = true;
  }
}

/**
 * Initialize Navbar interactions (Scroll effect & Mobile Toggle)
 */
function initNavbar() {
  // Scroll Effect
  $(window).on("scroll", function() {
    if ($(window).scrollTop() > 30) {
      $(".navbar").addClass("scrolled");
    } else {
      $(".navbar").removeClass("scrolled");
    }
  });

  // Mobile Toggle
  $(document).on("click", "#mobile-toggle", function() {
    $("#nav-menu").toggleClass("open");
    const isOpen = $("#nav-menu").hasClass("open");
    $(this).attr("aria-expanded", isOpen);
  });

  // Close mobile menu when clicking outside
  $(document).on("click", function(e) {
    if (!$(e.target).closest(".navbar").length && $("#nav-menu").hasClass("open")) {
      $("#nav-menu").removeClass("open");
    }
  });
}

/**
 * Highlight active navigation link based on current filename
 */
function highlightActiveNav() {
  $(".nav-link").removeClass("active");

  const fullPath = window.location.pathname;
  if (fullPath.includes('/berita/') || fullPath.includes('\\berita\\')) {
    $(`.nav-link[href*="berita-agenda.html"]`).addClass("active");
    return;
  }

  let path = fullPath.split("/").pop();
  if (path === "" || path === "/") {
    path = "index.html";
  }

  $(`.nav-link[href="${path}"]`).addClass("active");
}

/**
 * Language Switcher Initialization
 */
function initLanguageSwitcher() {
  const currentLang = getCurrentLang();
  updateLangButtons(currentLang);
  applyLanguage(currentLang);

  $(document).on("click", ".lang-btn", function() {
    const selectedLang = $(this).data("lang");
    if (selectedLang !== getCurrentLang()) {
      localStorage.setItem("campus_lang", selectedLang);
      updateLangButtons(selectedLang);
      applyLanguage(selectedLang);
      
      // Trigger custom event for page-specific JS (e.g. departments filter or news re-render)
      $(document).trigger("languageChanged", [selectedLang]);
    }
  });
}

/**
 * Get current stored language or default to 'id'
 */
function getCurrentLang() {
  return localStorage.getItem("campus_lang") || "id";
}

/**
 * Update Language Switcher UI buttons
 */
function updateLangButtons(lang) {
  $(".lang-btn").removeClass("active");
  $(`.lang-btn[data-lang="${lang}"]`).addClass("active");
  $("html").attr("lang", lang);
}

/**
 * Apply Language translations to all elements with [data-i18n]
 */
function applyLanguage(lang) {
  $.getJSON(getBasePath() + `data/content-${lang}.json`, function(data) {
    // Save to window for global access by specific page scripts
    window.campusContent = data;
    
    $("[data-i18n]").each(function() {
      const key = $(this).attr("data-i18n");
      const value = getNestedValue(data, key);
      
      if (value !== undefined) {
        if ($(this).is("input, textarea") && $(this).attr("placeholder")) {
          $(this).attr("placeholder", value);
        } else if ($(this).is("option")) {
          $(this).text(value);
        } else {
          $(this).html(value);
        }
      }
    });

    // Notify that translation is applied
    $(document).trigger("contentApplied", [data]);
  }).fail(function(jqxhr, textStatus, error) {
    console.error(`Failed to load data/content-${lang}.json:`, textStatus, error);
  });
}

/**
 * Helper to get nested JSON object value by dot notation string (e.g. "nav.home")
 */
function getNestedValue(obj, path) {
  return path.split(".").reduce((acc, part) => acc && acc[part], obj);
}

/**
 * Scroll Reveal Animation Observer
 */
function initScrollReveal() {
  if ("IntersectionObserver" in window) {
    const observer = new IntersectionObserver((entries, observer) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          $(entry.target).addClass("is-revealed");
          observer.unobserve(entry.target);
        }
      });
    }, {
      root: null,
      threshold: 0.15,
      rootMargin: "0px 0px -50px 0px"
    });

    // Observe all elements with .reveal-on-scroll
    setTimeout(() => {
      $(".reveal-on-scroll").each(function() {
        observer.observe(this);
      });
    }, 300);
  } else {
    // Fallback for older browsers
    $(".reveal-on-scroll").addClass("is-revealed");
  }
}
