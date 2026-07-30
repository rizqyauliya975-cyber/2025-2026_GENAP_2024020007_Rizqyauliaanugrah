/**
 * Admission (PMB) Page JavaScript — Multi-Step Wizard, File Upload Preview, FAQ & Submission
 */

let currentWizardStep = 1;

$(document).ready(function() {
  initAdmissionWizard();
  initFileUploadPreview();
  initFaqAccordion();
  checkUrlParams();
});

/**
 * Check if prodi parameter was passed from departments page
 */
function checkUrlParams() {
  const urlParams = new URLSearchParams(window.location.search);
  const prodiId = urlParams.get("prodi");

  if (prodiId && window.campusContent && window.campusContent.departments) {
    const prodi = window.campusContent.departments.list.find(p => p.id == prodiId);
    if (prodi) {
      // Preselect in dropdown if matching option exists
      $("#pmb-prodi1 option").each(function() {
        const val = $(this).val().toLowerCase();
        if (val.includes(prodi.name.toLowerCase()) || prodi.name.toLowerCase().includes(val)) {
          // Jika nama prodi sama (contoh: Sistem Komputer S1 vs S2), cocokkan juga jenjang/ID-nya
          if (prodi.id.includes("s2") || (prodi.level && prodi.level.toLowerCase().includes("s2"))) {
            if (val.includes("s2")) $(this).prop("selected", true);
          } else if (prodi.id.includes("s3") || (prodi.level && prodi.level.toLowerCase().includes("s3"))) {
            if (val.includes("s3")) $(this).prop("selected", true);
          } else if (prodi.id.includes("d3") || (prodi.level && prodi.level.toLowerCase().includes("d3"))) {
            if (val.includes("d3")) $(this).prop("selected", true);
          } else if (prodi.id.includes("s1") || (prodi.level && prodi.level.toLowerCase().includes("s1"))) {
            if (val.includes("s1") || (!val.includes("s2") && !val.includes("s3") && !val.includes("d3"))) $(this).prop("selected", true);
          } else {
            $(this).prop("selected", true);
          }
        }
      });
      
      // Smooth scroll to form
      setTimeout(() => {
        const formOffset = $("#admission-form-section").offset().top - 100;
        $("html, body").animate({ scrollTop: formOffset }, 600);
      }, 500);
    }
  }
}

/**
 * Multi-step wizard navigation and validation
 */
function initAdmissionWizard() {
  const totalSteps = 4;

  $("#btn-next").on("click", function() {
    if (validateStep(currentWizardStep)) {
      currentWizardStep++;
      showWizardStep(currentWizardStep);
      
      if (currentWizardStep === 4) {
        populateReviewSummary();
      }
    } else {
      showWizardAlert("error", "Mohon lengkapi dan periksa kembali isian pada tahap ini sebelum melangkah ke tahap berikutnya.");
    }
  });

  $("#btn-prev").on("click", function() {
    if (currentWizardStep > 1) {
      currentWizardStep--;
      showWizardStep(currentWizardStep);
    }
  });

  // Step indicator click
  $(".step-indicator").on("click", function() {
    const targetStep = parseInt($(this).data("step"));
    if (targetStep < currentWizardStep) {
      currentWizardStep = targetStep;
      showWizardStep(currentWizardStep);
    } else if (targetStep === currentWizardStep + 1 && validateStep(currentWizardStep)) {
      currentWizardStep = targetStep;
      showWizardStep(currentWizardStep);
      if (currentWizardStep === 4) populateReviewSummary();
    }
  });

  // Form Submit
  $("#pmb-form").on("submit", function(e) {
    e.preventDefault();

    if (!$("#pmb-agree").is(":checked")) {
      $("#pmb-agree").addClass("is-invalid");
      showWizardAlert("error", "Anda harus menyetujui pernyataan kebenaran data di atas untuk melanjutkan.");
      return;
    }
    $("#pmb-agree").removeClass("is-invalid");

    // Simulate Submit
    const btnSubmit = $("#btn-submit-pmb");
    const btnText = $("#pmb-btn-text");
    const btnSpinner = $("#pmb-btn-spinner");

    btnSubmit.prop("disabled", true);
    btnText.hide();
    btnSpinner.show();
    $("#wizard-alert").hide();

    setTimeout(() => {
      btnSubmit.prop("disabled", false);
      btnText.show();
      btnSpinner.hide();

      // Generate Reg Number
      const randomNum = Math.floor(1000 + Math.random() * 9000);
      const regNo = `REG-UHM-2026-${randomNum}`;
      $("#pmb-reg-number").text(regNo);

      // Open Success Modal
      $("#pmb-success-modal").addClass("active").attr("aria-hidden", "false");
      $("body").css("overflow", "hidden");
    }, 1500);
  });

  // Print proof
  $("#btn-print-proof").on("click", function() {
    window.print();
  });
}

/**
 * Switch Wizard Step & update UI
 */
