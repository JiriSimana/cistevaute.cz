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

  /* ---------- GOOGLE RECENZE ---------- */
  const rv = document.getElementById('reviews');
  if (rv) (async () => {
    const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
    const list = document.getElementById('revList');
    const fail = () => { document.getElementById('revCount').textContent = 'Hodnocení najdete na našem profilu Google.'; list.innerHTML = ''; };
    try {
      const ctrl = new AbortController(); const t = setTimeout(() => ctrl.abort(), 8000);
      const res = await fetch(rv.dataset.src, { signal: ctrl.signal }); clearTimeout(t);
      if (!res.ok) throw new Error(res.status);
      const d = await res.json();
      if (!d || !d.rating) throw new Error('empty');
      document.getElementById('revRating').textContent = String(d.rating).replace('.', ',');
      const full = Math.round(d.rating);
      document.getElementById('revStars').textContent = '★★★★★'.slice(0, full) + '☆☆☆☆☆'.slice(0, 5 - full);
      const n = d.count; document.getElementById('revCount').textContent = `${n} ${n === 1 ? 'recenze' : n < 5 ? 'recenze' : 'recenzí'} na Google`;
      if (d.writeUrl) document.getElementById('revWrite').href = d.writeUrl;
      if (d.reviewsUrl) document.getElementById('revAll').href = d.reviewsUrl;
      const items = (d.reviews || []).slice(0, 6);
      if (!items.length) { list.innerHTML = ''; return; }
      list.innerHTML = items.map(r => {
        const initials = esc((r.author || '?').trim().split(/\s+/).map(w => w[0]).join('').slice(0, 2).toUpperCase());
        const photo = r.photo && r.photo.startsWith('https://') ? `<img src="${esc(r.photo)}" alt="" loading="lazy" referrerpolicy="no-referrer" onerror="this.replaceWith(Object.assign(document.createElement('span'),{className:'rev-ini',textContent:'${initials}'}))">` : `<span class="rev-ini">${initials}</span>`;
        const long = r.text.length > 260;
        return `<article class="rev-card">
          <div class="rev-head">${photo}<div><b>${esc(r.author)}</b><small>${esc(r.when)} · Google</small></div><span class="rev-stars" aria-label="${r.rating} z 5">${'★'.repeat(r.rating)}</span></div>
          <p class="rev-text${long ? ' clamp' : ''}">${esc(r.text)}</p>
          ${long ? '<button type="button" class="rev-more">Celá recenze</button>' : ''}
        </article>`;
      }).join('');
      list.addEventListener('click', e => { const b = e.target.closest('.rev-more'); if (!b) return; b.previousElementSibling.classList.remove('clamp'); b.remove(); });
    } catch (e) { fail(); }
  })();

  /* ---------- ZVÝRAZNĚNÍ AKTIVNÍ POLOŽKY V MENU (podstránky služeb) ---------- */
  const p = location.pathname;
  document.querySelectorAll('nav.main a').forEach(a => { if (a.getAttribute('href') === p) a.classList.add('active'); });
})();
