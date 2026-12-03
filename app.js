/* Čistě v autě – návrh nového webu (Ascendio) */
(function () {
  'use strict';

  /* ---------- DATA ---------- */
  const PROGRAMS = [
    {
      id: 'jednicka', name: 'Program Jednička', short: 'Jednička', tag: 'Pravidelná údržba',
      img: 'img/program-jednicka.jpg', time: 60,
      price: { sedan: 957, suv: 1197 },
      desc: 'Základní čištění interiéru pro běžně znečištěná auta. Ideální jako pravidelná péče jednou za pár měsíců.',
      includes: [
        'Kompletní vysátí interiéru (koberce, sedačky) a zavazadlového prostoru',
        'Čištění koberečků',
        'Umytí a vyleštění čelního skla zvenku i zevnitř',
        'Vyčištění plastů, palubní desky a kůže',
        'Ošetření povrchů a provonění interiéru'
      ],
      forWho: 'Pro auta, která chcete udržovat v kondici: rodinné vozy po běžném provozu, služební auta, vůz před víkendovým výletem.',
      combine: ['ozon', 'klimatizace', 'tepovani']
    },
    {
      id: 'dvojka', name: 'Program Dvojka', short: 'Dvojka', tag: 'Hloubkové čištění', featured: true,
      img: 'img/program-dvojka.jpg', time: 180,
      price: { sedan: 2857, suv: 3177 },
      desc: 'Hloubkové čištění silně znečištěného interiéru. Doporučeno po delším provozu, se zvířaty, dětmi, před prodejem nebo po práci v náročném prostředí.',
      includes: [
        'Vše z programu Jednička',
        'Důkladné vysátí interiéru a zavazadlového prostoru',
        'Tepování – hloubkové čištění čalouněných sedaček',
        'Umytí a vyleštění vnitřní i vnější strany všech skel a obou zpětných zrcátek',
        'Vyčištění plastů a kůže',
        'Vyčištění vnitřní strany všech dveří',
        'Provonění profesionální vůní'
      ],
      forWho: 'Když má auto vypadat jako nové: před prodejem, po psovi nebo dětech, po zimě, nebo když si na skvrny na sedačkách už netroufáte sami.',
      combine: ['ozon', 'mezidverni', 'nadrz']
    }
  ];

  const ADDONS = [
    { id: 'tepovani', name: 'Tepování', img: 'img/tepovani.jpg', time: 60, price: { sedan: 957, suv: 1197 },
      desc: 'Hloubkové čištění sedaček, koberečků a bezpečnostních pásů. Při silném znečištění nebo jako prevence.',
      includes: ['Tepování všech sedaček', 'Tepování koberečků a podlahy', 'Čištění bezpečnostních pásů', 'Odstranění skvrn a nečistot (jehličí, chlupy, bláto, pyl atd.)'],
      forWho: 'Skvrny od kávy, dětská sedačka po létě, chlupy od psa v čalounění.' },
    { id: 'dvere', name: 'Dveře', img: 'img/dvere.jpg', time: 30, price: { sedan: 547, suv: 717 },
      desc: 'Detailní čištění vnitřních stran všech dveří, madel a kapsiček, včetně impregnace a ochrany materiálů.',
      includes: ['Vnitřní strany všech dveří', 'Madla, kapsy a odkládací prostory', 'Impregnace a ochrana plastů a kůže'],
      forWho: 'Kapsy ve dveřích bývají nejzapomenutější místo v autě – drobky, účtenky, rozlité pití.' },
    { id: 'mezidverni', name: 'Mezidveřní prostory', img: 'img/mezidverni.jpg', time: 30, price: { sedan: 737, suv: 917 },
      desc: 'Parní čištění těsnění, pantů a skrytých míst mezi dveřmi – odstranění mastnoty, prachu a usazenin, impregnace gumového těsnění.',
      includes: ['Parní čištění prahů a pantů', 'Vyčištění těsnění dveří', 'Impregnace gumového těsnění (nepřimrzá v zimě)'],
      forWho: 'Před prodejem auta a před zimou – ošetřené těsnění nepřimrzá a déle vydrží.' },
    { id: 'plasty', name: 'Plasty, kůže, prahy', img: 'img/plasty.jpg', time: 60, price: { sedan: 957, suv: 1197 },
      desc: 'Péče o povrchy interiéru: vyčištění, ošetření a impregnace plastových a kožených částí.',
      includes: ['Čištění a ošetření palubní desky a plastů', 'Čištění kůže přípravkem s lanolinem', 'Impregnace proti vysychání a otěru', 'Čištění prahů'],
      forWho: 'Kožená sedadla, která ztrácejí lesk, nebo plasty vybledlé sluncem.' },
    { id: 'znecisteny', name: 'Znečištěný interiér', img: 'img/znecisteny.jpg', time: 60, price: { sedan: 957, suv: 1197 },
      desc: 'Důkladné odstranění nečistot při nadměrném znečištění – jehličí, chlupy, bláto, piliny, pyl.',
      includes: ['Odstranění hrubých nečistot', 'Vysátí speciálními nástavci (chlupy, jehličí)', 'Vyčištění zavazadlového prostoru'],
      forWho: 'Po stromečku, po stěhování, po psovi nebo po stavbě.' },
    { id: 'sklo', name: 'Sklo a zrcátka', img: 'img/sklo.jpg', time: 30, price: { sedan: 737, suv: 917 },
      desc: 'Profesionální ruční mytí a leštění všech skel a zrcátek – vnitřních i vnějších, beze šmouh.',
      includes: ['Všechna skla zevnitř i zvenku', 'Obě zpětná zrcátka', 'Ekologický saponát a leštění beze šmouh'],
      forWho: 'Před zimou a před dlouhou cestou – čisté sklo znamená bezpečný výhled.' },
    { id: 'ozon', name: 'Ozón', img: 'img/ozon.jpg', time: 30, price: { sedan: 317, suv: 477 },
      desc: 'Odstranění zápachů, bakterií, virů a alergenů z interiéru ozónovou dezinfekcí. Ideální pro alergiky nebo po převozu zvířat.',
      includes: ['Ozónová dezinfekce celého interiéru', 'Odstranění zápachu kouře, zvířat i zatuchliny', 'Likvidace plísní, bakterií a virů'],
      forWho: 'Alergici a astmatici, auto po kuřákovi, ojetina z bazaru, auto po psovi.' },
    { id: 'klimatizace', name: 'Klimatizace', img: 'img/klimatizace.jpg', time: 45, price: { sedan: 547, suv: 717 },
      desc: 'Vyčištění klimatizace ozónem – eliminuje bakterie, plísně a zápach z výdechů.',
      includes: ['Ozónové vyčištění klimatizačního okruhu', 'Odstranění zápachu z výdechů', 'Doporučeno 1× ročně, nejlépe na jaře'],
      forWho: 'Když po zapnutí klimatizace cítíte zatuchlinu.' },
    { id: 'nadrz', name: 'Palivová nádrž', img: 'img/nadrz.jpg', time: 15, price: { sedan: 357, suv: 507 },
      desc: 'Parní čištění hrdla nádrže pro hygienu a bezpečnost – odstranění usazenin, zápachu a nečistot.',
      includes: ['Parní čištění hrdla a víčka nádrže', 'Odstranění usazenin a zápachu paliva'],
      forWho: 'Detail, který ocení každý, kdo tankuje sám.' }
  ];

  const FAQ = [
    ['Jak dlouho čištění trvá?', 'Program Jednička zabere zhruba hodinu, Dvojka asi tři hodiny. Doplňkové programy přidávají 15–60 minut. Přesný čas vidíte v kalkulačce i při rezervaci.'],
    ['Musím auto před příjezdem vyklidit?', 'Ano, prosíme o vyklizení osobních věcí z interiéru. Pokud bychom vyklízeli my, prodlužuje to práci a účtujeme poplatek za čas navíc.'],
    ['Můžete auto vyzvednout a přivézt zpět?', 'Ano. Do poznámky v rezervaci napište, že chcete auto vyzvednout – zavoláme vám a domluvíme čas, místo a cenu podle vzdálenosti.'],
    ['Máte otevřeno i v sobotu nebo večer?', 'Po předchozí domluvě ano: v pracovní dny 16–20 hodin a v sobotu 8–14 hodin. Zavolejte na 774 446 477.'],
    ['Jak mohu zaplatit?', 'Hotově, platební kartou a nově také CCS kartou. Platí se až po čištění na místě.'],
    ['Je ozón bezpečný pro alergiky a děti?', 'Ano. Ozónová dezinfekce ničí plísně, bakterie, viry a alergeny a po vyvětrání v autě nic nezůstává. Právě pro alergiky a astmatiky ji doporučujeme.'],
    ['Co když má auto speciální znečištění?', 'Zvířecí chlupy, bláto, piliny nebo skvrny zvládneme – jen prosíme, dejte nám o tom vědět předem v poznámce nebo telefonicky, ať vyhradíme dost času.']
  ];

  const fmt = n => n.toLocaleString('cs-CZ') + ' Kč';
  const fmtTime = m => m >= 60 ? (m % 60 ? `${Math.floor(m/60)} h ${m%60} min` : `${m/60} h`) : `${m} min`;
  const byId = id => PROGRAMS.find(p => p.id === id) || ADDONS.find(a => a.id === id);
  const svg = id => `<svg><use href="#${id}"/></svg>`;

  /* ---------- STATE (sdílený mezi kalkulačkou a rezervací) ---------- */
  const state = { vehicle: 'sedan', program: 'jednicka', addons: new Set() };

  /* ---------- RENDER: karty programů ---------- */
  function programCard(p) {
    return `<article class="program${p.featured ? ' featured' : ''}">
      <img src="${p.img}" alt="${p.name}" loading="lazy">
      <div class="body">
        <div class="tag">${p.tag}</div>
        <h3>${p.name}</h3>
        <p class="desc">${p.desc}</p>
        <ul>${p.includes.map(i => `<li>${svg('i-check')}<span>${i}</span></li>`).join('')}</ul>
        <div class="price-row">
          <div class="price"><b>od ${fmt(p.price.sedan)}</b><small>SUV / dodávka od ${fmt(p.price.suv)} · ${fmtTime(p.time)}</small></div>
          <div style="display:flex;gap:8px;flex-wrap:wrap"><a class="btn btn-ghost btn-sm" href="#${p.id}">Detail</a><a class="btn btn-primary btn-sm" href="#objednavka" data-pick="${p.id}">Objednat</a></div>
        </div>
      </div></article>`;
  }
  function addonCard(a) {
    return `<a class="addon" href="#${a.id}">
      <img src="${a.img}" alt="${a.name}" loading="lazy">
      <div class="body"><h3>Program ${a.name}</h3><p>${a.desc}</p>
      <div class="meta"><span>${fmtTime(a.time)}</span><span>od ${fmt(a.price.sedan)}</span></div></div></a>`;
  }
  ['programCards', 'programCards2'].forEach(id => { const el = document.getElementById(id); if (el) el.innerHTML = PROGRAMS.map(programCard).join(''); });
  ['addonCards', 'addonCards2'].forEach(id => { const el = document.getElementById(id); if (el) el.innerHTML = ADDONS.map(addonCard).join(''); });

  /* ---------- RENDER: FAQ ---------- */
  const faqEl = document.getElementById('faqList');
  if (faqEl) faqEl.innerHTML = FAQ.map(([q, a], i) => `<details${i === 0 ? ' open' : ''}><summary>${q}</summary><p>${a}</p></details>`).join('');

  /* ---------- RENDER: ceník ---------- */
  const tb = document.querySelector('#priceTable tbody');
  if (tb) {
    const row = (x, main) => `<tr${main ? ' class="main"' : ''}>
      <td class="n"><a href="#${x.id}">${main ? x.name : 'Program ' + x.name}</a></td>
      <td class="d">${x.includes.join(', ')}.</td>
      <td class="d">${fmtTime(x.time)}</td>
      <td class="p" data-l="Osobní auto">${fmt(x.price.sedan)}</td>
      <td class="p" data-l="SUV / MPV / dodávka">${fmt(x.price.suv)}</td></tr>`;
    tb.innerHTML = PROGRAMS.map(p => row(p, true)).join('') + ADDONS.map(a => row(a, false)).join('');
  }

  /* ---------- KALKULAČKA (home) + shrnutí (rezervace) ---------- */
  function optHTML(x, type, checked) {
    const price = x.price[state.vehicle];
    const input = type === 'radio'
      ? `<input type="radio" name="cp" value="${x.id}"${checked ? ' checked' : ''}>`
      : `<input type="checkbox" name="ca" value="${x.id}"${checked ? ' checked' : ''}>`;
    return `<label class="opt${checked ? ' on' : ''}">${input}<span class="t">${type === 'radio' ? x.name : 'Program ' + x.name}<small>${fmtTime(x.time)} · ${type === 'radio' ? x.tag : x.desc.split('.')[0]}</small></span><span class="p">${fmt(price)}</span></label>`;
  }
  const calcPrograms = document.getElementById('calcPrograms');
  const calcAddons = document.getElementById('calcAddons');

  function renderCalc() {
    if (calcPrograms) calcPrograms.innerHTML = PROGRAMS.map(p => optHTML(p, 'radio', state.program === p.id)).join('') +
      `<label class="opt${state.program === 'none' ? ' on' : ''}"><input type="radio" name="cp" value="none"${state.program === 'none' ? ' checked' : ''}><span class="t">Bez hlavního programu<small>jen doplňkové programy</small></span><span class="p">0 Kč</span></label>`;
    if (calcAddons) calcAddons.innerHTML = ADDONS.map(a => optHTML(a, 'checkbox', state.addons.has(a.id))).join('');
    document.querySelectorAll('#calcVehicle input').forEach(i => { i.checked = i.value === state.vehicle; });
    renderSummary();
  }

  function selection() {
    const items = [];
    let total = 0, time = 0;
    if (state.program !== 'none') { const p = byId(state.program); items.push([p.name, p.price[state.vehicle]]); total += p.price[state.vehicle]; time += p.time; }
    state.addons.forEach(id => { const a = byId(id); items.push(['Program ' + a.name, a.price[state.vehicle]]); total += a.price[state.vehicle]; time += a.time; });
    return { items, total, time };
  }

  function renderSummary() {
    const s = selection();
    const veh = state.vehicle === 'sedan' ? 'Osobní auto' : 'SUV / MPV / dodávka';
    const list = `<li><span>Vozidlo</span><span>${veh}</span></li>` + (s.items.length ? s.items.map(([n, p]) => `<li><span>${n}</span><span>${fmt(p)}</span></li>`).join('') : '<li><span style="color:var(--muted)">Zatím nic nevybráno</span><span></span></li>');
    [['calcList', 'calcTotal', 'calcTime'], ['bookList', 'bookTotal', 'bookTime'], ['bookList2', 'bookTotal2', 'bookTime2']].forEach(([l, t, m]) => {
      const L = document.getElementById(l), T = document.getElementById(t), M = document.getElementById(m);
      if (L) L.innerHTML = list;
      if (T) T.textContent = fmt(s.total);
      if (M) M.textContent = s.time ? `Orientační doba čištění: ${fmtTime(s.time)}` : '';
    });
  }

  document.addEventListener('change', e => {
    const t = e.target;
    if (t.name === 'cv' || t.name === 'bv') { state.vehicleLabel = t.value; state.vehicle = t.value === 'van' ? 'suv' : t.value; syncVehicleInputs(); renderCalc(); renderBook(); }
    if (t.name === 'cp' || t.name === 'bp') { state.program = t.value; renderCalc(); renderBook(); }
    if (t.name === 'ca' || t.name === 'ba') { t.checked ? state.addons.add(t.value) : state.addons.delete(t.value); renderCalc(); renderBook(); }
  });
  function syncVehicleInputs() {
    document.querySelectorAll('input[name="bv"]').forEach(i => { if (state.vehicle === 'sedan') i.checked = i.value === 'sedan'; else if (i.value === 'suv' && !document.querySelector('input[name="bv"][value="van"]:checked')) i.checked = true; });
  }
  document.addEventListener('click', e => {
    const a = e.target.closest('[data-pick]');
    if (a) { state.program = a.dataset.pick; renderCalc(); renderBook(); }
  });

  /* ---------- REZERVAČNÍ FORMULÁŘ ---------- */
  const bookPrograms = document.getElementById('bookPrograms');
  const bookAddons = document.getElementById('bookAddons');
  function renderBook() {
    if (!bookPrograms) return;
    bookPrograms.innerHTML = PROGRAMS.map(p => `<label class="opt${state.program === p.id ? ' on' : ''}" style="background:var(--paper);border-color:var(--line)"><input type="radio" name="bp" value="${p.id}"${state.program === p.id ? ' checked' : ''}><span class="t" style="color:var(--ink)">${p.name}<small style="color:var(--muted)">${p.tag} · ${fmtTime(p.time)}</small></span><span class="p" style="color:var(--ink)">${fmt(p.price[state.vehicle])}</span></label>`).join('') +
      `<label class="opt${state.program === 'none' ? ' on' : ''}" style="background:var(--paper);border-color:var(--line)"><input type="radio" name="bp" value="none"${state.program === 'none' ? ' checked' : ''}><span class="t" style="color:var(--ink)">Jen doplňkové programy</span><span class="p" style="color:var(--ink)">0 Kč</span></label>`;
    bookAddons.innerHTML = ADDONS.map(a => `<label class="opt${state.addons.has(a.id) ? ' on' : ''}" style="background:var(--paper);border-color:var(--line)"><input type="checkbox" name="ba" value="${a.id}"${state.addons.has(a.id) ? ' checked' : ''}><span class="t" style="color:var(--ink)">${a.name}<small style="color:var(--muted)">${fmtTime(a.time)}</small></span><span class="p" style="color:var(--ink)">${fmt(a.price[state.vehicle])}</span></label>`).join('');
    renderSummary();
  }

  const bookForm = document.getElementById('bookForm');
  if (bookForm) bookForm.addEventListener('submit', e => {
    e.preventDefault();
    const m = document.getElementById('bMail');
    const ok = document.getElementById('bName').value.trim() && document.getElementById('bPhone').value.trim() && m.validity.valid && m.value && document.getElementById('bGdpr').checked;
    document.getElementById('bErr').classList.toggle('show', !ok);
    if (ok) { document.getElementById('bookDone').classList.add('show'); document.getElementById('bookDone').scrollIntoView({ behavior: 'smooth', block: 'center' }); }
  });

  const cForm = document.getElementById('contactForm');
  if (cForm) cForm.addEventListener('submit', e => {
    e.preventDefault();
    const ok = document.getElementById('cName').value.trim() && document.getElementById('cMail').validity.valid && document.getElementById('cMail').value && document.getElementById('cMsg').value.trim() && document.getElementById('cGdpr').checked;
    document.getElementById('cErr').classList.toggle('show', !ok);
    if (ok) document.getElementById('cDone').classList.add('show');
  });

  /* ---------- DETAIL SLUŽBY ---------- */
  function renderService(id) {
    const x = byId(id); if (!x) return false;
    const isProgram = !!x.tag;
    const name = isProgram ? x.name : 'Program ' + x.name;
    const related = isProgram ? x.combine.map(byId) : ADDONS.filter(a => a.id !== id).slice(0, 4);
    document.getElementById('serviceView').innerHTML = `
      <div class="svc-hero"><div class="wrap">
        <div>
          <div class="crumbs"><a href="#domu">Úvod</a> › <a href="#sluzby">Služby</a> › ${name}</div>
          <h1>${name}</h1>
          <p class="lead">${x.desc}</p>
          <div class="facts">
            <div><b>${fmt(x.price.sedan)}</b><span>osobní auto</span></div>
            <div><b>${fmt(x.price.suv)}</b><span>SUV / MPV / dodávka</span></div>
            <div><b>${fmtTime(x.time)}</b><span>doba čištění</span></div>
          </div>
          <div class="hero-cta"><a class="btn btn-primary btn-lg" href="#objednavka" data-pick-svc="${x.id}">${svg('i-cal')}Objednat ${isProgram ? x.short : x.name.toLowerCase()}</a><a class="btn btn-ghost btn-lg" href="tel:+420774446477">${svg('i-phone')}774 446 477</a></div>
        </div>
        <img src="${x.img}" alt="${name}">
      </div></div>
      <section class="svc-body"><div class="wrap">
        <div>
          <h2>Co program zahrnuje</h2>
          <ul class="inc">${x.includes.map(i => `<li>${svg('i-check')}<span>${i}</span></li>`).join('')}</ul>
          <h2>Pro koho se hodí</h2>
          <p style="max-width:64ch">${x.forWho}</p>
          ${isProgram ? '' : '<p style="max-width:64ch;color:var(--muted)">Doplňkový program lze objednat samostatně, nebo přidat k programu Jednička či Dvojka – v jednom termínu, bez dalšího objednávání.</p>'}
          <p style="margin-top:24px;color:var(--muted);font-size:.95rem">Před příjezdem prosím vykliďte osobní věci z interiéru. Při nadměrném znečištění vás na případný doplatek upozorníme předem.</p>
        </div>
        <div>
          <div class="aside-box">
            <h3>${isProgram ? 'Hodí se doplnit o' : 'Další doplňkové programy'}</h3>
            <ul>${related.map(r => `<li><a href="#${r.id}"><span>${r.tag ? r.name : 'Program ' + r.name}</span><span>od ${fmt(r.price.sedan)}</span></a></li>`).join('')}</ul>
          </div>
          ${isProgram ? `<div class="aside-box" style="margin-top:14px"><h3>Porovnat s ${x.id === 'jednicka' ? 'Dvojkou' : 'Jedničkou'}</h3><p style="color:var(--muted);font-size:.95rem;margin:0 0 12px">${x.id === 'jednicka' ? 'Dvojka přidává tepování sedaček, všechna skla, dveře a stropnici – pro auta, která mají vypadat jako nová.' : 'Jednička je rychlá údržba bez tepování – stačí, když je auto jen zaprášené.'}</p><a class="btn btn-ghost btn-sm" href="#${x.id === 'jednicka' ? 'dvojka' : 'jednicka'}">Zobrazit program</a></div>` : ''}
        </div>
      </div></section>`;
    document.title = `${name} – čištění interiéru aut Plzeň | Čistě v autě`;
    return true;
  }
  document.addEventListener('click', e => {
    const a = e.target.closest('[data-pick-svc]');
    if (!a) return;
    const id = a.dataset.pickSvc;
    if (byId(id).tag) state.program = id; else state.addons.add(id);
    renderCalc(); renderBook();
  });

  /* ---------- ROUTER ---------- */
  const TITLES = {
    domu: 'Čistě v autě – čištění interiéru aut v Plzni',
    sluzby: 'Služby a programy čištění | Čistě v autě',
    cenik: 'Ceník čištění interiérů aut Plzeň | Čistě v autě',
    objednavka: 'Rezervace termínu | Čistě v autě',
    stk: 'STK a úkony v registru vozidel | Čistě v autě',
    voucher: 'Dárkový poukaz na čištění auta | Čistě v autě',
    'o-nas': 'O nás | Čistě v autě', kontakt: 'Kontakt | Čistě v autě',
    'ochrana-udaju': 'Ochrana osobních údajů | Čistě v autě', 'obchodni-podminky': 'Obchodní podmínky | Čistě v autě'
  };
  const HOME_ANCHORS = ['programy', 'kalkulacka', 'doplnky', 'postup', 'recenze', 'faq', 'kde'];
  const VIEW_ANCHORS = { 'voucher-koupit': 'voucher' };

  function route() {
    let h = (location.hash || '#domu').slice(1);
    let view = h, scrollTo = null;
    if (HOME_ANCHORS.includes(h)) { view = 'domu'; scrollTo = h; }
    else if (VIEW_ANCHORS[h]) { view = VIEW_ANCHORS[h]; scrollTo = h; }
    else if (byId(h)) { renderService(h); view = 'sluzba'; }
    else if (!TITLES[h]) { view = 'domu'; }
    document.querySelectorAll('.view').forEach(v => v.classList.toggle('active', v.dataset.view === view));
    document.querySelectorAll('[data-nav]').forEach(a => a.classList.toggle('active', a.dataset.nav === view || (view === 'sluzba' && a.dataset.nav === 'sluzby')));
    if (view !== 'sluzba') document.title = TITLES[view] || TITLES.domu;
    closeNav();
    if (scrollTo) { const el = document.getElementById(scrollTo); if (el) { const y = el.getBoundingClientRect().top + window.scrollY - 80; window.scrollTo({ top: y, behavior: 'smooth' }); } }
    else window.scrollTo({ top: 0, behavior: 'auto' });
  }
  window.addEventListener('hashchange', route);

  /* ---------- NAV ---------- */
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
    const dt = Math.round(document.querySelector('header.site').getBoundingClientRect().bottom); drawer.style.top = dt + 'px'; drawer.style.setProperty('--drawer-top', dt + 'px');
    drawer.classList.add('open'); burger.setAttribute('aria-expanded', 'true');
    drawer.scrollTop = 0;
  }
  burger.addEventListener('click', () => { document.body.classList.contains('nav-open') ? closeNav() : openNav(); });
  window.addEventListener('resize', () => { if (window.innerWidth > 980) closeNav(); });
  drawer.addEventListener('click', e => { if (e.target.closest('a')) closeNav(); });

  /* ---------- NOTICE ---------- */
  const notice = document.getElementById('notice');
  try { if (sessionStorage.getItem('noticeClosed')) notice.classList.add('hidden'); } catch (e) {}
  document.getElementById('noticeClose').addEventListener('click', () => { notice.classList.add('hidden'); try { sessionStorage.setItem('noticeClosed', '1'); } catch (e) {} });

  /* ---------- BEFORE / AFTER ---------- */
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
    gal.addEventListener('keydown', e => { if (e.key === 'ArrowRight') gal.scrollBy({ left: 280, behavior: 'smooth' }); if (e.key === 'ArrowLeft') gal.scrollBy({ left: -280, behavior: 'smooth' }); });
    gal.tabIndex = 0;
  }

  /* ---------- RESERVIO FALLBACK ---------- */
  const rc = document.querySelector('.reservio-button-container');
  if (rc) {
    const obs = new MutationObserver(() => { if (rc.children.length) document.getElementById('reservioFallback').style.display = 'none'; });
    obs.observe(rc, { childList: true });
  }

  window.CVA = { PROGRAMS, ADDONS, state, fmt, fmtTime, byId, selection, renderCalc, renderBook, renderSummary, route };
  document.addEventListener('cva:route', route);

  /* ---------- INIT ---------- */
  renderCalc(); renderBook(); route();
})();
