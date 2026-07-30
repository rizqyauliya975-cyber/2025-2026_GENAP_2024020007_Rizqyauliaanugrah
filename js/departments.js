/**
 * Departments Page JavaScript — Dynamic Rendering, Faculty Filtering & Detail Modal
 */

let currentDeptsData = [];
let activeFaculty = "all";
let activeLevel = "all";

$(document).ready(function() {
  initDepartmentsLogic();
});

/**
 * Initialize Departments interactions & listeners
 */
function initDepartmentsLogic() {
  // Listen for content loaded from main.js
  $(document).on("contentApplied", function(e, data) {
    if (data && data.departments && data.departments.list) {
      currentDeptsData = data.departments.list;
      renderDepartments();
    }
  });

  // If content is already loaded in window
  if (window.campusContent && window.campusContent.departments) {
    currentDeptsData = window.campusContent.departments.list;
    renderDepartments();
  }

  // Faculty Tab Click
  $(document).on("click", ".faculty-tab", function() {
    $(".faculty-tab").removeClass("active");
    $(this).addClass("active");
    activeFaculty = $(this).data("faculty");

    // Jika tab "Semua" dipilih, reset juga filter jenjang agar menampilkan SEMUA program studi
    if (activeFaculty === "all") {
      activeLevel = "all";
      $(".level-tab").removeClass("active");
    }

    renderDepartments();
  });

  // Level Tab Click
  $(document).on("click", ".level-tab", function() {
    $(".level-tab").removeClass("active");
    $(this).addClass("active");
    activeLevel = $(this).data("level");
    renderDepartments();
  });

  // Open Detail Modal
  $(document).on("click", ".btn-detail", function(e) {
    e.preventDefault();
    const prodiId = $(this).data("id");
    openProdiModal(prodiId);
  });

  // Close Modal triggers
  $(document).on("click", "#modal-close, #modal-close-btn", function() {
    closeProdiModal();
  });

  $(document).on("click", "#prodi-modal", function(e) {
    if ($(e.target).is("#prodi-modal")) {
      closeProdiModal();
    }
  });

  // Escape key closes modal
  $(document).on("keydown", function(e) {
    if (e.key === "Escape" && $("#prodi-modal").hasClass("active")) {
      closeProdiModal();
    }
  });
}

/**
 * Render Department Cards based on active faculty and level filters
 */
function renderDepartments() {
  const container = $("#prodi-grid");
  if (!container.length) return;

  const filtered = currentDeptsData.filter(item => {
    // Check Faculty Match
    let matchFaculty = false;
    if (activeFaculty === "all") {
      matchFaculty = true;
    } else if (activeFaculty === "fik") {
      matchFaculty = item.category === "fik" || item.faculty.toLowerCase().includes("komputer") || item.faculty.toLowerCase().includes("informatika") || item.category === "postgrad";
    } else if (activeFaculty === "fhss") {
      matchFaculty = item.category === "fhss" || item.faculty.toLowerCase().includes("hukum") || item.faculty.toLowerCase().includes("sosial");
    } else {
      matchFaculty = item.category === activeFaculty || item.faculty === activeFaculty;
    }

    // Check Level Match
    let matchLevel = false;
    if (activeLevel === "all") {
      matchLevel = true;
    } else if (activeLevel === "s2") {
      matchLevel = (item.level && item.level.toLowerCase().includes("s2")) || item.id.toLowerCase().startsWith("s2") || item.category === "postgrad";
    } else if (activeLevel === "s1") {
      matchLevel = (item.level && item.level.toLowerCase().includes("s1")) || item.id.toLowerCase().startsWith("s1");
    } else if (activeLevel === "d3") {
      matchLevel = (item.level && item.level.toLowerCase().includes("d3")) || item.id.toLowerCase().startsWith("d3");
    } else {
      matchLevel = item.level === activeLevel;
    }

    return matchFaculty && matchLevel;
  });

  // Fade out current items
  container.css("opacity", "0.2");

  setTimeout(() => {
    container.empty();

    if (filtered.length === 0) {
      container.html(`<div class="text-center" style="grid-column: 1 / -1; padding: 40px;"><p class="section-subtitle mx-auto">Tidak ada program studi yang ditemukan untuk kategori ini.</p></div>`);
    } else {
      filtered.forEach((prodi, index) => {
        const detailBtnText = window.campusContent?.departments?.modal?.apply_btn ? "Lihat Detail" : "Lihat Detail";
        const degreeVal = prodi.degree || prodi.level || (prodi.name ? prodi.name.split(" ")[0] : "S1");
        const facultyVal = prodi.faculty_name || prodi.faculty || "";
        const codeVal = prodi.code || prodi.id.toUpperCase();
        
        const cardHtml = `
          <div class="prodi-card animate-fade-up" style="animation-delay: ${index * 80}ms;">
            <div class="prodi-card-top">
              <span class="prodi-badge-pill">${degreeVal}</span>
              <span class="prodi-code">${codeVal}</span>
            </div>
            <div class="prodi-card-main">
              <h3 class="prodi-title">${prodi.name}</h3>
              <p class="prodi-faculty">${facultyVal}</p>
              <p class="prodi-desc">${prodi.desc || ""}</p>
            </div>
            <div class="prodi-actions">
              <button type="button" class="btn-detail" data-id="${prodi.id}">
                Lihat Detail <svg viewBox="0 0 24 24" width="16" height="16" stroke="currentColor" stroke-width="2.2" fill="none" class="arrow-svg"><line x1="5" y1="12" x2="19" y2="12"></line><polyline points="12 5 19 12 12 19"></polyline></svg>
              </button>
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
 * Open Detail Modal and populate fields
 */
function openProdiModal(prodiId) {
  const prodi = currentDeptsData.find(item => item.id === prodiId || item.id === parseInt(prodiId));
  if (!prodi) return;

  const degreeVal = prodi.degree || prodi.level || (prodi.name ? prodi.name.split(" ")[0] : "S1");
  const facultyVal = prodi.faculty_name || prodi.faculty || "";

  const codeVal = prodi.code || prodi.id.toUpperCase();
  $("#modal-degree").text(degreeVal);
  $("#modal-accred").text(prodi.code ? `Kode: ${prodi.code} • Akreditasi: ${prodi.accreditation || "Unggul"}` : `Akreditasi: ${prodi.accreditation || "Unggul"}`);
  $("#modal-title").text(prodi.name || "");
  $("#modal-faculty").text(facultyVal);
  $("#modal-desc").html(prodi.modal_desc || prodi.desc || "");
  
  // Set CTA link with parameter
  $("#modal-apply-btn").attr("href", `pendaftaranpmb.html?prodi=${prodi.id}`);

  $("#prodi-modal").addClass("active").attr("aria-hidden", "false");
  $("body").css("overflow", "hidden");
}

/**
 * Close Detail Modal
 */
function closeProdiModal() {
  $("#prodi-modal").removeClass("active").attr("aria-hidden", "true");
  $("body").css("overflow", "");
}
