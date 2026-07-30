/**
 * Contact Page JavaScript — Client-Side Form Validation & Submission Feedback
 */

$(document).ready(function() {
  initContactForm();
});

/**
 * Initialize Contact Form validation and submit handler
 */
function initContactForm() {
  const form = $("#contact-form");
  if (!form.length) return;

  // Real-time validation on blur / change
  $("#contact-name").on("blur input", function() {
    validateField($(this), $(this).val().trim().length >= 3);
  });

  $("#contact-email").on("blur input", function() {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    validateField($(this), emailRegex.test($(this).val().trim()));
  });

  $("#contact-phone").on("blur input", function() {
    const phoneRegex = /^[0-9+\-\s()]{9,16}$/;
    validateField($(this), phoneRegex.test($(this).val().trim()));
  });

  $("#contact-subject").on("change blur", function() {
    validateField($(this), $(this).val() !== null && $(this).val() !== "");
  });

  $("#contact-message").on("blur input", function() {
    validateField($(this), $(this).val().trim().length >= 15);
  });

  // Form Submit Handler
  form.on("submit", function(e) {
    e.preventDefault();

    // Trigger validation on all fields
    const isNameValid = $("#contact-name").val().trim().length >= 3;
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    const isEmailValid = emailRegex.test($("#contact-email").val().trim());
    const phoneRegex = /^[0-9+\-\s()]{9,16}$/;
    const isPhoneValid = phoneRegex.test($("#contact-phone").val().trim());
    const isSubjectValid = $("#contact-subject").val() !== null && $("#contact-subject").val() !== "";
    const isMessageValid = $("#contact-message").val().trim().length >= 15;

    validateField($("#contact-name"), isNameValid);
    validateField($("#contact-email"), isEmailValid);
    validateField($("#contact-phone"), isPhoneValid);
    validateField($("#contact-subject"), isSubjectValid);
    validateField($("#contact-message"), isMessageValid);

    const isFormValid = isNameValid && isEmailValid && isPhoneValid && isSubjectValid && isMessageValid;

    if (!isFormValid) {
      showAlert("error", window.campusContent?.contact?.form?.error_msg || "Mohon periksa kembali isian formulir Anda. Pastikan semua kolom bertanda * diisi dengan benar.");
      return;
    }

    // Simulate sending message
    const btnSubmit = $("#btn-submit");
    const btnText = $("#btn-text");
    const btnSpinner = $("#btn-spinner");

    btnSubmit.prop("disabled", true);
    btnText.hide();
    btnSpinner.show();
    $("#form-alert").hide();

    setTimeout(() => {
      btnSubmit.prop("disabled", false);
      btnText.show();
      btnSpinner.hide();

      const successMsg = window.campusContent?.contact?.form?.success_msg || "Pesan Anda berhasil terkirim! Tim layanan informasi kami akan segera menghubungi Anda dalam 24 jam kerja.";
      showAlert("success", successMsg);
      form[0].reset();
      form.find(".form-control").removeClass("is-invalid");
    }, 1500);
  });
}

/**
 * Helper to add/remove invalid classes
 */
function validateField(elem, isValid) {
  if (isValid) {
    elem.removeClass("is-invalid");
  } else {
    elem.addClass("is-invalid");
  }
}

/**
 * Show alert banner above form
 */
function showAlert(type, message) {
  const alertBox = $("#form-alert");
  alertBox.removeClass("success error").addClass(type).text(message).fadeIn();
  
  // Scroll to alert
  $("html, body").animate({ scrollTop: alertBox.offset().top - 120 }, 300);
}
