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

// Contact page: copy the email address, and open a pre-filled email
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
    form.addEventListener('submit', e => {
      e.preventDefault();
      const name = form.elements.name.value.trim();
      const from = form.elements.from.value.trim();
      const msg = form.elements.message.value.trim();
      const subject = name ? `Message from ${name} via your website` : 'Message via your website';
      const sign = [name, from].filter(Boolean).join(', ');
      const body = msg + (sign ? `\n\n${sign}` : '');
      location.href = `mailto:${form.dataset.to}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    });
  }
})();

// CV page: draw each page of the PDF so it shows on every browser, phones included
(() => {
  const box = document.getElementById('cv-pages');
  if (!box) return;
  const src = box.dataset.src;
  const fail = () => {
    box.innerHTML = `<p class="cv-status">The CV couldn't be shown here. <a href="${src}" target="_blank" rel="noopener">Open the PDF</a> instead.</p>`;
  };
  if (!window.pdfjsLib) { fail(); return; }
  pdfjsLib.GlobalWorkerOptions.workerSrc = 'assets/vendor/pdf.worker.min.js';
  let doc;
  const render = async () => {
    const width = box.clientWidth;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const canvases = [];
    for (let n = 1; n <= doc.numPages; n++) {
      const page = await doc.getPage(n);
      const base = page.getViewport({ scale: 1 });
      const vp = page.getViewport({ scale: (width / base.width) * dpr });
      const c = document.createElement('canvas');
      c.width = Math.floor(vp.width); c.height = Math.floor(vp.height);
      c.setAttribute('role', 'img');
      c.setAttribute('aria-label', `CV page ${n} of ${doc.numPages}`);
      await page.render({ canvasContext: c.getContext('2d'), viewport: vp }).promise;
      canvases.push(c);
    }
    box.replaceChildren(...canvases);
  };
  pdfjsLib.getDocument(src).promise.then(d => { doc = d; return render(); }).catch(fail);
  let last = box.clientWidth, t;
  window.addEventListener('resize', () => {
    clearTimeout(t);
    t = setTimeout(() => { if (doc && Math.abs(box.clientWidth - last) > 40) { last = box.clientWidth; render(); } }, 250);
  });
})();
