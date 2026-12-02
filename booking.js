/* Čistě v autě – interní rezervační systém (V2)
   Úložiště: sdílená databáze artefaktu (claude.use("db")), fallback localStorage.
   V produkci se vrstva Store nahradí voláním backendu (REST API) – zbytek kódu zůstává. */
(function () {
  'use strict';
  const C = window.CVA; if (!C) return;
  const { PROGRAMS, ADDONS, state, fmt, fmtTime, byId } = C;
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const pad = n => String(n).padStart(2, '0');
  const mmToStr = m => `${Math.floor(m / 60)}:${pad(m % 60)}`;
  const isoDate = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
  const parseISO = s => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); };
  const czDate = s => parseISO(s).toLocaleDateString('cs-CZ', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
  const DOW = ['Neděle', 'Pondělí', 'Úterý', 'Středa', 'Čtvrtek', 'Pátek', 'Sobota'];
  const VEH = { sedan: 'Osobní auto', suv: 'SUV / MPV', van: 'Dodávka' };
  const STATUS = { new: 'Čeká na potvrzení', confirmed: 'Potvrzeno', done: 'Hotovo', cancelled: 'Zrušeno' };

  const DEFAULT_SETTINGS = {
    capacity: 1, step: 30, leadDays: 1, pin: '1234',
    // minuty od půlnoci; null = zavřeno. So = jen po domluvě → online 8–14
    hours: { 1: [450, 960], 2: [450, 960], 3: [450, 960], 4: [450, 960], 5: [450, 960], 6: [480, 840], 0: null },
    blocked: ['2026-12-22..2027-01-02']
  };

  /* ---------- STORE ---------- */
  const Store = {
    mode: 'local', db: null, bookings: [], settings: { ...DEFAULT_SETTINGS }, listeners: [],
    async init() {
      try {
        const db = window.claude && await Promise.race([window.claude.use('db'), new Promise(r => setTimeout(() => r(null), 4000))]);
        if (db) {
          this.db = db; this.mode = 'db';
          db.collection('bookings').onSnapshot(snap => {
            const rows = []; snap.forEach(d => rows.push({ id: d.id, ...d.data() }));
            this.bookings = rows; this.emit();
          });
          db.doc('settings/main').onSnapshot(d => { if (d.exists) this.settings = { ...DEFAULT_SETTINGS, ...d.data() }; this.emit(); });
          return;
        }
      } catch (e) { /* fallback */ }
      try {
        this.bookings = JSON.parse(localStorage.getItem('cva_bookings') || '[]');
        this.settings = { ...DEFAULT_SETTINGS, ...JSON.parse(localStorage.getItem('cva_settings') || '{}') };
      } catch (e) {}
      this.emit();
    },
    onChange(fn) { this.listeners.push(fn); },
    emit() { this.listeners.forEach(f => { try { f(); } catch (e) { console.error(e); } }); },
    persistLocal() { try { localStorage.setItem('cva_bookings', JSON.stringify(this.bookings)); localStorage.setItem('cva_settings', JSON.stringify(this.settings)); } catch (e) {} },
    async add(b) {
      if (this.mode === 'db') { await this.db.collection('bookings').doc(b.id).set(b); return; }
      this.bookings.push(b); this.persistLocal(); this.emit();
    },
    async update(id, patch) {
      if (this.mode === 'db') { await this.db.doc('bookings/' + id).update(patch); return; }
      const b = this.bookings.find(x => x.id === id); if (b) Object.assign(b, patch); this.persistLocal(); this.emit();
    },
    async remove(id) {
      if (this.mode === 'db') { await this.db.doc('bookings/' + id).delete(); return; }
      this.bookings = this.bookings.filter(x => x.id !== id); this.persistLocal(); this.emit();
    },
    async saveSettings(s) {
      this.settings = { ...this.settings, ...s };
      if (this.mode === 'db') { await this.db.doc('settings/main').set(this.settings); return; }
      this.persistLocal(); this.emit();
    }
  };

  /* ---------- KAPACITA ---------- */
  function blockedSet() {
    const set = new Set();
    (Store.settings.blocked || []).forEach(x => {
      x = String(x).trim(); if (!x) return;
      if (x.includes('..')) { const [a, b] = x.split('..'); let d = parseISO(a.trim()); const e = parseISO(b.trim()); while (d <= e) { set.add(isoDate(d)); d.setDate(d.getDate() + 1); } }
      else set.add(x);
    });
    return set;
  }
  function openHours(dateStr) {
    if (blockedSet().has(dateStr)) return null;
    const h = Store.settings.hours[parseISO(dateStr).getDay()];
    return h || null;
  }
  function activeOn(dateStr, exceptId) { return Store.bookings.filter(b => b.date === dateStr && b.status !== 'cancelled' && b.id !== exceptId); }
  function freeStarts(dateStr, dur) {
    const h = openHours(dateStr); if (!h) return [];
    const step = Number(Store.settings.step) || 30, cap = Number(Store.settings.capacity) || 1;
    const rows = activeOn(dateStr); const out = [];
    for (let s = h[0]; s + dur <= h[1]; s += step) {
      const overlap = rows.filter(b => b.start < s + dur && s < b.start + b.dur).length;
      if (overlap < cap) out.push(s);
    }
    return out;
  }
  function minDate() { const d = new Date(); d.setHours(0, 0, 0, 0); d.setDate(d.getDate() + (Number(Store.settings.leadDays) || 0)); return d; }

  /* ---------- ZÁKAZNICKÝ FLOW ---------- */
  const B = { step: 1, date: null, start: null, month: null };
  const $ = id => document.getElementById(id);

  function totalDur() { return C.selection().time; }
  function showStep(n) {
    B.step = n;
    document.querySelectorAll('.bstep').forEach(el => { el.hidden = Number(el.dataset.bstep) !== n; });
    document.querySelectorAll('#stepper li').forEach(li => { const k = Number(li.dataset.step); li.classList.toggle('on', k === n); li.classList.toggle('past', k < n); });
    if (n === 2) renderCal();
    window.scrollTo({ top: document.getElementById('stepper').getBoundingClientRect().top + window.scrollY - 90, behavior: 'smooth' });
  }
  function renderWhen() {
    const el = $('sumWhen'); if (!el) return;
    if (B.date && B.start != null) el.innerHTML = `<b>${esc(czDate(B.date))}</b><br>přistavení v ${mmToStr(B.start)}, hotovo cca ${mmToStr(B.start + totalDur())}`;
    else el.innerHTML = '<span style="color:var(--muted)">Termín zatím nevybrán</span>';
  }

  function renderCal() {
    const dur = totalDur(); const min = minDate();
    if (!B.month) B.month = new Date(min.getFullYear(), min.getMonth(), 1);
    const m = B.month; const title = m.toLocaleDateString('cs-CZ', { month: 'long', year: 'numeric' });
    $('calTitle').textContent = title.charAt(0).toUpperCase() + title.slice(1);
    const first = new Date(m.getFullYear(), m.getMonth(), 1); const offset = (first.getDay() + 6) % 7;
    const days = new Date(m.getFullYear(), m.getMonth() + 1, 0).getDate();
    const max = new Date(min); max.setDate(max.getDate() + 90);
    let html = '';
    for (let i = 0; i < offset; i++) html += '<span class="cal-empty"></span>';
    for (let d = 1; d <= days; d++) {
      const dt = new Date(m.getFullYear(), m.getMonth(), d); const ds = isoDate(dt);
      let cls = 'closed', label = '';
      if (dt >= min && dt <= max) {
        const h = openHours(ds);
        if (h) { const n = freeStarts(ds, dur).length; const total = Math.max(1, Math.floor((h[1] - h[0] - dur) / (Store.settings.step || 30)) + 1); cls = n === 0 ? 'full' : (n <= Math.max(2, total * 0.3) ? 'few' : 'free'); label = n ? `${n} ${n === 1 ? 'termín' : n < 5 ? 'termíny' : 'termínů'}` : 'obsazeno'; }
        else label = 'zavřeno';
      }
      const dis = cls === 'closed' || cls === 'full';
      html += `<button type="button" class="cal-day ${cls}${B.date === ds ? ' sel' : ''}" data-date="${ds}" ${dis ? 'disabled' : ''}><b>${d}</b><small>${label}</small></button>`;
    }
    $('cal').innerHTML = html;
    $('calPrev').disabled = m <= new Date(min.getFullYear(), min.getMonth(), 1);
    $('calNext').disabled = m >= new Date(max.getFullYear(), max.getMonth(), 1);
    renderSlots();
  }
  function renderSlots() {
    const box = $('slotBox'); if (!B.date) { box.hidden = true; return; }
    const dur = totalDur(); const starts = freeStarts(B.date, dur); const h = openHours(B.date);
    box.hidden = false;
    $('slotTitle').textContent = czDate(B.date).replace(/^./, c => c.toUpperCase());
    $('slotHint').textContent = h ? `Otevřeno ${mmToStr(h[0])}–${mmToStr(h[1])}. Vaše čištění zabere ${fmtTime(dur)}, zobrazujeme jen časy, kdy ho stihneme dokončit.` : '';
    if (B.start != null && !starts.includes(B.start)) B.start = null;
    $('slots').innerHTML = starts.length ? starts.map(s => `<label><input type="radio" name="bt" value="${s}"${B.start === s ? ' checked' : ''}><span>${mmToStr(s)}</span></label>`).join('') : '<p style="color:var(--muted)">Pro tento den už nemáme volný termín. Zkuste jiný den.</p>';
    renderWhen();
  }

  function genCode() { const a = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'; let s = ''; for (let i = 0; i < 6; i++) s += a[Math.floor(Math.random() * a.length)]; return 'CVA-' + s; }

  async function submitBooking(e) {
    e.preventDefault();
    const name = $('bName').value.trim(), phone = $('bPhone').value.trim(), mail = $('bMail');
    const ok = name && phone.replace(/\D/g, '').length >= 9 && mail.validity.valid && mail.value && $('bGdpr').checked;
    $('bErr3').classList.toggle('show', !ok); if (!ok) return;
    const dur = totalDur();
    if (!freeStarts(B.date, dur).includes(B.start)) { B.start = null; showStep(2); $('bErr2').textContent = 'Tento termín byl mezitím obsazen – vyberte prosím jiný.'; $('bErr2').classList.add('show'); return; }
    const sel = C.selection();
    const b = {
      id: 'b' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6), code: genCode(), created: new Date().toISOString(),
      date: B.date, start: B.start, dur, vehicle: state.vehicleLabel || state.vehicle,
      program: state.program === 'none' ? null : state.program, addons: [...state.addons], price: sel.total,
      name, phone, email: mail.value.trim(), plate: $('bPlate').value.trim(), pickup: $('bPickup').checked, note: $('bNote').value.trim(), status: 'new'
    };
    const btn = e.target.querySelector('[type=submit]'); btn.disabled = true; btn.textContent = 'Ukládám…';
    try { await Store.add(b); } catch (err) { btn.disabled = false; btn.textContent = 'Závazně rezervovat'; $('bErr3').textContent = 'Rezervaci se nepodařilo uložit. Zkuste to znovu nebo zavolejte 774 446 477.'; $('bErr3').classList.add('show'); return; }
    btn.disabled = false; btn.innerHTML = '<svg><use href="#i-cal"/></svg>Závazně rezervovat';
    $('doneCode').textContent = b.code;
    $('doneText').textContent = `${b.name}, těšíme se na vás ${czDate(b.date)} v ${mmToStr(b.start)}. Potvrzení posíláme na ${b.email}.`;
    $('doneList').innerHTML = bookingLines(b).map(([k, v]) => `<li><span>${esc(k)}</span><span>${esc(v)}</span></li>`).join('');
    showStep(4);
  }
  function bookingLines(b) {
    const items = [b.program && byId(b.program).name, ...b.addons.map(a => 'Program ' + byId(a).name)].filter(Boolean).join(', ');
    return [['Termín', `${parseISO(b.date).toLocaleDateString('cs-CZ')} ${mmToStr(b.start)}–${mmToStr(b.start + b.dur)}`], ['Vozidlo', VEH[b.vehicle] || b.vehicle], ['Služby', items || '—'], ['Cena', fmt(b.price)], ['Vyzvednutí', b.pickup ? 'ano, zavoláme' : 'ne'], ['Stav', STATUS[b.status]]];
  }
  function resetFlow() { B.date = null; B.start = null; $('bookForm').reset(); document.querySelectorAll('.err').forEach(x => x.classList.remove('show')); renderWhen(); showStep(1); }

  function initFlow() {
    if (!$('stepper')) return;
    document.addEventListener('click', e => {
      const n = e.target.closest('[data-next]'); if (!n) return;
      const to = Number(n.dataset.next);
      if (to === 2 && B.step === 1) { if (!C.selection().items.length) { $('bErr1').classList.add('show'); return; } $('bErr1').classList.remove('show'); }
      if (to === 3 && B.step === 2) { if (!B.date || B.start == null) { $('bErr2').textContent = 'Vyberte den a čas přistavení.'; $('bErr2').classList.add('show'); return; } $('bErr2').classList.remove('show'); }
      showStep(to);
    });
    $('cal').addEventListener('click', e => { const d = e.target.closest('.cal-day'); if (!d || d.disabled) return; B.date = d.dataset.date; B.start = null; renderCal(); });
    $('calPrev').addEventListener('click', () => { B.month = new Date(B.month.getFullYear(), B.month.getMonth() - 1, 1); renderCal(); });
    $('calNext').addEventListener('click', () => { B.month = new Date(B.month.getFullYear(), B.month.getMonth() + 1, 1); renderCal(); });
    $('slots').addEventListener('change', e => { if (e.target.name === 'bt') { B.start = Number(e.target.value); renderWhen(); } });
    $('bookForm').addEventListener('submit', submitBooking);
    $('bookAgain').addEventListener('click', resetFlow);
    document.addEventListener('change', e => { if (['bv', 'bp', 'ba', 'cv', 'cp', 'ca'].includes(e.target.name)) { if (B.step === 2) renderCal(); renderWhen(); } });
    Store.onChange(() => { if (B.step === 2 && document.querySelector('[data-view="objednavka"]').classList.contains('active')) renderCal(); });
    renderWhen();
  }

  /* ---------- MOJE REZERVACE ---------- */
  function initLookup() {
    const f = $('lookupForm'); if (!f) return;
    const norm = p => p.replace(/\D/g, '').slice(-9);
    f.addEventListener('submit', e => {
      e.preventDefault();
      const code = $('lCode').value.trim().toUpperCase(), ph = norm($('lPhone').value);
      const b = Store.bookings.find(x => x.code === code && norm(x.phone) === ph);
      $('lErr').classList.toggle('show', !b); $('lookupResult').innerHTML = '';
      if (!b) return;
      const startAt = parseISO(b.date); startAt.setMinutes(b.start);
      const canCancel = b.status !== 'cancelled' && b.status !== 'done' && (startAt - Date.now()) > 24 * 3600e3;
      $('lookupResult').innerHTML = `<div class="aside-box"><h3>Rezervace ${esc(b.code)} <span class="badge ${b.status}">${STATUS[b.status]}</span></h3><ul class="done-list">${bookingLines(b).map(([k, v]) => `<li><span>${esc(k)}</span><span>${esc(v)}</span></li>`).join('')}</ul>${canCancel ? `<button type="button" class="btn btn-ghost btn-sm" id="cancelMine" style="margin-top:14px">Zrušit rezervaci</button>` : (b.status === 'cancelled' ? '' : '<p style="font-size:.9rem;color:var(--muted);margin:12px 0 0">Zrušení online je možné nejpozději 24 h před termínem – zavolejte nám prosím na 774 446 477.</p>')}</div>`;
      const cb = $('cancelMine'); if (cb) cb.addEventListener('click', async () => { cb.disabled = true; await Store.update(b.id, { status: 'cancelled', cancelledAt: new Date().toISOString() }); f.requestSubmit(); });
    });
  }

  /* ---------- ADMIN ---------- */
  const A = { authed: false, tab: 'list', day: isoDate(new Date()) };
  function initAdmin() {
    const login = $('adminLogin'); if (!login) return;
    try { A.authed = sessionStorage.getItem('cva_admin') === '1'; } catch (e) {}
    login.addEventListener('submit', e => { e.preventDefault(); if ($('aPin').value === String(Store.settings.pin)) { A.authed = true; try { sessionStorage.setItem('cva_admin', '1'); } catch (x) {} $('aErr').classList.remove('show'); renderAdmin(); } else $('aErr').classList.add('show'); });
    document.querySelectorAll('[data-atab]').forEach(b => { if (b.tagName === 'BUTTON') b.addEventListener('click', () => { A.tab = b.dataset.atab; renderAdmin(); }); });
    ['fPast', 'fCancelled'].forEach(id => $(id).addEventListener('change', renderAdminList));
    $('fSearch').addEventListener('input', renderAdminList);
    $('dayPick').value = A.day; $('dayPick').addEventListener('change', () => { A.day = $('dayPick').value; renderTimeline(); });
    $('exportCsv').addEventListener('click', async () => {
      const rows = [['Kód', 'Datum', 'Od', 'Do', 'Jméno', 'Telefon', 'E-mail', 'SPZ', 'Vozidlo', 'Služby', 'Cena', 'Vyzvednutí', 'Poznámka', 'Stav']];
      sorted().forEach(b => rows.push([b.code, b.date, mmToStr(b.start), mmToStr(b.start + b.dur), b.name, b.phone, b.email, b.plate, VEH[b.vehicle], bookingLines(b)[2][1], b.price, b.pickup ? 'ano' : 'ne', b.note, STATUS[b.status]]));
      const csv = rows.map(r => r.map(x => '"' + String(x ?? '').replace(/"/g, '""') + '"').join(';')).join('\n');
      try { await navigator.clipboard.writeText(csv); $('exportCsv').textContent = 'Zkopírováno'; setTimeout(() => $('exportCsv').textContent = 'Kopírovat CSV', 1500); } catch (e) { $('exportCsv').textContent = 'Kopírování se nezdařilo'; }
    });
    $('settingsForm').addEventListener('submit', async e => {
      e.preventDefault();
      const hours = {};
      document.querySelectorAll('#hoursGrid [data-dow]').forEach(r => { const d = r.dataset.dow; const on = r.querySelector('input[type=checkbox]').checked; const [a, b] = [...r.querySelectorAll('input[type=time]')].map(i => i.value); hours[d] = on && a && b ? [toMin(a), toMin(b)] : null; });
      await Store.saveSettings({ capacity: Number($('sCap').value) || 1, step: Number($('sStep').value) || 30, leadDays: Number($('sLead').value) || 0, pin: $('sPin').value.trim() || '1234', hours, blocked: $('sBlocked').value.split('\n').map(x => x.trim()).filter(Boolean) });
      $('sSaved').textContent = 'Uloženo ' + new Date().toLocaleTimeString('cs-CZ'); renderAdmin();
    });
    $('seedDemo').addEventListener('click', seedDemo);
    $('clearDemo').addEventListener('click', async () => { for (const b of Store.bookings.filter(x => x.demo)) await Store.remove(b.id); });
    document.addEventListener('click', async e => {
      const b = e.target.closest('[data-act]'); if (!b) return;
      const { act, id } = b.dataset;
      if (act === 'del') { if (!b.dataset.sure) { b.dataset.sure = '1'; b.textContent = 'Opravdu smazat?'; return; } await Store.remove(id); return; }
      await Store.update(id, { status: act });
    });
    Store.onChange(() => { if (A.authed) renderAdmin(); });
    renderAdmin();
  }
  const toMin = t => { const [h, m] = t.split(':').map(Number); return h * 60 + m; };
  const toTime = m => `${pad(Math.floor(m / 60))}:${pad(m % 60)}`;
  function sorted() { return [...Store.bookings].sort((a, b) => (a.date + pad(a.start / 60 | 0) + pad(a.start % 60)).localeCompare(b.date + pad(b.start / 60 | 0) + pad(b.start % 60))); }

  function renderAdmin() {
    const panel = $('adminPanel'); if (!panel) return;
    $('adminLogin').hidden = A.authed; panel.hidden = !A.authed; if (!A.authed) return;
    document.querySelectorAll('.admin-tabs button').forEach(b => b.classList.toggle('on', b.dataset.atab === A.tab));
    document.querySelectorAll('.atab').forEach(t => t.hidden = t.dataset.atab !== A.tab);
    const today = isoDate(new Date()); const act = Store.bookings.filter(b => b.status !== 'cancelled');
    const wk = new Date(); wk.setDate(wk.getDate() + 7); const wks = isoDate(wk);
    const k = [['Dnes', act.filter(b => b.date === today).length], ['Příštích 7 dní', act.filter(b => b.date >= today && b.date <= wks).length], ['Čeká na potvrzení', act.filter(b => b.status === 'new' && b.date >= today).length], ['Tržby tento měsíc', fmt(act.filter(b => b.date.slice(0, 7) === today.slice(0, 7) && b.status !== 'cancelled').reduce((s, b) => s + b.price, 0))]];
    $('kpis').innerHTML = k.map(([l, v]) => `<div><b>${esc(v)}</b><span>${esc(l)}</span></div>`).join('');
    $('storeInfo').textContent = Store.mode === 'db' ? 'Úložiště: sdílená databáze – rezervace vidí všichni s přístupem k webu v reálném čase.' : 'Úložiště: ukázkový režim v tomto prohlížeči (v ostré verzi databáze na serveru).';
    if (A.tab === 'list') renderAdminList();
    if (A.tab === 'day') renderTimeline();
    if (A.tab === 'settings') renderSettings();
  }
  function card(b) {
    const items = bookingLines(b)[2][1];
    const acts = [];
    if (b.status === 'new') acts.push(['confirmed', 'Potvrdit', 'btn-primary']);
    if (b.status === 'confirmed') acts.push(['done', 'Hotovo', 'btn-primary']);
    if (b.status !== 'cancelled' && b.status !== 'done') acts.push(['cancelled', 'Zrušit', 'btn-ghost']);
    if (b.status === 'cancelled') acts.push(['new', 'Obnovit', 'btn-ghost']);
    acts.push(['del', 'Smazat', 'btn-ghost']);
    return `<article class="bcard ${b.status}">
      <div class="bcard-time"><b>${mmToStr(b.start)}</b><small>– ${mmToStr(b.start + b.dur)}</small></div>
      <div class="bcard-body">
        <div class="bcard-head"><b>${esc(b.name)}</b> <span class="badge ${b.status}">${STATUS[b.status]}</span>${b.demo ? ' <span class="badge demo">ukázka</span>' : ''}${b.pickup ? ' <span class="badge pickup">vyzvednout</span>' : ''}</div>
        <div class="bcard-meta">${esc(VEH[b.vehicle] || b.vehicle)}${b.plate ? ' · ' + esc(b.plate) : ''} · ${esc(items)} · <b>${fmt(b.price)}</b></div>
        <div class="bcard-meta"><a href="tel:${esc(b.phone)}">${esc(b.phone)}</a> · <a href="mailto:${esc(b.email)}">${esc(b.email)}</a> · ${esc(b.code)}</div>
        ${b.note ? `<div class="bcard-note">${esc(b.note)}</div>` : ''}
      </div>
      <div class="bcard-acts">${acts.map(([a, l, c]) => `<button type="button" class="btn btn-sm ${c}" data-act="${a}" data-id="${b.id}">${l}</button>`).join('')}</div>
    </article>`;
  }
  function renderAdminList() {
    const today = isoDate(new Date()); const q = $('fSearch').value.trim().toLowerCase();
    let rows = sorted().filter(b => ($('fPast').checked || b.date >= today) && ($('fCancelled').checked || b.status !== 'cancelled'));
    if (q) rows = rows.filter(b => [b.name, b.phone, b.email, b.plate, b.code, b.note].join(' ').toLowerCase().includes(q));
    if (!rows.length) { $('adminList').innerHTML = '<div class="rev-slot"><b>Žádné rezervace</b><span>Nové rezervace z webu se zde objeví okamžitě. Pro prezentaci můžete v Nastavení vložit ukázková data.</span></div>'; return; }
    let html = '', last = '';
    rows.forEach(b => { if (b.date !== last) { last = b.date; html += `<h3 class="day-h">${esc(czDate(b.date))}${b.date === today ? ' <span class="badge confirmed">dnes</span>' : ''}</h3>`; } html += card(b); });
    $('adminList').innerHTML = html;
  }
  function renderTimeline() {
    const h = openHours(A.day); const rows = activeOn(A.day).sort((a, b) => a.start - b.start);
    const cap = Number(Store.settings.capacity) || 1;
    $('dayInfo').textContent = h ? `${DOW[parseISO(A.day).getDay()]} · otevřeno ${mmToStr(h[0])}–${mmToStr(h[1])} · ${rows.length} rezervací · ${cap} ${cap === 1 ? 'stání' : 'stání'}` : 'Zavřeno';
    if (!h) { $('timeline').innerHTML = ''; return; }
    const span = h[1] - h[0];
    // přiřazení do lanes
    const lanes = []; rows.forEach(b => { let i = lanes.findIndex(l => l.every(x => x.start + x.dur <= b.start || b.start + b.dur <= x.start)); if (i < 0) { lanes.push([]); i = lanes.length - 1; } lanes[i].push(b); b._lane = i; });
    let ticks = ''; for (let t = h[0]; t <= h[1]; t += 60) ticks += `<span style="left:${(t - h[0]) / span * 100}%">${mmToStr(t)}</span>`;
    const laneCount = Math.max(cap, lanes.length);
    let bars = '';
    for (let i = 0; i < laneCount; i++) {
      bars += `<div class="lane"><span class="lane-l">Stání ${i + 1}</span>${(lanes[i] || []).map(b => `<div class="bar ${b.status}" style="left:${(b.start - h[0]) / span * 100}%;width:${b.dur / span * 100}%" title="${esc(b.name)} ${mmToStr(b.start)}–${mmToStr(b.start + b.dur)}"><b>${esc(b.name)}</b><small>${mmToStr(b.start)}–${mmToStr(b.start + b.dur)} · ${esc(VEH[b.vehicle] || '')}</small></div>`).join('')}</div>`;
    }
    $('timeline').innerHTML = `<div class="ticks">${ticks}</div>${bars}` + (rows.length ? `<div style="margin-top:22px">${rows.map(card).join('')}</div>` : '<p style="color:var(--muted);margin-top:14px">Tento den zatím nemá žádnou rezervaci.</p>');
  }
  function renderSettings() {
    const s = Store.settings;
    $('sCap').value = s.capacity; $('sStep').value = s.step; $('sLead').value = s.leadDays; $('sPin').value = s.pin; $('sBlocked').value = (s.blocked || []).join('\n');
    $('hoursGrid').innerHTML = [1, 2, 3, 4, 5, 6, 0].map(d => { const h = s.hours[d]; return `<div class="hrow" data-dow="${d}"><label class="check" style="align-items:center;min-width:120px"><input type="checkbox" ${h ? 'checked' : ''}><span>${DOW[d]}</span></label><input type="time" value="${h ? toTime(h[0]) : '07:30'}" ${h ? '' : 'disabled'}><span>–</span><input type="time" value="${h ? toTime(h[1]) : '16:00'}" ${h ? '' : 'disabled'}></div>`; }).join('');
    $('hoursGrid').querySelectorAll('input[type=checkbox]').forEach(c => c.addEventListener('change', () => c.closest('.hrow').querySelectorAll('input[type=time]').forEach(i => i.disabled = !c.checked)));
  }
  async function seedDemo() {
    const names = [['Petr Novák', '777 101 202', 'sedan', 'jednicka', ['ozon'], '2AB 1234'], ['Jana Svobodová', '608 303 404', 'suv', 'dvojka', [], '5P9 8877'], ['Tomáš Dvořák', '603 505 606', 'sedan', null, ['tepovani', 'sklo'], ''], ['Lucie Králová', '725 707 808', 'van', 'jednicka', ['klimatizace'], '1PA 4455'], ['Martin Černý', '737 909 010', 'sedan', 'dvojka', ['mezidverni'], '']];
    const min = minDate(); let i = 0;
    for (let off = 0; off < 10 && i < names.length; off++) {
      const d = new Date(min); d.setDate(d.getDate() + off); const ds = isoDate(d);
      const [name, phone, vehicle, program, addons, plate] = names[i];
      const priceV = vehicle === 'sedan' ? 'sedan' : 'suv';
      const dur = (program ? byId(program).time : 0) + addons.reduce((s, a) => s + byId(a).time, 0);
      const price = (program ? byId(program).price[priceV] : 0) + addons.reduce((s, a) => s + byId(a).price[priceV], 0);
      const st = freeStarts(ds, dur); if (!st.length) continue;
      await Store.add({ id: 'demo' + Date.now().toString(36) + i, code: genCode(), created: new Date().toISOString(), date: ds, start: st[Math.min(i, st.length - 1)], dur, vehicle, program, addons, price, name, phone, email: 'ukazka' + i + '@example.com', plate, pickup: i === 3, note: i === 1 ? 'Auto po psovi, hodně chlupů vzadu.' : '', status: i % 2 ? 'confirmed' : 'new', demo: true });
      i++;
    }
  }

  /* ---------- INIT ---------- */
  initFlow(); initLookup(); initAdmin();
  Store.init();
})();
