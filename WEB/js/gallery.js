/**
 * Gallery Page JavaScript — Photo Grid Rendering, Category Filtering & Lightbox Modal
 */

let allPhotos = [];
let allVideos = [];
let activeGalleryFilter = "all";
let currentLightboxIndex = 0;
let filteredPhotos = [];

$(document).ready(function() {
  initGalleryLogic();
});

/**
 * Initialize Gallery logic & listeners
 */
function initGalleryLogic() {
  // Listen for content loaded from main.js
  $(document).on("contentApplied", function(e, data) {
    if (data && data.gallery) {
      allPhotos = data.gallery.photos || [];
      allVideos = data.gallery.videos || [];
      renderGalleryPage();
      renderVideos();
    }
  });

  // If content already available
  if (window.campusContent && window.campusContent.gallery) {
    allPhotos = window.campusContent.gallery.photos || [];
    allVideos = window.campusContent.gallery.videos || [];
    renderGalleryPage();
    renderVideos();
  }

  // Filter Tab click
  $(document).on("click", ".filter-tabs .filter-tab", function() {
    $(".filter-tabs .filter-tab").removeClass("active");
    $(this).addClass("active");
    activeGalleryFilter = $(this).data("filter");
    renderGalleryPage();
  });

  // Open Lightbox
  $(document).on("click", ".gallery-item", function() {
    const index = $(this).data("index");
    openLightbox(index);
  });

  // Lightbox Navigation
  $(document).on("click", "#lightbox-next", function(e) {
    e.stopPropagation();
    navigateLightbox(1);
  });

  $(document).on("click", "#lightbox-prev", function(e) {
    e.stopPropagation();
    navigateLightbox(-1);
  });

  // Close Lightbox
  $(document).on("click", "#lightbox-close", function() {
    closeLightbox();
  });

  $(document).on("click", "#gallery-lightbox", function(e) {
    if ($(e.target).is("#gallery-lightbox") || $(e.target).is(".lightbox-content") || $(e.target).is(".lightbox-img-container")) {
      closeLightbox();
    }
  });

  // Keyboard navigation
  $(document).on("keydown", function(e) {
    if ($("#gallery-lightbox").hasClass("active")) {
      if (e.key === "Escape") closeLightbox();
      if (e.key === "ArrowRight") navigateLightbox(1);
      if (e.key === "ArrowLeft") navigateLightbox(-1);
    }
  });
}

/**
 * Filter & Render Gallery Photo Grid
 */
function renderGalleryPage() {
  const container = $("#gallery-grid");
  if (!container.length) return;

  filteredPhotos = activeGalleryFilter === "all" 
    ? allPhotos 
    : allPhotos.filter(item => item.category === activeGalleryFilter);

  container.css("opacity", "0.2");

  setTimeout(() => {
    container.empty();

    if (filteredPhotos.length === 0) {
      container.html(`<div class="text-center" style="grid-column: 1 / -1; padding: 50px 20px;"><p class="section-subtitle mx-auto">Tidak ada foto untuk kategori ini.</p></div>`);
    } else {
      filteredPhotos.forEach((photo, idx) => {
        const cardHtml = `
          <div class="gallery-item animate-fade-up" data-index="${idx}" style="animation-delay: ${idx * 60}ms;">
            <img src="${photo.image}" alt="${photo.title}" loading="lazy">
            <div class="gallery-zoom-icon">
              <svg viewBox="0 0 24 24" width="20" height="20" stroke="currentColor" stroke-width="2.5" fill="none"><circle cx="11" cy="11" r="8"></circle><line x1="21" y1="21" x2="16.65" y2="16.65"></line><line x1="11" y1="8" x2="11" y2="14"></line><line x1="8" y1="11" x2="14" y2="11"></line></svg>
            </div>
            <div class="gallery-overlay">
              <span class="gallery-caption">${photo.title}</span>
            </div>
          </div>
        `;
        container.append(cardHtml);
      });
    }

    container.css("opacity", "1");
  }, 200);
}

/**
 * Render Video Embeds
 */
function renderVideos() {
  const container = $("#video-grid");
  if (!container.length) return;

  container.empty();

  allVideos.forEach((vid, idx) => {
    const cardHtml = `
      <div class="video-card animate-fade-up" style="animation-delay: ${idx * 150}ms;">
        <div class="video-wrapper">
          <iframe src="${vid.embed}" title="${vid.title}" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowfullscreen></iframe>
        </div>
        <h3 class="video-title">${vid.title}</h3>
      </div>
    `;
    container.append(cardHtml);
  });
}

/**
 * Open Lightbox Modal
 */
function openLightbox(index) {
  if (index < 0 || index >= filteredPhotos.length) return;
  currentLightboxIndex = index;
  updateLightboxContent();

  $("#gallery-lightbox").addClass("active").attr("aria-hidden", "false");
  $("body").css("overflow", "hidden");
}

/**
 * Navigate Lightbox (next / prev)
 */
function navigateLightbox(direction) {
  const total = filteredPhotos.length;
  if (total <= 1) return;

  currentLightboxIndex = (currentLightboxIndex + direction + total) % total;
  updateLightboxContent();
}

/**
 * Update Lightbox Image and Caption
 */
function updateLightboxContent() {
  const photo = filteredPhotos[currentLightboxIndex];
  if (!photo) return;

  const imgElem = $("#lightbox-img");
  imgElem.css("opacity", "0.3");
  
  setTimeout(() => {
    imgElem.attr("src", photo.image).attr("alt", photo.title);
    $("#lightbox-caption").text(`${photo.title} (${currentLightboxIndex + 1}/${filteredPhotos.length})`);
    imgElem.css("opacity", "1");
  }, 150);
}

/**
 * Close Lightbox Modal
 */
function closeLightbox() {
  $("#gallery-lightbox").removeClass("active").attr("aria-hidden", "true");
  $("body").css("overflow", "");
}
