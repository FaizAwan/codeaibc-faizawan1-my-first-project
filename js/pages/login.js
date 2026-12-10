/* Login page — validation, show/hide password, loading + error states */
(function () {
  'use strict';

  var form = document.getElementById('login-form');
  if (!form) { return; }

  var submit = document.getElementById('login-submit');
  var errorBox = document.getElementById('login-error');
  var pwInput = form.elements.password;
  var toggle = document.getElementById('pw-toggle');

  /* Show / hide password */
  if (toggle && pwInput) {
    toggle.addEventListener('click', function () {
      var isPw = pwInput.type === 'password';
      pwInput.type = isPw ? 'text' : 'password';
      toggle.setAttribute('aria-pressed', isPw ? 'true' : 'false');
      toggle.setAttribute('aria-label', isPw ? 'Hide password' : 'Show password');
      pwInput.focus();
    });
  }

  /* Demo credentials hint */
  var hint = document.getElementById('fill-demo');
  if (hint) {
    hint.addEventListener('click', function (e) {
      e.preventDefault();
      form.elements.email.value = 'admin@school.edu';
      form.elements.password.value = 'admin123';
      window.SMS.setFieldError(form.elements.email, '');
      window.SMS.setFieldError(form.elements.password, '');
    });
  }

  /* Submit */
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    if (errorBox) { errorBox.textContent = ''; errorBox.classList.add('hidden'); }

    var ok = window.SMS.validateForm(form, {
      email: 'email',
      password: function (v) { return v && v.length >= 6 ? '' : 'Password must be at least 6 characters.'; }
    });
    if (!ok) { return; }

    submit.classList.add('is-loading');
    submit.disabled = true;

    /* Simulated async auth */
    setTimeout(function () {
      var email = form.elements.email.value.trim().toLowerCase();
      var pw = form.elements.password.value;
      var remember = form.elements.remember && form.elements.remember.checked;

      if (email === 'admin@school.edu' && pw === 'admin123') {
        window.SMSData.signIn(email, remember);
        window.location.href = 'index.html';
      } else {
        submit.classList.remove('is-loading');
        submit.disabled = false;
        if (errorBox) {
          errorBox.textContent = 'Incorrect email or password. Use the demo credentials below.';
          errorBox.classList.remove('hidden');
        }
        form.elements.password.focus();
      }
    }, 700);
  });
})();