/**
 * News & Events JavaScript — Listing, Search, Category Filter, Pagination & Detail View
 */

let allArticles = [];
let allEvents = [];
let activeNewsFilter = "all";
let searchQuery = "";
let currentPage = 1;
const itemsPerPage = 9;

/**
 * Helper to get proper article detail URL regardless of current directory
 */
function getArticleDetailUrl(id) {
  const numId = parseInt(id, 10);
  const isInsideBerita = window.location.pathname.includes('/berita/') || window.location.pathname.includes('\\berita\\');
  const prefix = isInsideBerita ? '' : 'berita/';
  let filename = `dosen-universitas-handayani-makassar-berkontribusi-dalam-pkm-nasional-adpertisi-dorong-digitalisasi-pertanian-dan-penguatan-koperasi-desa.html`;
  if (numId === 2) {
    filename = `perluas-akses-pendidikan-tinggi-universitas-handayani-makassar-luncurkan-program-beasiswa-kerja-sama-tahun-akademik-2026-2027.html`;
  } else if (numId === 3) {
    filename = `universitas-handayani-makassar-dan-kua-mandai-gelar-capacity-building-literasi-keuangan-dan-ketahanan-keluarga-di-era-digital-4.0.html`;
  } else if (numId === 4) {
    filename = `perkuat-sinergi-akademik-dan-inovasi-universitas-handayani-makassar-tandatangani-mou-bersama-institut-teknologi-dan-bisnis-kalla.html`;
  } else if (numId === 5) {
    filename = `guna-perluas-jejaring-internasional-universitas-handayani-makassar-jalin-kerja-sama-dengan-atdikbud-kbri-timor-leste.html`;
  } else if (numId === 6) {
    filename = `resmi-dikukuhkan-pengurus-ika-pascasarjana-universitas-handayani-makassar-periode-2026-siap-bersinergi.html`;
  } else if (numId === 7) {
    filename = `tingkatkan-mutu-pelayanan-universitas-handayani-makassar-gelar-sertijab-kepala-baak.html`;
  } else if (numId === 8) {
    filename = `wujudkan-masa-depan-gemilang-universitas-handayani-makassar-buka-pendaftaran-jalur-kip-kuliah-2026.html`;
  } else if (numId === 9) {
    filename = `dosen-universitas-handayani-makassar-raih-satyalancana-karya-satya-dari-lldikti-wilayah-ix.html`;
  }
  return `${prefix}${filename}?id=${id}`;
}

$(document).ready(function() {
  initNewsLogic();
});

/**
 * Initialize News & Events logic
 */
function initNewsLogic() {
  // Listen for content loaded from main.js
  $(document).on("contentApplied", function(e, data) {
    if (data && data.news) {
      allArticles = data.news.articles || [];
      allEvents = data.news.events || [];
      
      if ($("#news-grid").length) {
        renderNewsPage();
        renderEvents();
      }

      if ($("#article-content").length) {
        renderArticleDetail();
      }
    }
  });

  // If content already available
  if (window.campusContent && window.campusContent.news) {
    allArticles = window.campusContent.news.articles || [];
    allEvents = window.campusContent.news.events || [];
    
    if ($("#news-grid").length) {
      renderNewsPage();
      renderEvents();
    }

    if ($("#article-content").length) {
      renderArticleDetail();
    }
  }

  // Filter Tab click
  $(document).on("click", ".filter-tabs .filter-tab", function() {
    $(".filter-tabs .filter-tab").removeClass("active");
    $(this).addClass("active");
    activeNewsFilter = $(this).data("filter");
    currentPage = 1;
    renderNewsPage();
    renderEvents();
  });

  // Search input live filter
  $(document).on("input", "#news-search", function() {
    searchQuery = $(this).val().toLowerCase().trim();
    if (searchQuery.length > 0) {
      $("#search-clear").show();
    } else {
      $("#search-clear").hide();
    }
    currentPage = 1;
    renderNewsPage();
    renderEvents();
  });

  // Clear search
  $(document).on("click", "#search-clear", function() {
    $("#news-search").val("");
    searchQuery = "";
    $(this).hide();
    currentPage = 1;
    renderNewsPage();
    renderEvents();
  });

  // Pagination click
  $(document).on("click", ".page-item:not(.disabled)", function() {
    const page = $(this).data("page");
    if (page && page !== currentPage) {
      currentPage = page;
      renderNewsPage();
      $("html, body").animate({ scrollTop: $("#news-grid").offset().top - 120 }, 300);
    }
  });

  // Share buttons on detail page
  $(document).on("click", "#share-copy", function() {
    navigator.clipboard.writeText(window.location.href).then(() => {
      const originalText = $(this).text();
      $(this).text("Tersalin!").css("background-color", "var(--accent-gold)");
      setTimeout(() => {
        $(this).text(originalText).css("background-color", "");
      }, 2000);
    });
  });

  $(document).on("click", "#share-wa", function() {
    const text = encodeURIComponent(`Baca berita UHM: ${$("#article-title").text()} — ${window.location.href}`);
    window.open(`https://api.whatsapp.com/send?text=${text}`, "_blank");
  });

  $(document).on("click", "#share-fb", function() {
    window.open(`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(window.location.href)}`, "_blank");
  });

  $(document).on("click", "#share-x", function() {
    const text = encodeURIComponent(`${$("#article-title").text()} via @UHM_Official`);
    window.open(`https://twitter.com/intent/tweet?url=${encodeURIComponent(window.location.href)}&text=${text}`, "_blank");
  });
}

