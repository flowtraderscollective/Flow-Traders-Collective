// Shared script for the About and Blog pages:
// Tag Manager click events and the free-guide email form.
(function () {
  window.dataLayer = window.dataLayer || [];

  // Join pop-up opened, lesson link clicked, checkout clicked (same events as the homepage)
  document.addEventListener('click', function (e) {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || !e.target.closest) return;
    var t = e.target.closest('[data-ftc-mentorship], a[href^="/replay"], a[href*="launchpass.com"]');
    if (!t) return;
    if (t.hasAttribute('data-ftc-mentorship')) {
      var popup = document.getElementById('ftc-membership');
      if (popup && popup.open) return;
      window.dataLayer.push({ event: 'mentorship_popup_open', cta_location: t.getAttribute('data-cta') || '' });
    } else if (t.getAttribute('href').indexOf('/replay') === 0) {
      window.dataLayer.push({ event: 'lesson_click', cta_location: t.getAttribute('data-cta') || '' });
    } else {
      window.dataLayer.push({ event: 'checkout_click', cta_location: t.closest('#ftc-membership') ? 'popup' : 'page' });
    }
  }, true);

  // Mobile drop-down menu
  (function () {
    var btn = document.querySelector('[data-mnav]');
    var list = document.getElementById('mobileMenu');
    if (!btn || !list) return;
    function set(open) {
      btn.setAttribute('aria-expanded', open ? 'true' : 'false');
      list.hidden = !open;
    }
    btn.addEventListener('click', function (e) { e.stopPropagation(); set(list.hidden); });
    list.addEventListener('click', function (e) { if (e.target.closest('a')) set(false); });
    document.addEventListener('click', function (e) { if (!list.hidden && !list.contains(e.target)) set(false); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !list.hidden) { set(false); btn.focus(); } });
  })();

  // Free-guide email form: saved to Kit through /api/subscribe, then on to the thank-you page
  var EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  document.querySelectorAll('[data-guide-form]').forEach(function (form) {
    var input = form.querySelector('input[type="email"]');
    var errorEl = form.querySelector('.form-error');
    input.addEventListener('input', function () { form.classList.remove('has-error'); input.removeAttribute('aria-invalid'); });
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var email = input.value.trim();
      if (!EMAIL.test(email)) {
        errorEl.textContent = 'Please enter a valid email address.';
        form.classList.add('has-error');
        input.setAttribute('aria-invalid', 'true');
        input.focus();
        return;
      }
      var btn = form.querySelector('button[type="submit"]');
      btn.disabled = true;
      window.dataLayer.push({ event: 'guide_form_submit', form_location: form.getAttribute('data-guide-form') });
      fetch('/api/subscribe', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: email,
          source: form.getAttribute('data-guide-form'),
          website: (form.querySelector('input[name="website"]') || {}).value || ''
        })
      }).then(function (r) {
        if (!r.ok) throw new Error('subscribe failed');
        window.location.href = '/thank-you';
      }).catch(function () {
        btn.disabled = false;
        errorEl.textContent = 'Something went wrong. Please try again in a moment.';
        form.classList.add('has-error');
      });
    });
  });
})();
