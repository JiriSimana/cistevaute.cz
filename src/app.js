/* Čistě v autě – klientský skript (navigace, oznámení, posuvník před/po, galerie, kontaktní formulář) */
(function () {
  'use strict';

  /* ---------- MOBILNÍ MENU ---------- */
  const burger = document.getElementById('burger'), drawer = document.getElementById('drawer');
  let navScrollY = 0;
  function closeNav() {
    if (!document.body.classList.contains('nav-open')) return;
    document.body.classList.remove('nav-open');
    drawer.classList.remove('open'); burger.setAttribute('aria-expanded', 'false');
    window.scrollTo(0, navScrollY);
  }
  function openNav() {
    navScrollY = window.scrollY;
    document.body.classList.add('nav-open');
    const dt = Math.round(document.querySelector('header.site').getBoundingClientRect().bottom);
    drawer.style.top = dt + 'px'; drawer.style.setProperty('--drawer-top', dt + 'px');
    drawer.classList.add('open'); burger.setAttribute('aria-expanded', 'true'); drawer.scrollTop = 0;
  }
  if (burger && drawer) {
    burger.addEventListener('click', () => { document.body.classList.contains('nav-open') ? closeNav() : openNav(); });
    window.addEventListener('resize', () => { if (window.innerWidth > 980) closeNav(); });
    drawer.addEventListener('click', e => { if (e.target.closest('a')) closeNav(); });
  }

  /* ---------- OZNÁMENÍ ---------- */
  const notice = document.getElementById('notice');
  if (notice) {
    try { if (sessionStorage.getItem('noticeClosed')) notice.classList.add('hidden'); } catch (e) {}
    document.getElementById('noticeClose').addEventListener('click', () => { notice.classList.add('hidden'); try { sessionStorage.setItem('noticeClosed', '1'); } catch (e) {} });
  }

  /* ---------- PŘED / PO ---------- */
  const ba = document.getElementById('ba');
  if (ba) {
    const r = ba.querySelector('input'), after = ba.querySelector('.after'), handle = ba.querySelector('.handle');
    const set = v => { after.style.clipPath = `inset(0 0 0 ${v}%)`; handle.style.left = v + '%'; };
    r.addEventListener('input', () => set(r.value)); set(50);
  }

  /* ---------- GALERIE ---------- */
  const gal = document.getElementById('gallery');
  if (gal) {
    document.querySelectorAll('[data-gal]').forEach(b => b.addEventListener('click', () => gal.scrollBy({ left: Number(b.dataset.gal) * 280, behavior: 'smooth' })));
    gal.tabIndex = 0;
    gal.addEventListener('keydown', e => { if (e.key === 'ArrowRight') gal.scrollBy({ left: 280, behavior: 'smooth' }); if (e.key === 'ArrowLeft') gal.scrollBy({ left: -280, behavior: 'smooth' }); });
  }

  /* ---------- KONTAKTNÍ FORMULÁŘ (FormSubmit) ---------- */
  const cForm = document.getElementById('contactForm');
  if (cForm) cForm.addEventListener('submit', async e => {
    e.preventDefault();
    const name = document.getElementById('cName'), mail = document.getElementById('cMail'), msg = document.getElementById('cMsg'), gdpr = document.getElementById('cGdpr');
    const ok = name.value.trim() && mail.validity.valid && mail.value && msg.value.trim() && gdpr.checked;
    document.getElementById('cErr').classList.toggle('show', !ok);
    if (!ok) return;
    const btn = document.getElementById('cSend'); btn.disabled = true; btn.textContent = 'Odesílám…';
    document.getElementById('cFail').classList.remove('show');
    try {
      const fd = new FormData(cForm);
      const body = {}; fd.forEach((v, k) => { body[k] = v; });
      const res = await fetch(cForm.action.replace('formsubmit.co/', 'formsubmit.co/ajax/'), { method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' }, body: JSON.stringify(body) });
      if (!res.ok) throw new Error('HTTP ' + res.status);
      document.getElementById('cDone').classList.add('show'); cForm.reset();
      document.getElementById('cDone').scrollIntoView({ behavior: 'smooth', block: 'center' });
    } catch (err) {
      document.getElementById('cFail').classList.add('show');
    }
    btn.disabled = false; btn.innerHTML = '<svg><use href="#i-mail"/></svg>Odeslat zprávu';
  });

  /* ---------- ZVÝRAZNĚNÍ AKTIVNÍ POLOŽKY V MENU (podstránky služeb) ---------- */
  const p = location.pathname;
  document.querySelectorAll('nav.main a').forEach(a => { if (a.getAttribute('href') === p) a.classList.add('active'); });
})();
