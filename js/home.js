/**
 * Home Page JavaScript — Hero Slider & Stats Counter Animation
 */

$(document).ready(function () {
  initHeroSlider();
  initStatsCounter();
  initHomeNews();
});

/**
 * Dynamic Home News Rendering
 */
function initHomeNews() {
  function renderHomeNewsGrid(articles) {
    const container = $("#home-news-grid");
    if (!container.length || !articles || articles.length === 0) return;

    container.empty();
    const topArticles = articles.slice(0, 3);

    topArticles.forEach((art, idx) => {
      const badgeColor = (art.category === "prestasi" || art.category === "Achievement") ? "badge-gold" : "badge-blue";
      const catLabel = art.cat_label || art.category || "Berita UHM";
      const summaryText = art.summary || art.excerpt || (art.content ? art.content.substring(0, 140) + "..." : "");
      const readMoreText = window.campusContent?.news?.read_more || "Baca Selengkapnya";

      const numId = parseInt(art.id, 10);
      let detailUrl = `berita/dosen-universitas-handayani-makassar-berkontribusi-dalam-pkm-nasional-adpertisi-dorong-digitalisasi-pertanian-dan-penguatan-koperasi-desa.html?id=${art.id}`;
      if (numId === 2) {
        detailUrl = `berita/perluas-akses-pendidikan-tinggi-universitas-handayani-makassar-luncurkan-program-beasiswa-kerja-sama-tahun-akademik-2026-2027.html?id=2`;
      } else if (numId === 3) {
        detailUrl = `berita/universitas-handayani-makassar-dan-kua-mandai-gelar-capacity-building-literasi-keuangan-dan-ketahanan-keluarga-di-era-digital-4.0.html?id=3`;
      } else if (numId === 4) {
        detailUrl = `berita/perkuat-sinergi-akademik-dan-inovasi-universitas-handayani-makassar-tandatangani-mou-bersama-institut-teknologi-dan-bisnis-kalla.html?id=4`;
      } else if (numId === 5) {
        detailUrl = `berita/guna-perluas-jejaring-internasional-universitas-handayani-makassar-jalin-kerja-sama-dengan-atdikbud-kbri-timor-leste.html?id=5`;
      } else if (numId === 6) {
        detailUrl = `berita/resmi-dikukuhkan-pengurus-ika-pascasarjana-universitas-handayani-makassar-periode-2026-siap-bersinergi.html?id=6`;
      } else if (numId === 7) {
        detailUrl = `berita/tingkatkan-mutu-pelayanan-universitas-handayani-makassar-gelar-sertijab-kepala-baak.html?id=7`;
      } else if (numId === 8) {
        detailUrl = `berita/wujudkan-masa-depan-gemilang-universitas-handayani-makassar-buka-pendaftaran-jalur-kip-kuliah-2026.html?id=8`;
      } else if (numId === 9) {
        detailUrl = `berita/dosen-universitas-handayani-makassar-raih-satyalancana-karya-satya-dari-lldikti-wilayah-ix.html?id=9`;
      }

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

  $(document).on("contentApplied", function (e, data) {
    if (data && data.news && data.news.articles) {
      renderHomeNewsGrid(data.news.articles);
    }
  });

  if (window.campusContent && window.campusContent.news && window.campusContent.news.articles) {
    renderHomeNewsGrid(window.campusContent.news.articles);
  }
}


/**
 * Hero Slider Logic
 */
function initHeroSlider() {
  const slides = $(".hero-slide");
  const indicators = $(".indicator");
  let currentSlide = 0;
  const totalSlides = slides.length;
  let slideInterval;

  function showSlide(index) {
    slides.removeClass("active");
    indicators.removeClass("active");

    currentSlide = (index + totalSlides) % totalSlides;

    slides.eq(currentSlide).addClass("active");
    indicators.eq(currentSlide).addClass("active");
  }

  function nextSlide() {
    showSlide(currentSlide + 1);
  }

  function prevSlide() {
    showSlide(currentSlide - 1);
  }

  // Event Listeners - Manual slide navigation only
  $("#hero-next").on("click", function () {
    nextSlide();
  });

  $("#hero-prev").on("click", function () {
    prevSlide();
  });

  indicators.on("click", function () {
    const targetSlide = $(this).data("slide");
    showSlide(targetSlide);
  });
}

/**
 * Animated Stats Counter when scrolled into view
 */
function initStatsCounter() {
  let hasAnimated = false;
  const statsSection = $("#stats-section");

  if (!statsSection.length) return;

  function animateCounters() {
    $(".stat-number").each(function () {
      const $this = $(this);
      const target = parseInt($this.attr("data-target"), 10);
      const duration = 2000; // 2 seconds
      const frameRate = 30; // ms per frame
      const totalFrames = duration / frameRate;
      const increment = target / totalFrames;
      let current = 0;

      const counterInterval = setInterval(function () {
        current += increment;
        if (current >= target) {
          $this.text(formatNumber(target));
          clearInterval(counterInterval);
        } else {
          $this.text(formatNumber(Math.floor(current)));
        }
      }, frameRate);
    });
  }

  function formatNumber(num) {
    return num.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ".");
  }

  // Use IntersectionObserver if available
  if ("IntersectionObserver" in window) {
    const observer = new IntersectionObserver((entries) => {
      if (entries[0].isIntersecting && !hasAnimated) {
        hasAnimated = true;
        animateCounters();
        observer.unobserve(statsSection[0]);
      }
    }, { threshold: 0.3 });

    observer.observe(statsSection[0]);
  } else {
    // Fallback scroll event
    $(window).on("scroll", function () {
      if (!hasAnimated) {
        const elemTop = statsSection.offset().top;
        const elemBottom = elemTop + statsSection.outerHeight();
        const viewportTop = $(window).scrollTop();
        const viewportBottom = viewportTop + $(window).height();

        if (elemBottom > viewportTop && elemTop < viewportBottom) {
          hasAnimated = true;
          animateCounters();
        }
      }
    });
  }
}