/**
 * Filter & Render News Grid + Pagination
 */
function renderNewsPage() {
  const container = $("#news-grid");
  const paginationContainer = $("#news-pagination");
  if (!container.length) return;

  const newsSection = container.closest("section");
  if (activeNewsFilter === "agenda") {
    newsSection.hide();
    return;
  } else {
    newsSection.show();
  }

  // Filter news articles by search query (and any specific subcategory if needed in the future)
  const filtered = allArticles.filter(item => {
    const matchesCategory = activeNewsFilter === "all" || activeNewsFilter === "berita" || item.category === activeNewsFilter;
    const matchesSearch = searchQuery === "" || 
      item.title.toLowerCase().includes(searchQuery) || 
      (item.summary && item.summary.toLowerCase().includes(searchQuery)) ||
      (item.excerpt && item.excerpt.toLowerCase().includes(searchQuery));
    return matchesCategory && matchesSearch;
  });

  // Pagination calculation
  const totalPages = Math.ceil(filtered.length / itemsPerPage);
  const startIdx = (currentPage - 1) * itemsPerPage;
  const paginated = filtered.slice(startIdx, startIdx + itemsPerPage);

  container.css("opacity", "0.2");

  setTimeout(() => {
    container.empty();
    paginationContainer.empty();

    if (paginated.length === 0) {
      container.html(`<div class="text-center" style="grid-column: 1 / -1; padding: 50px 20px;"><p class="section-subtitle mx-auto">Tidak ada berita yang ditemukan untuk kata kunci atau kategori ini.</p></div>`);
    } else {
      paginated.forEach((art, idx) => {
        const badgeColor = (art.category === "prestasi" || art.category === "Achievement") ? "badge-gold" : "badge-blue";
        const catLabel = art.cat_label || art.category || "Berita UHM";
        const summaryText = art.summary || art.excerpt || (art.content ? art.content.substring(0, 140) + "..." : "");
        const readMoreText = window.campusContent?.news?.read_more || "Baca Selengkapnya";

        let detailUrl = getArticleDetailUrl(art.id);

        const cardHtml = `
          <article class="news-card animate-fade-up" style="animation-delay: ${idx * 60}ms;">
            <div class="news-img hover-zoom">
              <img src="${art.image}" alt="${art.title}">
            </div>
            <div class="news-content">
              <span class="news-date">
                <svg viewBox="0 0 24 24" width="14" height="14" stroke="currentColor" stroke-width="2" fill="none"><rect x="3" y="4" width="18" height="18" rx="2" ry="2"></rect><line x1="16" y1="2" x2="16" y2="6"></line><line x1="8" y1="2" x2="8" y2="6"></line><line x1="3" y1="10" x2="21" y2="10"></line></svg>
                ${art.date}
              </span>
              <h3 class="news-title"><a href="${detailUrl}">${art.title}</a></h3>
              <p class="news-excerpt">${summaryText}</p>
              <div style="margin-top: 14px;">
                <a href="${detailUrl}" style="font-weight: 700; color: var(--primary-blue); font-size: 0.9rem; text-decoration: none;">${readMoreText} &rarr;</a>
              </div>
            </div>
          </article>
        `;
        container.append(cardHtml);
      });
    }

    // Render pagination buttons if > 1 page
    if (totalPages > 1) {
      for (let i = 1; i <= totalPages; i++) {
        const activeClass = i === currentPage ? "active" : "";
        paginationContainer.append(`<div class="page-item ${activeClass}" data-page="${i}">${i}</div>`);
      }
    }

    container.css("opacity", "1");
  }, 200);
}

/**
 * Render Events Calendar Grid
 */