function showWizardStep(step) {
  $(".wizard-panel").removeClass("active");
  $(`#panel-${step}`).addClass("active");

  // Update indicators
  $(".step-indicator").each(function() {
    const s = parseInt($(this).data("step"));
    $(this).removeClass("active completed");
    if (s === step) {
      $(this).addClass("active");
    } else if (s < step) {
      $(this).addClass("completed");
      $(this).find(".step-circle").html("&check;");
    } else {
      $(this).find(".step-circle").text(s);
    }
  });

  // Button visibility
  if (step === 1) {
    $("#btn-prev").hide();
  } else {
    $("#btn-prev").show();
  }

  if (step === 4) {
    $("#btn-next").hide();
    $("#btn-submit-pmb").show();
  } else {
    $("#btn-next").show();
    $("#btn-submit-pmb").hide();
  }

  $("#wizard-alert").hide();
  $("html, body").animate({ scrollTop: $(".wizard-container").offset().top - 120 }, 300);
}

/**
 * Validate inputs in the current step
 */
function validateStep(step) {
  let isValid = true;
  const panel = $(`#panel-${step}`);

  // Check required inputs, selects, textareas
  panel.find("input[required], select[required], textarea[required]").each(function() {
    const $elem = $(this);
    let valValid = true;

    if ($elem.attr("type") === "file") {
      valValid = $elem[0].files && $elem[0].files.length > 0;
      if (!valValid) $elem.parent(".file-upload-box").addClass("is-invalid");
      else $elem.parent(".file-upload-box").removeClass("is-invalid");
    } else if ($elem.attr("id") === "pmb-nik") {
      valValid = /^[0-9]{16}$/.test($elem.val().trim());
    } else if ($elem.attr("type") === "email") {
      valValid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test($elem.val().trim());
    } else if ($elem.attr("type") === "tel") {
      valValid = /^[0-9+\-\s()]{9,16}$/.test($elem.val().trim());
    } else if ($elem.attr("id") === "pmb-grade") {
      const g = parseFloat($elem.val());
      valValid = !isNaN(g) && g >= 0 && g <= 100;
    } else {
      valValid = $elem.val() !== null && $elem.val().trim() !== "";
    }

    if (!valValid) {
      $elem.addClass("is-invalid");
      isValid = false;
    } else {
      $elem.removeClass("is-invalid");
    }
  });

  return isValid;
}

/**
 * Populate Review Summary on Step 4
 */
function populateReviewSummary() {
  $("#rev-name").text($("#pmb-name").val() || "-");
  $("#rev-nik").text($("#pmb-nik").val() || "-");
  
  const birth = `${$("#pmb-birthplace").val()}, ${$("#pmb-birthdate").val()} (${$("#pmb-gender").val()})`;
  $("#rev-birth").text(birth);
  
  const contact = `${$("#pmb-email").val()} | ${$("#pmb-phone").val()}`;
  $("#rev-contact").text(contact);
  
  $("#rev-address").text($("#pmb-address").val() || "-");
  
  const prodis = `1. ${$("#pmb-prodi1").val()} | 2. ${$("#pmb-prodi2").val()}`;
  $("#rev-prodis").text(prodis);
  
  const school = `${$("#pmb-school").val()} (${$("#pmb-major").val()})`;
  $("#rev-school").text(school);
  
  const grade = `Tahun: ${$("#pmb-year").val()} | Rata-rata Rapor: ${$("#pmb-grade").val()}`;
  $("#rev-grade").text(grade);
}

/**
 * File Upload preview & validation
 */
function initFileUploadPreview() {
  setupFileInput("pmb-photo", "text-photo", "size-photo", 2 * 1024 * 1024, "image/jpeg,image/png");
  setupFileInput("pmb-ijazah", "text-ijazah", "size-ijazah", 5 * 1024 * 1024, "application/pdf");
  setupFileInput("pmb-rapor", "text-rapor", "size-rapor", 5 * 1024 * 1024, "application/pdf");
}

function setupFileInput(inputId, textId, sizeId, maxSize, validTypes) {
  $(`#${inputId}`).on("change", function() {
    const file = this.files[0];
    const box = $(this).parent(".file-upload-box");

    if (!file) {
      box.removeClass("is-invalid");
      return;
    }

    // Validate size
    if (file.size > maxSize) {
      box.addClass("is-invalid");
      showWizardAlert("error", `Ukuran file "${file.name}" melebihi batas maksimal (${maxSize / (1024 * 1024)}MB).`);
      this.value = "";
      return;
    }

    // Format size
    const sizeKB = (file.size / 1024).toFixed(1);
    const sizeStr = sizeKB > 1024 ? `${(sizeKB / 1024).toFixed(2)} MB` : `${sizeKB} KB`;

    $(`#${textId}`).text(`✔ ${file.name}`).css("color", "#16a34a");
    $(`#${sizeId}`).text(`Ukuran: ${sizeStr} — Siap Diunggah`).css("color", "#16a34a");
    box.removeClass("is-invalid").css("border-color", "#16a34a");
  });
}

/**
 * FAQ Accordion logic
 */
function initFaqAccordion() {
  $(".faq-question").on("click", function() {
    const isExpanded = $(this).attr("aria-expanded") === "true";
    
    // Close all others
    $(".faq-question").attr("aria-expanded", "false").next(".faq-answer").slideUp(250);
    
    // Toggle current
    if (!isExpanded) {
      $(this).attr("aria-expanded", "true").next(".faq-answer").slideDown(250);
    }
  });
}

/**
 * Show Alert in Wizard
 */
function showWizardAlert(type, message) {
  const alertBox = $("#wizard-alert");
  alertBox.removeClass("success error").addClass(type).text(message).fadeIn();
  $("html, body").animate({ scrollTop: alertBox.offset().top - 120 }, 300);
}
