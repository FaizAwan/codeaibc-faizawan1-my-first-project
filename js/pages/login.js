/* Login page — demo auth with validation, loading and error states */
(function () {
  "use strict";

  document.addEventListener("DOMContentLoaded", function () {
    var form = document.getElementById("login-form");
    if (!form) return;

    var emailInput = form.elements.email;
    var passInput = form.elements.password;
    var toggleBtn = document.getElementById("toggle-password");
    var submitBtn = document.getElementById("login-submit");
    var errorBox = document.getElementById("login-error");
    var remember = form.elements.remember;

    /* Prefill remembered email */
    try {
      var remembered = localStorage.getItem("sms.rememberedEmail");
      if (remembered) { emailInput.value = remembered; remember.checked = true; }
    } catch (e) { /* ignore */ }

    /* Show / hide password */
    toggleBtn.addEventListener("click", function () {
      var isText = passInput.type === "text";
      passInput.type = isText ? "password" : "text";
      toggleBtn.setAttribute("aria-pressed", String(!isText));
      toggleBtn.setAttribute("aria-label", isText ? "Show password" : "Hide password");
      toggleBtn.textContent = isText ? "Show" : "Hide";
      passInput.focus();
    });

    /* Clear error while typing */
    [emailInput, passInput].forEach(function (input) {
      input.addEventListener("input", function () {
        errorBox.textContent = "";
        errorBox.hidden = true;
      });
    });

    form.addEventListener("submit", function (e) {
      e.preventDefault();
      errorBox.hidden = true;

      var ok = window.SMS.validateForm(form, {
        email: [window.SMS.validators.required, window.SMS.validators.email],
        password: [window.SMS.validators.required]
      });
      if (!ok) {
        errorBox.textContent = "Please fix the highlighted fields.";
        errorBox.hidden = false;
        return;
      }

      /* Demo credentials check */
      var email = emailInput.value.trim().toLowerCase();
      var password = passInput.value;
      var valid = (email === "admin@school.edu" || email === "teacher@school.edu") && password === "password123";

      submitBtn.classList.add("is-loading");
      submitBtn.disabled = true;

      setTimeout(function () {
        submitBtn.classList.remove("is-loading");
        submitBtn.disabled = false;

        if (!valid) {
          errorBox.textContent = "Incorrect email or password. Try the demo credentials below.";
          errorBox.hidden = false;
          passInput.setAttribute("aria-invalid", "true");
          passInput.focus();
          window.SMS.toast("Sign-in failed", "Check your credentials and try again.", "error");
          return;
        }

        try {
          if (remember.checked) localStorage.setItem("sms.rememberedEmail", email);
          else localStorage.removeItem("sms.rememberedEmail");
        } catch (err) { /* ignore */ }

        var user = window.SMSData.user();
        window.SMSData.session.set({ email: email, name: user.name }, remember.checked);
        window.SMS.toast("Welcome back", "Signing you in…", "success");
        setTimeout(function () { location.href = "index.html"; }, 500);
      }, 700);
    });
  });
})();