function renderEvents() {
  const container = $("#events-grid");
  if (!container.length) return;

  const eventsSection = container.closest(".events-section");
  if (activeNewsFilter === "berita") {
    eventsSection.hide();
    return;
  } else {
    eventsSection.show();
  }

  const filteredEvents = allEvents.filter(evt => {
    const matchesSearch = searchQuery === "" ||
      evt.title.toLowerCase().includes(searchQuery) ||
      (evt.location && evt.location.toLowerCase().includes(searchQuery));
    return matchesSearch;
  });

  container.empty();

  if (filteredEvents.length === 0) {
    container.html(`<div class="text-center" style="grid-column: 1 / -1; padding: 30px 20px;"><p class="section-subtitle mx-auto">Tidak ada agenda yang ditemukan untuk kata kunci ini.</p></div>`);
  } else {
    filteredEvents.forEach((evt, idx) => {
      const cardHtml = `
        <div class="event-card animate-fade-up" style="animation-delay: ${idx * 100}ms;">
          <div class="event-date-box">
            <div class="event-day">${evt.date_day}</div>
            <div class="event-month">${evt.date_month}</div>
          </div>
          <div class="event-info">
            <h3 class="event-title">${evt.title}</h3>
            <div class="event-meta">
              <span><svg viewBox="0 0 24 24" width="16" height="16" stroke="currentColor" stroke-width="2" fill="none"><circle cx="12" cy="12" r="10"></circle><polyline points="12 6 12 12 16 14"></polyline></svg> ${evt.time}</span>
              <span><svg viewBox="0 0 24 24" width="16" height="16" stroke="currentColor" stroke-width="2" fill="none"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"></path><circle cx="12" cy="10" r="3"></circle></svg> ${evt.location}</span>
            </div>
          </div>
        </div>
      `;
      container.append(cardHtml);
    });
  }
}

/**
 * Render Article Detail on dosen-universitas-handayani-makassar-berkontribusi-dalam-pkm-nasional-adpertisi-dorong-digitalisasi-pertanian-dan-penguatan-koperasi-desa.html
 */
function renderArticleDetail() {
  const urlParams = new URLSearchParams(window.location.search);
  let defaultId = 1;
  const pathLower = window.location.pathname.toLowerCase();
  if (pathLower.includes("perluas-akses")) {
    defaultId = 2;
  } else if (pathLower.includes("capacity-building") || pathLower.includes("kua-mandai")) {
    defaultId = 3;
  } else if (pathLower.includes("perkuat-sinergi") || pathLower.includes("mou-bersama-institut")) {
    defaultId = 4;
  } else if (pathLower.includes("guna-perluas") || pathLower.includes("timor-leste")) {
    defaultId = 5;
  } else if (pathLower.includes("resmi-dikukuhkan") || pathLower.includes("ika-pascasarjana")) {
    defaultId = 6;
  } else if (pathLower.includes("tingkatkan-mutu") || pathLower.includes("sertijab-kepala-baak")) {
    defaultId = 7;
  } else if (pathLower.includes("wujudkan-masa-depan") || pathLower.includes("kip-kuliah")) {
    defaultId = 8;
  } else if (pathLower.includes("satyalancana") || pathLower.includes("raih-satyalancana")) {
    defaultId = 9;
  }
  const artId = parseInt(urlParams.get("id")) || defaultId;

  const article = allArticles.find(item => item.id === artId) || allArticles[0];
  if (!article) return;

  // Update DOM
  $("#article-title").text(article.title);
  $("#breadcrumb-title").text(article.title.substring(0, 35) + "...");
  const badgeClass = (article.category === "prestasi" || article.category === "Achievement") ? "badge-gold" : "badge-blue";
  if ($("#article-category").length === 0) {
    $("#article-date").before(`<span class="badge ${badgeClass}" id="article-category" style="margin-right: 12px;">${article.cat_label || article.category}</span>`);
  } else {
    $("#article-category").text(article.cat_label || article.category).removeClass("badge-blue badge-gold").addClass(badgeClass);
  }
  $("#article-date").text(article.date);
  const basePath = (typeof getBasePath === 'function') ? getBasePath() : '../';
  $("#article-img").attr("src", basePath + article.image).attr("alt", article.title);
  
  if (article.content) {
    const formattedContent = article.content.split(/\n\s*\n/).map(para => `<p style="margin-bottom: 20px; line-height: 1.8; color: var(--text-dark);">${para.trim().replace(/\n/g, '<br>')}</p>`).join("");
    $("#article-content").html(formattedContent);
  } else {
    $("#article-content").html(`<p style="margin-bottom: 20px; line-height: 1.8; color: var(--text-dark);">${article.summary}</p>`);
  }

  // Update Page Title
  document.title = `${article.title} — Universitas Handayani Makassar`;

  // Render Related News (exclude current article)
  const related = allArticles.filter(item => item.id !== article.id).slice(0, 3);
  const relatedContainer = $("#related-list");
  relatedContainer.empty();

  related.forEach(rel => {
    let relUrl = getArticleDetailUrl(rel.id);

    const relHtml = `
      <div class="related-item">
        <img src="${basePath + rel.image}" alt="${rel.title}" class="related-thumb">
        <div>
          <h4 class="related-title"><a href="${relUrl}">${rel.title}</a></h4>
          <span class="related-date">${rel.date}</span>
        </div>
      </div>
    `;
    relatedContainer.append(relHtml);
  });
}
