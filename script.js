// Section menu: close on outside click or Escape
(() => {
  const menu = document.querySelector('.menu');
  if (!menu) return;
  document.addEventListener('click', e => { if (!menu.contains(e.target)) menu.open = false; });
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && menu.open) { menu.open = false; menu.querySelector('summary').focus(); }
  });
})();

// Open a project card when the URL points at it (e.g. undergrad.html#iarc)
(() => {
  const openTarget = () => {
    const id = decodeURIComponent(location.hash.slice(1));
    const el = id && document.getElementById(id);
    if (el && el.tagName === 'DETAILS') { el.open = true; el.scrollIntoView(); }
  };
  openTarget();
  window.addEventListener('hashchange', openTarget);
})();

// Contact page: copy the email address, and send the message form through FormSubmit
(() => {
  const copy = document.getElementById('copy-email');
  if (copy) {
    copy.addEventListener('click', async () => {
      try {
        await navigator.clipboard.writeText(copy.dataset.email);
        copy.textContent = 'Copied';
      } catch (e) {
        copy.textContent = 'Copy failed: select the address instead';
      }
      setTimeout(() => { copy.textContent = 'Copy email'; }, 2500);
    });
  }
  const form = document.getElementById('contact-form');
  if (form) {
    const status = document.getElementById('form-status');
    const button = form.querySelector('button[type=submit]');
    if (location.hash === '#sent') status.textContent = 'Message sent. Thank you!';
    form.addEventListener('submit', async e => {
      e.preventDefault();
      if (form.elements._honey.value) return;
      button.disabled = true;
      status.textContent = 'Sending…';
      const data = Object.fromEntries(new FormData(form));
      delete data._next;
      try {
        const res = await fetch(form.action.replace('formsubmit.co/', 'formsubmit.co/ajax/'), {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
          body: JSON.stringify(data),
        });
        const out = await res.json().catch(() => ({}));
        if (!res.ok || String(out.success) !== 'true') throw new Error(out.message || res.status);
        form.reset();
        status.textContent = 'Message sent. Thank you!';
        button.disabled = false;
      } catch (err) {
        // The quick send didn't go through (for example, before the form is activated):
        // send it the standard way, through FormSubmit's own page, which returns here afterwards.
        HTMLFormElement.prototype.submit.call(form);
      }
    });
  }
})();
