/* Čistě v autě – statický build. Spuštění: node build.js  → výstup do dist/ */
const fs = require('fs');
const path = require('path');

const D = JSON.parse(fs.readFileSync(path.join(__dirname, 'src/data.json'), 'utf8'));
const S = D.site;
const ALL = [...D.programs, ...D.addons];
const OUT = path.join(__dirname, 'dist');
const fmt = n => n.toLocaleString('cs-CZ') + ' Kč';
const fmtTime = m => m >= 60 ? (m % 60 ? `${Math.floor(m / 60)} h ${m % 60} min` : `${m / 60} h`) : `${m} min`;
const svg = id => `<svg><use href="#${id}"/></svg>`;
const byId = id => ALL.find(x => x.id === id);
const isProgram = x => !!x.tag;
const fullName = x => isProgram(x) ? x.name : 'Program ' + x.name;
const TODAY = new Date().toISOString().slice(0, 10);

/* ---------- ROUTES ---------- */
const PAGES = {
  home: { path: '/', title: 'Čistě v autě – profesionální čištění interiérů automobilů v Plzni', description: 'Ruční čištění a mokré tepování interiérů aut v Plzni. Programy Jednička a Dvojka, ozónová dezinfekce, impregnace kůže a plastů. Rezervujte online nebo na 774 446 477.' },
  sluzby: { path: '/cisteni-interieru-aut', title: 'Čištění interiéru aut v Plzni – služby a programy | Čistě v autě', description: 'Přehled všech programů čištění interiéru aut: Jednička, Dvojka a devět doplňkových programů – tepování, ozón, plasty a kůže, dveře, skla, klimatizace.', nav: 'Služby' },
  cenik: { path: '/cenik', title: 'Ceník čištění interiéru aut Plzeň – sedan, SUV/MPV, dodávka | Čistě v autě', description: 'Kompletní ceník čištění interiérů aut v Plzni pro sedan, SUV/MPV a dodávky. Program Jednička 957 / 997 / 1 197 Kč, Dvojka od 2 857 Kč, doplňkové programy od 317 Kč.', nav: 'Ceník' },
  rezervace: { path: '/rezervace', title: 'Online rezervace termínu | Čistě v autě Plzeň', description: 'Rezervujte si čištění interiéru auta online – volné termíny v reálném čase, potvrzení okamžitě. Čistě v autě, Plzeň-Slovany.' },
  stk: { path: '/stk-a-registr', title: 'STK a úkony v registru vozidel – zařídíme za vás | Čistě v autě Plzeň', description: 'Zprostředkování STK, evidenční kontroly a převodu vozidla v Plzni. Doklady vyřídíme za vás, auto vrátíme vyčištěné.', nav: 'STK a registr' },
  poukazy: { path: '/darkove-poukazy', title: 'Dárkový poukaz na čištění interiéru auta | Čistě v autě Plzeň', description: 'Darujte čisté auto. Dárkový poukaz na program Jednička, Dvojka nebo doplňkový program – koupíte online, přijde e-mailem ihned.', nav: 'Dárkový poukaz' },
  firmy: { path: '/pro-firmy', title: 'Čištění firemních a služebních vozů – Čistě v autě Business | Plzeň', description: 'Pravidelná péče o služební vozy, flotily a vozy autobazarů v Plzni. Individuální programy, fakturace, platba CCS kartou, vyzvednutí u vás ve firmě.', nav: 'Pro firmy' },
  onas: { path: '/o-nas', title: 'O nás – ruční čištění a tepování interiérů aut v Plzni | Čistě v autě', description: 'Profesionální čištění a mokré tepování interiérů vozidel, dezinfekce ozónem, ošetření a impregnace kůže i plastů v Plzni.', nav: 'O nás' },
  kontakt: { path: '/kontakt', title: 'Kontakt – Čistě v autě, Kapitána Jaroše 27, Plzeň-Slovany', description: 'Čistě v autě, Kapitána Jaroše 1333/27, Plzeň-Slovany. Objednávky 774 446 477, objednavka@cistevaute.cz. Po–Pá 7:30–16:00, večer a sobota po domluvě.', nav: 'Kontakt' },
  gdpr: { path: '/ochrana-osobnich-udaju', title: 'Zásady ochrany osobních údajů | Čistě v autě', description: 'Informace o zpracování osobních údajů při rezervaci a kontaktu – Čistě v autě, NOVASAVE s.r.o.' },
  vop: { path: '/vseobecne-obchodni-podminky', title: 'Všeobecné obchodní podmínky | Čistě v autě', description: 'Obchodní podmínky služeb čištění interiérů aut, rezervací a dárkových poukazů – Čistě v autě, NOVASAVE s.r.o.' }
};
const u = k => PAGES[k].path;
const su = x => '/' + x.slug;
const NAV = ['sluzby', 'cenik', 'firmy', 'stk', 'poukazy', 'onas', 'kontakt'];

/* ---------- SHARED ---------- */
const ICONS = fs.readFileSync(path.join(__dirname, 'src/icons.svg'), 'utf8');

function head(p, extra = '') {
  const canonical = S.url + (p.path === '/' ? '/' : p.path);
  return `<!DOCTYPE html>
<html lang="cs">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${p.title}</title>
<meta name="description" content="${p.description}">
<link rel="canonical" href="${canonical}">
<meta property="og:type" content="website">
<meta property="og:locale" content="cs_CZ">
<meta property="og:site_name" content="Čistě v autě">
<meta property="og:title" content="${p.title}">
<meta property="og:description" content="${p.description}">
<meta property="og:url" content="${canonical}">
<meta property="og:image" content="${S.url}/${p.ogImage || 'img/hero-para.jpg'}">
<meta name="twitter:card" content="summary_large_image">
<meta name="theme-color" content="#DC0000">
<link rel="icon" href="/favicon.ico" sizes="48x48">
<link rel="icon" type="image/png" sizes="32x32" href="/img/favicon-32.png">
<link rel="icon" type="image/png" sizes="16x16" href="/img/favicon-16.png">
<link rel="apple-touch-icon" sizes="180x180" href="/img/apple-touch-icon.png">
<link rel="manifest" href="/site.webmanifest">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Montserrat:ital,wght@0,400;0,500;0,600;0,700;0,800;1,900&display=swap" rel="stylesheet">
<link rel="stylesheet" href="/style.css?v=${BUILD_ID}">
<script>/* přesměrování starých hash adres (#cenik → /cenik) */(function(){var m={domu:'/',sluzby:'${u('sluzby')}',cenik:'${u('cenik')}',objednavka:'${u('rezervace')}',stk:'${u('stk')}',voucher:'${u('poukazy')}','voucher-koupit':'${u('poukazy')}#koupit','o-nas':'${u('onas')}',kontakt:'${u('kontakt')}','ochrana-udaju':'${u('gdpr')}','obchodni-podminky':'${u('vop')}',${ALL.map(x => `${JSON.stringify(x.id)}:'${su(x)}'`).join(',')}};var h=location.hash.slice(1);if(h&&m[h]&&location.pathname==='/'&&m[h]!=='/'){location.replace(m[h]);}})();</script>
${extra}
</head>`;
}

function header(active) {
  const nav = NAV.map(k => `<a href="${u(k)}"${active === k ? ' class="active" aria-current="page"' : ''}>${PAGES[k].nav}</a>`).join('\n      ');
  return `<body>
${ICONS}
<div class="notice" id="notice">
  <div class="wrap">
    <div><b>Vánoční provoz:</b> od 22. prosince do 3. ledna máme zavřeno. Těšíme se na vás opět od 5. ledna – děkujeme za celý rok plný důvěry a krásně provoněných aut.</div>
    <button type="button" aria-label="Zavřít oznámení" id="noticeClose">×</button>
  </div>
</div>
<header class="site">
  <div class="wrap">
    <a class="brand" href="/"><img src="/img/logo-c.png" alt="Čistě v autě – čištění interiérů aut Plzeň" width="855" height="216"></a>
    <nav class="main" aria-label="Hlavní navigace">
      ${nav}
    </nav>
    <div class="head-cta">
      <a class="phone" href="tel:${S.phoneIntl}">${S.phone}</a>
      <a class="btn btn-primary btn-sm" href="${u('rezervace')}">${svg('i-cal')}Rezervovat termín</a>
      <button class="burger" id="burger" aria-label="Otevřít menu" aria-expanded="false"><span></span><span></span><span></span></button>
    </div>
  </div>
</header>
<div class="drawer" id="drawer">
  <a href="/">Úvod</a>
  <a href="${u('sluzby')}">Služby a programy</a>
  ${D.programs.map(p => `<a class="small" href="${su(p)}">${p.name}</a>`).join('\n  ')}
  <a class="small" href="${u('sluzby')}#doplnky">Doplňkové programy</a>
  ${['cenik', 'firmy', 'stk', 'poukazy', 'onas', 'kontakt'].map(k => `<a href="${u(k)}">${PAGES[k].nav}</a>`).join('\n  ')}
  <div class="drawer-cta">
    <a class="btn btn-primary btn-lg" href="${u('rezervace')}">${svg('i-cal')}Rezervovat termín</a>
    <a class="btn btn-ghost btn-lg" href="tel:${S.phoneIntl}">${svg('i-phone')}Zavolat ${S.phone}</a>
  </div>
</div>
<main>
`;
}

function footer() {
  return `</main>
<footer class="site">
  <div class="wrap">
    <div class="cols">
      <div>
        <a class="brand" href="/"><img src="/img/logo-white-on-red.png" alt="Čistě v autě" width="594" height="137"></a>
        <p style="font-size:.95rem;max-width:34ch">Ruční čištění a mokré tepování interiérů aut v Plzni-Slovanech. Programy Jednička a Dvojka, devět doplňkových programů, ozón, STK a převody vozidel.</p>
      </div>
      <div>
        <h4>Programy</h4>
        <ul>
          ${D.programs.map(p => `<li><a href="${su(p)}">${p.name}</a></li>`).join('\n          ')}
          ${D.addons.slice(0, 3).map(a => `<li><a href="${su(a)}">Program ${a.name}</a></li>`).join('\n          ')}
          <li><a href="${u('sluzby')}">Všechny programy</a></li>
        </ul>
      </div>
      <div>
        <h4>Rychlé odkazy</h4>
        <ul>
          <li><a href="${u('cenik')}">Ceník</a></li>
          <li><a href="${u('rezervace')}">Rezervace termínu</a></li>
          <li><a href="${u('poukazy')}">Dárkový poukaz</a></li>
          <li><a href="${u('firmy')}">Pro firmy</a></li>
          <li><a href="${u('stk')}">STK a registr vozidel</a></li>
          <li><a href="${u('onas')}">O nás</a></li>
        </ul>
      </div>
      <div>
        <h4>Kontakt</h4>
        <ul>
          <li>${S.street}<br>${S.city}</li>
          <li><a href="tel:${S.phoneIntl}">${S.phone}</a> – objednávky</li>
          <li><a href="tel:${S.phone2Intl}">${S.phone2}</a> – provozovna</li>
          <li><a href="mailto:${S.email}">${S.email}</a></li>
          <li><a href="https://www.facebook.com/cistevauteplzen/" target="_blank" rel="noopener">Facebook</a> · <a href="https://www.instagram.com/cistevaute.cz/" target="_blank" rel="noopener">Instagram</a></li>
        </ul>
      </div>
    </div>
    <div class="legal">
      <span>© ${new Date().getFullYear()} Čistě v autě · ${S.operator}, IČ ${S.ico}</span>
      <span><a href="${u('gdpr')}">Ochrana osobních údajů</a> · <a href="${u('vop')}">Obchodní podmínky</a></span>
    </div>
  </div>
</footer>
<div class="mbar">
  <a class="btn btn-ghost" href="tel:${S.phoneIntl}">${svg('i-phone')}Zavolat</a>
  <a class="btn btn-primary" href="${u('rezervace')}">${svg('i-cal')}Rezervovat</a>
</div>
<script src="/app.js?v=${BUILD_ID}"></script>
</body>
</html>
`;
}

const pageHead = (h1, lead) => `<div class="page-head"><div class="wrap"><h1>${h1}</h1>${lead ? `<p class="lead">${lead}</p>` : ''}</div></div>`;
const bandReserve = (h2, p) => `<section class="tight"><div class="wrap"><div class="band"><div><h2>${h2}</h2><p>${p}</p></div><div class="acts"><a class="btn btn-white btn-lg" href="${u('rezervace')}">${svg('i-cal')}Rezervovat termín</a><a class="btn btn-ghost" style="border-color:rgba(255,255,255,.5);color:#fff" href="tel:${S.phoneIntl}">${svg('i-phone')}${S.phone}</a></div></div></div></section>`;

const HOURS = `<table class="hours">
  <tr><td>Pondělí – pátek</td><td>7:30 – 16:00</td></tr>
  <tr><td>Večer Po–Pá</td><td>po předchozí domluvě</td></tr>
  <tr><td>Sobota</td><td>po předchozí domluvě</td></tr>
  <tr><td>Neděle</td><td>zavřeno</td></tr>
</table>`;

/* ---------- COMPONENTS ---------- */
function programCard(p) {
  return `<article class="program${p.featured ? ' featured' : ''}">
  <a href="${su(p)}"><img src="/${p.img}" alt="${p.name} – ${p.tag.toLowerCase()}" loading="lazy" width="1400" height="788"></a>
  <div class="body">
    <div class="tag">${p.tag}</div>
    <h3><a href="${su(p)}" style="color:inherit">${p.name}</a></h3>
    <p class="desc">${p.desc}</p>
    <ul>${p.includes.map(i => `<li>${svg('i-check')}<span>${i}</span></li>`).join('')}</ul>
    <div class="price-row">
      <div class="price"><b>od ${fmt(p.price.sedan)}</b><small>sedan ${fmt(p.price.sedan)} · SUV/MPV ${fmt(p.price.suv)} · dodávka ${fmt(p.price.van)} · ${fmtTime(p.time)}</small></div>
      <div style="display:flex;gap:8px;flex-wrap:wrap"><a class="btn btn-ghost btn-sm" href="${su(p)}">Detail</a><a class="btn btn-primary btn-sm" href="${u('rezervace')}">Objednat</a></div>
    </div>
  </div></article>`;
}
function addonCard(a) {
  return `<a class="addon" href="${su(a)}">
  <img src="/${a.img}" alt="Program ${a.name}" loading="lazy" width="1400" height="1050">
  <div class="body"><h3>Program ${a.name}</h3><p>${a.desc}</p>
  <div class="meta"><span>${fmtTime(a.time)}</span><span>od ${fmt(a.price.sedan)}</span></div></div></a>`;
}
const programCards = () => D.programs.map(programCard).join('\n');
const addonCards = () => D.addons.map(addonCard).join('\n');
const faqList = () => D.faq.map(([q, a], i) => `<details${i === 0 ? ' open' : ''}><summary>${q}</summary><p>${a}</p></details>`).join('\n');

function priceTable() {
  const row = x => `<tr${isProgram(x) ? ' class="main"' : ''}>
  <td class="n"><a href="${su(x)}">${fullName(x)}</a></td>
  <td class="d">${x.includes.join(', ')}.</td>
  <td class="d">${fmtTime(x.time)}</td>
  <td class="p" data-l="Sedan">${fmt(x.price.sedan)}</td>
  <td class="p" data-l="SUV / MPV">${fmt(x.price.suv)}</td>
  <td class="p" data-l="Dodávka">${fmt(x.price.van)}</td></tr>`;
  return `<div class="ptable-wrap"><table class="ptable">
<thead><tr><th>Program</th><th>Co zahrnuje</th><th>Doba</th><th>Sedan</th><th>SUV / MPV</th><th>Dodávka</th></tr></thead>
<tbody>${ALL.map(row).join('')}</tbody></table></div>`;
}

const mapEmbed = (h = 360) => `<div class="gmap"><iframe src="${S.mapsEmbed}" width="100%" height="${h}" style="border:0;border-radius:18px" loading="lazy" referrerpolicy="no-referrer-when-downgrade" allowfullscreen title="Mapa – Čistě v autě, Kapitána Jaroše 27, Plzeň"></iframe></div>`;

const reviewsBlock = () => `<section id="recenze" class="tight">
  <div class="wrap">
    <div class="section-head">
      <h2>Jak jsou naši zákazníci spokojeni</h2>
      <p>Hodnocení a recenze se načítají přímo z Google Firemního profilu Čistě v autě.</p>
    </div>
    <div class="reviews" id="reviews" data-src="/api/reviews.php">
      <div class="gscore">
        <div class="g-logo"><span class="g-mark" aria-hidden="true">G</span> Google</div>
        <div class="num" id="revRating">–</div>
        <div class="stars" id="revStars" aria-hidden="true">★★★★★</div>
        <p class="g-count" id="revCount">Načítám hodnocení…</p>
        <div class="g-acts"><a class="btn btn-primary btn-sm" id="revWrite" href="https://search.google.com/local/writereview?placeid=ChIJl6tg4aLvCkcRPzg_eqjWCYY" target="_blank" rel="noopener">Napsat recenzi</a><a class="btn btn-ghost btn-sm" id="revAll" href="https://search.google.com/local/reviews?placeid=ChIJl6tg4aLvCkcRPzg_eqjWCYY" target="_blank" rel="noopener">Všechny recenze</a></div>
      </div>
      <div class="rev-list" id="revList" aria-live="polite">
        <div class="rev-card skeleton"></div><div class="rev-card skeleton"></div><div class="rev-card skeleton"></div>
      </div>
    </div>
  </div>
</section>`;

/* ---------- PAGES ---------- */
function homePage() {
  const ld = {
    '@context': 'https://schema.org', '@type': 'AutoWash', name: 'Čistě v autě', url: S.url + '/', telephone: S.phoneIntl, email: S.email, image: S.url + '/img/hero-para.jpg',
    description: PAGES.home.description, priceRange: '317–3177 Kč',
    address: { '@type': 'PostalAddress', streetAddress: S.street, addressLocality: 'Plzeň', postalCode: '326 00', addressCountry: 'CZ' },
    openingHoursSpecification: [{ '@type': 'OpeningHoursSpecification', dayOfWeek: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'], opens: '07:30', closes: '16:00' }],
    sameAs: ['https://www.facebook.com/cistevauteplzen/', 'https://www.instagram.com/cistevaute.cz/', 'https://maps.google.com/?cid=9658486894966552639'],
    hasOfferCatalog: { '@type': 'OfferCatalog', name: 'Programy čištění interiéru', itemListElement: ALL.map(x => ({ '@type': 'Offer', url: S.url + su(x), itemOffered: { '@type': 'Service', name: fullName(x) }, price: x.price.sedan, priceCurrency: 'CZK' })) }
  };
  const faqLd = { '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: D.faq.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })) };
  return head(PAGES.home, `<script type="application/ld+json">${JSON.stringify(ld)}</script>\n<script type="application/ld+json">${JSON.stringify(faqLd)}</script>`) + header('home') + `
<section class="hero">
  <div class="wrap">
    <div>
      <div class="slogan">Zachráníme <em>vaše auto</em></div>
      <h1>Užijte si pocit z jízdy jako v novém autě</h1>
      <p class="lead">Profesionální čištění interiérů automobilů v Plzni. Zbavíme váš vůz prachu, zápachu i alergenů – rychle, důkladně a za férovou cenu.</p>
      <div class="hero-cta">
        <a class="btn btn-primary btn-lg" href="${u('rezervace')}">${svg('i-cal')}Rezervovat termín</a>
        <a class="btn btn-ghost btn-lg" href="${u('cenik')}">Zobrazit ceník</a>
      </div>
      <ul class="proof">
        <li>${svg('i-check')}Prostředky šetrné k dětem i alergikům</li>
        <li>${svg('i-check')}Hotovo od 60 minut, bez objednání týdny dopředu</li>
        <li>${svg('i-check')}Vyzvedneme a přivezeme auto zpět</li>
        <li>${svg('i-check')}Plzeň-Slovany, Kapitána Jaroše 27</li>
      </ul>
    </div>
    <div class="hero-media">
      <img src="/img/hero-para.jpg" alt="Čistý interiér auta po čištění – Čistě v autě Plzeň" width="1400" height="1400" fetchpriority="high">
      <div class="hero-chip">
        <div class="ic">${svg('i-car')}</div>
        <div><b>od 957 Kč</b><small>základní čištění, 60 minut</small></div>
      </div>
    </div>
  </div>
</section>
<div class="trust">
  <div class="wrap">
    <div>${svg('i-leaf')}Ekologické čisticí prostředky</div>
    <div>${svg('i-shield')}Ozón proti plísním, bakteriím a zápachu</div>
    <div>${svg('i-clock')}Po–Pá 7:30–16:00, večer a sobota po domluvě</div>
    <div>${svg('i-key')}Platba kartou i CCS kartou</div>
  </div>
</div>
${reviewsBlock()}
<section id="programy">
  <div class="wrap">
    <div class="section-head">
      <h2>Vyberte si čištění podle stavu vašeho auta</h2>
      <p>Pro běžnou údržbu stačí Jednička. Když je potřeba hloubkové čištění sedaček a koberců – po dětech, psovi, před prodejem či vrácením leasingové společnosti – zvolte Dvojku. Oba programy jde doplnit o cokoliv z devíti doplňkových programů.</p>
    </div>
    <div class="programs">${programCards()}</div>
  </div>
</section>
<section id="doplnky">
  <div class="wrap">
    <div class="section-head">
      <h2>Doplňkové programy</h2>
      <p>Cílená péče přesně tam, kde ji auto potřebuje. Každý doplňkový program lze objednat samostatně nebo přidat k hlavnímu programu.</p>
    </div>
    <div class="addons">${addonCards()}</div>
  </div>
</section>
<section>
  <div class="wrap">
    <div class="split">
      <img src="/img/tepovani-sedacka.jpg" alt="Vyčištěné přední sedačky" width="1400" height="1750" loading="lazy">
      <div>
        <h2>Proč zákazníci volí právě nás</h2>
        <ul>
          <li><div class="ic">${svg('i-shield')}</div><div><b>Zdravější vzduch v autě</b><span>Odstraníme zápach, alergeny a bakterie, které ohrožují zdraví. Ozónová dezinfekce pomáhá i alergikům a astmatikům.</span></div></li>
          <li><div class="ic">${svg('i-sparkle')}</div><div><b>Interiér jako u nového vozu</b><span>Ideální před prodejem nebo předáním firemního auta. Ošetřené povrchy vydrží krásné dlouho.</span></div></li>
          <li><div class="ic">${svg('i-leaf')}</div><div><b>Šetrné a účinné prostředky</b><span>Bezpečné pro děti i alergiky, přitom si poradí s mastnotou, skvrnami i chlupy.</span></div></li>
          <li><div class="ic">${svg('i-car')}</div><div><b>Postaráme se o auto od A do Z</b><span>Nemůžete přijet? Vyzvedneme vůz, vyčistíme a vrátíme zpět na dohodnuté místo.</span></div></li>
        </ul>
      </div>
    </div>
  </div>
</section>
<section class="tight">
  <div class="wrap">
    <div class="section-head">
      <h2>Rozdíl je vidět na první pohled</h2>
      <p>Skutečné auto z naší provozovny. Přetáhněte posuvník a porovnejte interiér před čištěním a po něm.</p>
    </div>
    <div class="ba" id="ba">
      <img class="before" src="/img/ba-before.jpg" alt="Interiér před čištěním" loading="lazy">
      <img class="after" src="/img/ba-after.jpg" alt="Interiér po čištění" loading="lazy">
      <div class="handle"></div>
      <span class="lab l">Před</span><span class="lab r">Po</span>
      <input type="range" min="0" max="100" value="50" aria-label="Porovnání před a po">
    </div>
    <div class="gallery" id="gallery" aria-label="Galerie před a po">
      <figure><img src="/img/gal-g1.jpg" alt="Zavazadlový prostor před a po úklidu" loading="lazy"><figcaption>Zavazadlový prostor</figcaption></figure>
      <figure><img src="/img/gal-g2.jpg" alt="Koberečky před a po úklidu" loading="lazy"><figcaption>Koberečky</figcaption></figure>
      <figure><img src="/img/gal-g3.jpg" alt="Impregnace dveří před a po" loading="lazy"><figcaption>Impregnace dveří</figcaption></figure>
      <figure><img src="/img/gal-g4.jpg" alt="Přední sedačky před a po" loading="lazy"><figcaption>Přední sedačky a palubní deska</figcaption></figure>
      <figure><img src="/img/gal-g5.jpg" alt="Tepování sedaček před a po" loading="lazy"><figcaption>Tepování sedaček</figcaption></figure>
      <figure><img src="/img/gal-g6.jpg" alt="Výplň dveří před a po" loading="lazy"><figcaption>Výplně dveří</figcaption></figure>
    </div>
    <div class="gal-nav"><button type="button" class="btn btn-ghost btn-sm" data-gal="-1" aria-label="Předchozí">‹</button><button type="button" class="btn btn-ghost btn-sm" data-gal="1" aria-label="Další">›</button></div>
  </div>
</section>
<section id="postup">
  <div class="wrap">
    <div class="section-head">
      <h2>Rezervujte si čištění během minuty</h2>
      <p>Online nebo telefonicky na ${S.phone}. Termín potvrdíme a o zbytek se postaráme my.</p>
    </div>
    <div class="steps">
      <div class="step"><h3>Vyberte typ vozidla</h3><p>Sedan, SUV/MPV nebo dodávka – typ vozu ovlivňuje čas i rozsah čištění.</p></div>
      <div class="step"><h3>Zvolte program</h3><p>Jeden ze dvou hlavních programů podle míry znečištění, případně jen doplňkové programy.</p></div>
      <div class="step"><h3>Vyberte termín</h3><p>V online rezervaci vidíte volné termíny a potvrzení dostanete hned. Potřebujete vyzvednout auto? Napište to do poznámky.</p></div>
      <div class="step"><h3>Přijeďte s vyklizeným autem</h3><p>Osobní věci prosím vyndejte předem – ušetříte čas nám i sobě a vyhnete se poplatku za vyklízení.</p></div>
    </div>
  </div>
</section>
<section class="tight">
  <div class="wrap">
    <div class="band">
      <div><h2>Novinka: zařídíme STK i převod auta</h2><p>Evidenční kontrola, změna vlastníka, STK – o nic se nestaráte, vše vyřídíme za vás.</p></div>
      <div class="acts"><a class="btn btn-white" href="${u('stk')}">Jak to funguje</a><a class="btn btn-ghost" style="border-color:rgba(255,255,255,.5);color:#fff" href="tel:${S.phoneIntl}">${svg('i-phone')}${S.phone}</a></div>
    </div>
  </div>
</section>
<section id="kde" class="tight">
  <div class="wrap">
    <div class="contact">
      <div>
        <h2>Kde nás najdete</h2>
        <p class="lead" style="margin-bottom:18px">${S.street}, Plzeň – Slovany. Parkování přímo před provozovnou.</p>
        <div style="max-width:420px;margin-bottom:22px">${HOURS}</div>
        <div class="hero-cta">
          <a class="btn btn-primary" href="tel:${S.phoneIntl}">${svg('i-phone')}${S.phone}</a>
          <a class="btn btn-ghost" href="${S.mapsLink}" target="_blank" rel="noopener">Navigovat</a>
        </div>
      </div>
      ${mapEmbed(360)}
    </div>
  </div>
</section>
<section id="faq">
  <div class="wrap">
    <div class="section-head"><h2>Časté dotazy</h2></div>
    <div class="faq">${faqList()}</div>
  </div>
</section>
${bandReserve('Dopřejte si auto, ve kterém se budete cítit příjemně každý den', 'Rezervujte online, nebo zavolejte – termín obvykle najdeme do několika dnů.')}
` + footer();
}

function sluzbyPage() {
  return head(PAGES.sluzby) + header('sluzby') + `
${pageHead('Čištění interiéru aut – služby a programy', 'Dva hlavní programy, devět doplňkových. Ruční čištění a mokré tepování interiérů vozidel s důrazem na detail, efektivitu a spokojené zákazníky.')}
<section><div class="wrap"><h2>Hlavní programy</h2><div class="programs">${programCards()}</div></div></section>
<section id="doplnky" class="tight"><div class="wrap"><h2>Doplňkové programy</h2><p class="lead" style="margin-bottom:28px">Objednáte samostatně, nebo přidáte k Jedničce či Dvojce.</p><div class="addons">${addonCards()}</div></div></section>
<section><div class="wrap"><div class="cards3">
  <div class="card"><div class="ic">${svg('i-sparkle')}</div><h3>Ošetření kožených sedadel</h3><p>Kůži vyčistíme a ošetříme přípravkem s lanolinem – vyleští ji i naimpregnuje, bez mastného filmu, který by poškodil oblečení.</p></div>
  <div class="card"><div class="ic">${svg('i-shield')}</div><h3>Ochrana interiéru nanokosmetikou</h3><p>Dlouhodobá ochrana plastů a čalounění před vlhkostí, otěrem a nečistotami. Auto zůstane déle čisté.</p></div>
  <div class="card"><div class="ic">${svg('i-car')}</div><h3>Vyzvednutí a přistavení vozu</h3><p>Jste v práci nebo nemůžete přijet? Auto vyzvedneme, vyčistíme a vrátíme na dohodnuté místo za předem domluvený poplatek.</p></div>
</div></div></section>
${bandReserve('Nevíte, který program vybrat?', 'Zavolejte – poradíme podle stavu auta. Nebo rovnou rezervujte termín online.')}
` + footer();
}

function servicePage(x) {
  const prog = isProgram(x);
  const name = fullName(x);
  const related = prog ? x.combine.map(byId) : D.addons.filter(a => a.id !== x.id).slice(0, 4);
  const ld = { '@context': 'https://schema.org', '@type': 'Service', name, serviceType: 'Čištění interiéru automobilu', provider: { '@type': 'AutoWash', name: 'Čistě v autě', telephone: S.phoneIntl, address: { '@type': 'PostalAddress', streetAddress: S.street, addressLocality: 'Plzeň', postalCode: '326 00', addressCountry: 'CZ' } }, areaServed: 'Plzeň', description: x.description, url: S.url + su(x), image: S.url + '/' + x.img,
    offers: D.vehicles.map(v => ({ '@type': 'Offer', name: `${name} – ${v.name}`, price: x.price[v.id], priceCurrency: 'CZK', url: S.url + su(x) })) };
  const p = { path: su(x), title: x.title, description: x.description, ogImage: x.img };
  return head(p, `<script type="application/ld+json">${JSON.stringify(ld)}</script>`) + header('sluzby') + `
<div class="svc-hero"><div class="wrap">
  <div>
    <div class="crumbs"><a href="/">Úvod</a> › <a href="${u('sluzby')}">Služby</a> › ${name}</div>
    <h1>${name}${prog ? ' – ' + x.tag.toLowerCase() : ''}</h1>
    <p class="lead">${x.desc}</p>
    <div class="facts">
      ${D.vehicles.map(v => `<div><b>${fmt(x.price[v.id])}</b><span>${v.name}</span></div>`).join('')}
      <div><b>${fmtTime(x.time)}</b><span>doba čištění</span></div>
    </div>
    <div class="hero-cta"><a class="btn btn-primary btn-lg" href="${u('rezervace')}">${svg('i-cal')}Objednat ${prog ? x.acc : 'program'}</a><a class="btn btn-ghost btn-lg" href="tel:${S.phoneIntl}">${svg('i-phone')}${S.phone}</a></div>
  </div>
  <img src="/${x.img}" alt="${name}" width="1400" height="1050" fetchpriority="high">
</div></div>
<section class="svc-body"><div class="wrap">
  <div>
    <h2>Co program zahrnuje</h2>
    <ul class="inc">${x.includes.map(i => `<li>${svg('i-check')}<span>${i}</span></li>`).join('')}</ul>
    <h2>Pro koho se hodí</h2>
    <p style="max-width:64ch">${x.forWho}</p>
    <h2>Cena podle typu vozidla</h2>
    <div class="ptable-wrap"><table class="ptable"><thead><tr><th>Vozidlo</th><th>Cena</th><th>Doba</th></tr></thead><tbody>
      ${D.vehicles.map(v => `<tr><td class="n">${name} – ${v.name}<br><small style="font-weight:500;color:var(--muted)">${v.long}</small></td><td class="p" data-l="Cena">${fmt(x.price[v.id])}</td><td class="d">${fmtTime(x.time)}</td></tr>`).join('')}
    </tbody></table></div>
    <p style="max-width:64ch;color:var(--muted);margin-top:16px">${prog ? 'Program lze doplnit o kterýkoliv doplňkový program – v jednom termínu, bez dalšího objednávání.' : 'Doplňkový program lze objednat samostatně, nebo přidat k programu Jednička či Dvojka – v jednom termínu, bez dalšího objednávání.'} Ceny jsou konečné včetně DPH. Před příjezdem prosím vykliďte osobní věci z interiéru; při nadměrném znečištění vás na případný doplatek upozorníme předem.</p>
  </div>
  <div>
    <div class="aside-box">
      <h3>${prog ? 'Hodí se doplnit o' : 'Další doplňkové programy'}</h3>
      <ul>${related.map(r => `<li><a href="${su(r)}"><span>${fullName(r)}</span><span>od ${fmt(r.price.sedan)}</span></a></li>`).join('')}</ul>
    </div>
    ${prog ? `<div class="aside-box" style="margin-top:14px"><h3>Porovnat s ${x.id === 'jednicka' ? 'Dvojkou' : 'Jedničkou'}</h3><p style="color:var(--muted);font-size:.95rem;margin:0 0 12px">${x.id === 'jednicka' ? 'Dvojka přidává tepování sedaček, všechna skla, dveře, plasty a kůži – pro auta, která mají vypadat jako nová.' : 'Jednička je rychlá údržba bez tepování – stačí, když je auto jen zaprášené.'}</p><a class="btn btn-ghost btn-sm" href="${su(byId(x.id === 'jednicka' ? 'dvojka' : 'jednicka'))}">Zobrazit program</a></div>` : ''}
    <div class="aside-box" style="margin-top:14px"><h3>Ceník všech programů</h3><p style="color:var(--muted);font-size:.95rem;margin:0 0 12px">Kompletní ceny pro sedan, SUV/MPV i dodávky na jednom místě.</p><a class="btn btn-ghost btn-sm" href="${u('cenik')}">Otevřít ceník</a></div>
  </div>
</div></section>
${bandReserve(`Objednat ${name}`, 'Vyberte si volný termín online – potvrzení dostanete okamžitě.')}
` + footer();
}

function cenikPage() {
  return head(PAGES.cenik) + header('cenik') + `
${pageHead('Ceník čištění interiérů aut', 'Ceny jsou konečné včetně DPH. Platí zvlášť pro sedan (osobní auto), SUV/MPV a dodávky. Každý doplňkový program lze objednat i samostatně.')}
<section><div class="wrap">
  ${priceTable()}
  <p style="margin-top:18px;color:var(--muted);font-size:.95rem">Dodávky mají stejné časy čištění jako SUV/MPV, cena odpovídá většímu rozsahu interiéru. Vyzvednutí a přistavení vozu účtujeme podle vzdálenosti – cenu domluvíme předem po telefonu. Speciální požadavky prosím konzultujte před objednáním. Firemní zákazníci a autobazary: <a href="${u('firmy')}">individuální programy a ceny</a>.</p>
</div></section>
${bandReserve('Nevíte, který program vybrat?', 'Zavolejte nám – poradíme podle stavu auta. Nebo rovnou rezervujte termín online.')}
` + footer();
}

function rezervacePage() {
  return head(PAGES.rezervace, '<meta name="robots" content="noindex, follow">') + header('rezervace') + `
${pageHead('Rezervace termínu', `Vyberte si službu a volný termín – potvrzení dostanete okamžitě. Raději voláte? <a href="tel:${S.phoneIntl}">${S.phone}</a>`)}
<section class="tight"><div class="wrap">
  <div class="resv-top"><div>
    <h2>Vyberte službu a termín</h2>
    <p style="color:var(--muted);max-width:60ch;margin:0">Rezervace běží přímo tady na webu. Vyberte službu podle typu vozidla (sedan / SUV-MPV / dodávka), den a čas – potvrzení dostanete e-mailem a před termínem vám pošleme připomínku. Rezervaci můžete kdykoliv změnit nebo zrušit přes odkaz v potvrzení.</p>
  </div></div>
  <div class="resv-frame"><iframe src="${S.reservio}" title="Online rezervace – Čistě v autě" loading="lazy" allow="payment" referrerpolicy="no-referrer-when-downgrade"></iframe></div>
  <p class="hint" style="font-size:.9rem;color:var(--muted);margin:14px 0 0">Nenačítá se formulář? Otevřete rezervaci <a href="${S.reservio}" target="_blank" rel="noopener">v novém okně</a>, nebo zavolejte na <a href="tel:${S.phoneIntl}">${S.phone}</a>. Potřebujete auto vyzvednout nebo máte speciální požadavek? Napište to do poznámky v rezervaci. Před příjezdem prosím vykliďte osobní věci z interiéru.</p>
</div></section>
` + footer();
}

function stkPage() {
  return head(PAGES.stk) + header('stk') + `
${pageHead('STK a úkony v registru vozidel', 'Novinka ve službách Čistě v autě. Zprostředkujeme technickou kontrolu i veškeré úkony v registru silničních vozidel – převod auta, evidenční kontrolu, změnu vlastníka. O nic se nestaráte, vše zařídíme za vás.')}
<section><div class="wrap">
  <div class="cards3">
    <div class="card"><div class="ic">${svg('i-doc')}</div><h3>Převod vozidla</h3><p>Přepis auta na nového majitele včetně vyřízení na úřadě. Vy jen podepíšete plnou moc.</p></div>
    <div class="card"><div class="ic">${svg('i-check')}</div><h3>Evidenční kontrola a STK</h3><p>Přistavíme auto na kontrolu, vyřídíme protokol a vrátíme vám ho zpět – ideálně rovnou vyčištěné.</p></div>
    <div class="card"><div class="ic">${svg('i-key')}</div><h3>Změny v registru</h3><p>Změna vlastníka či provozovatele, zápis údajů, vyřazení z provozu. Poradíme, co budete potřebovat.</p></div>
  </div>
  <div class="split" style="margin-top:56px">
    <div>
      <h2>Jak to probíhá</h2>
      <ul>
        <li><div class="ic">${svg('i-phone')}</div><div><b>Zavoláte na ${S.phone}</b><span>Řeknete, co potřebujete vyřídit. Rovnou vám řekneme, jaké doklady připravit.</span></div></li>
        <li><div class="ic">${svg('i-doc')}</div><div><b>Předáte doklady a plnou moc</b><span>Technický průkaz, občanský průkaz a podepsanou plnou moc – ostatní je na nás.</span></div></li>
        <li><div class="ic">${svg('i-check')}</div><div><b>Vyřídíme a vrátíme</b><span>Hotové doklady si vyzvednete u nás na provozovně, nebo je přivezeme s vyčištěným autem.</span></div></li>
      </ul>
      <p style="margin-top:24px"><a class="btn btn-primary" href="tel:${S.phoneIntl}">${svg('i-phone')}Zavolat ${S.phone}</a></p>
    </div>
    <img src="/img/volant-para.jpg" alt="Auto zákazníka před naší provozovnou" width="1400" height="1050" loading="lazy">
  </div>
</div></section>
` + footer();
}

function poukazyPage() {
  return head(PAGES.poukazy, '<script src="https://www.voucherino.com/dist/iframe/v2/js/partner.min.js" defer></script>') + header('poukazy') + `
${pageHead('Dárkový poukaz na čištění interiéru', 'Darujte dokonale čisté auto – zážitek z vozu jako nového potěší každého řidiče. Skvělý dárek k narozeninám, svátku, Vánocům nebo jen tak.')}
<section class="tight"><div class="wrap"><div class="voucher">
  <img src="/img/voucher.jpg" alt="Dárkový poukaz Čistě v autě" width="1262" height="624">
  <div>
    <h2>Koupíte online za dvě minuty</h2>
    <p>Poukaz vystavíme na konkrétní program. Zaplatíte kartou či v hotovosti. Poukaz vám přijde e-mailem, nebo si ho vyzvednete osobně u nás – ideální i jako dárek na poslední chvíli. Obdarovaný si pak sám vybere termín, který mu vyhovuje.</p>
    <ul class="proof" style="grid-template-columns:1fr;margin:18px 0 26px">
      <li>${svg('i-check')}Na program Jednička, Dvojka nebo jakýkoliv doplňující program</li>
      <li>${svg('i-check')}Elektronicky e-mailem hned po zaplacení, nebo tištěný k vyzvednutí na provozovně</li>
      <li>${svg('i-check')}Uplatnění po předchozí rezervaci termínu</li>
    </ul>
    <div class="hero-cta">
      <a class="btn btn-primary btn-lg" href="#koupit">${svg('i-gift')}Vybrat a koupit poukaz</a>
      <a class="btn btn-ghost btn-lg" href="tel:${S.phoneIntl}">${svg('i-phone')}${S.phone}</a>
    </div>
  </div>
</div></div></section>
<section id="koupit" class="tight"><div class="wrap">
  <h2>Vyberte si poukaz</h2>
  <div id="voucherino" data-lang="cs" data-cid="novasave-s-r-o" data-iid="ciste-v-aute" data-scrolly="64" data-allow="payment" data-allowpaymentrequest="true" data-disablescrollonload="false"></div>
  <p class="hint" style="font-size:.9rem;color:var(--muted);margin-top:12px">Prodej poukazů zajišťuje Voucherino. Pokud se nabídka nenačte, zavolejte na <a href="tel:${S.phoneIntl}">${S.phone}</a> – poukaz připravíme ručně.</p>
</div></section>
` + footer();
}

function firmyPage() {
  return head(PAGES.firmy) + header('firmy') + `
${pageHead('Čistě v autě Business – péče o firemní vozy', 'Služební auta, flotily, autobazary a autopůjčovny. Pravidelné čištění interiérů bez starostí – individuální programy, jedna faktura měsíčně, vyzvednutí u vás ve firmě.')}
<section><div class="wrap">
  <div class="cards3">
    <div class="card"><div class="ic">${svg('i-car')}</div><h3>Služební vozy a flotily</h3><p>Pravidelný program údržby podle počtu vozů – třeba každý vůz jednou za čtvrt roku. Auto vyzvedneme u vás a vrátíme vyčištěné, provoz firmy nepřerušíte.</p></div>
    <div class="card"><div class="ic">${svg('i-sparkle')}</div><h3>Autobazary a prodejci</h3><p>Interiér jako u nového vozu zvedá cenu i rychlost prodeje. Připravíme individuální program – rozsah prací, délku i cenu – přesně pro vaši nabídku vozů.</p></div>
    <div class="card"><div class="ic">${svg('i-key')}</div><h3>Vrácení leasingu a předání vozu</h3><p>Před vrácením leasingové společnosti nebo předáním vozu novému kolegovi: hloubkové čištění, ozón, ošetření kůže a plastů. Bez srážek za znečištěný interiér.</p></div>
  </div>
  <div class="split" style="margin-top:56px">
    <img src="/img/provozovna.jpg" alt="Provozovna Čistě v autě v Plzni" width="800" height="600" loading="lazy">
    <div>
      <h2>Jak spolupráce funguje</h2>
      <ul>
        <li><div class="ic">${svg('i-phone')}</div><div><b>Domluvíme rozsah</b><span>Kolik vozů, jak často a v jakém stavu bývají. Podle toho sestavíme program a cenu – u pravidelné spolupráce výhodnější než ceník.</span></div></li>
        <li><div class="ic">${svg('i-cal')}</div><div><b>Pevné termíny</b><span>Vyhradíme vám opakující se termíny, nebo auta vyzvedáváme podle dohody přímo u vás.</span></div></li>
        <li><div class="ic">${svg('i-doc')}</div><div><b>Fakturace a platba</b><span>Jedna faktura měsíčně, platba převodem, kartou nebo CCS kartou. Předávací protokol ke každému vozu na přání.</span></div></li>
      </ul>
      <div class="hero-cta" style="margin-top:24px">
        <a class="btn btn-primary btn-lg" href="tel:${S.phoneIntl}">${svg('i-phone')}Zavolat ${S.phone}</a>
        <a class="btn btn-ghost btn-lg" href="mailto:${S.email}?subject=Čistě v autě Business – poptávka">${svg('i-mail')}Napsat e-mail</a>
      </div>
    </div>
  </div>
</div></section>
` + footer();
}

function onasPage() {
  return head(PAGES.onas) + header('onas') + `
${pageHead('Ruční čištění a tepování interiérů aut v Plzni', 'Profesionální čištění a mokré tepování interiérů vozidel, dezinfekce ozónem, ošetření a impregnace kůže i plastů v Plzni.')}
<section><div class="wrap">
  <div class="split">
    <img src="/img/provozovna.jpg" alt="Naše provozovna v Plzni na Slovanech" width="800" height="600" loading="lazy">
    <div class="prose">
      <h2>Kdo jsme</h2>
      <p>Čistě v autě je provozovna v Plzni na Slovanech, kde se věnujeme jedné věci: interiérům aut. Žádná myčka na běžícím pásu – každé auto projde rukama člověka, který ví, co dělá.</p>
      <h2>Jak pracujeme</h2>
      <p>Používáme moderní technologie – parní čištění, mokré tepování, ozónovou dezinfekci – a ekologické čisticí prostředky, které jsou bezpečné pro děti i alergiky. Klademe důraz na detail: mezidveřní prostory, těsnění, hrdlo nádrže nebo kapsičky ve dveřích, na které se při běžném úklidu zapomíná.</p>
      <p>Každé auto po čištění provoníme profesionální vůní a na přání ošetříme povrchy ochrannou kosmetikou, aby interiér vydržel krásný co nejdéle.</p>
      <h2>Kde nás najdete</h2>
      <p>${S.street}, ${S.city}. Parkování přímo před provozovnou.</p>
    </div>
  </div>
  <div class="cards3" style="margin-top:56px">
    <div class="card"><div class="ic">${svg('i-car')}</div><h3>Pro rodiny</h3><p>Drobky, pyl, chlupy od psa – známe to. Dvojka s ozónem vrátí autu svěžest a zbaví ho alergenů.</p></div>
    <div class="card"><div class="ic">${svg('i-sparkle')}</div><h3>Před prodejem auta</h3><p>Čistý interiér zvedne cenu i dojem při prohlídce. Rovnou zařídíme i převod a evidenční kontrolu.</p></div>
    <div class="card"><div class="ic">${svg('i-doc')}</div><h3>Pro firmy a flotily</h3><p>Pravidelná péče o služební vozy, platba CCS kartou, vyzvednutí přímo u vás ve firmě. <a href="${u('firmy')}">Čistě v autě Business</a></p></div>
  </div>
</div></section>
` + footer();
}

function kontaktPage() {
  return head(PAGES.kontakt) + header('kontakt') + `
${pageHead('Kontakt', 'Nejrychlejší je zavolat. Napsat nám můžete e-mailem nebo přes formulář – ozveme se zpět obvykle do jednoho pracovního dne.')}
<section><div class="wrap"><div class="contact">
  <div class="contact-cards">
    <div class="ccard"><div class="ic">${svg('i-phone')}</div><div><b>Objednávky</b><a href="tel:${S.phoneIntl}">${S.phone}</a><div class="l">Provozovna: <a href="tel:${S.phone2Intl}">${S.phone2}</a></div></div></div>
    <div class="ccard"><div class="ic">${svg('i-mail')}</div><div><b>E-mail</b><a href="mailto:${S.email}">${S.email}</a></div></div>
    <div class="ccard"><div class="ic">${svg('i-pin')}</div><div><b>Kde nás najdete</b>${S.street}<br>${S.city}<div class="l">Parkování přímo před provozovnou</div></div></div>
    <div class="ccard"><div class="ic">${svg('i-clock')}</div><div style="flex:1"><b>Provozní doba</b>${HOURS}</div></div>
    <div class="ccard"><div class="ic">${svg('i-doc')}</div><div><b>Provozovatel</b>${S.operator}<div class="l">IČ: ${S.ico}</div></div></div>
  </div>
  <div>
    ${mapEmbed(340)}
    <form class="form-card" id="contactForm" style="margin-top:20px" method="POST" action="https://formsubmit.co/${S.email}" novalidate>
      <h3>Napište nám</h3>
      <input type="hidden" name="_subject" value="Zpráva z webu cistevaute.cz">
      <input type="hidden" name="_template" value="table">
      <input type="hidden" name="_captcha" value="false">
      <input type="text" name="_honey" style="display:none" tabindex="-1" autocomplete="off">
      <div class="row2">
        <div class="fg"><label for="cName">Jméno a příjmení</label><input id="cName" name="Jméno" required autocomplete="name"></div>
        <div class="fg"><label for="cPhone">Telefon</label><input id="cPhone" name="Telefon" type="tel" autocomplete="tel" inputmode="tel"></div>
      </div>
      <div class="fg"><label for="cMail">E-mail</label><input id="cMail" name="email" type="email" required autocomplete="email"></div>
      <div class="fg"><label for="cMsg">Zpráva</label><textarea id="cMsg" name="Zpráva" rows="4" required></textarea></div>
      <div class="fg"><label class="check"><input type="checkbox" id="cGdpr" required><span>Souhlasím se zpracováním osobních údajů pro vyřízení dotazu. <a href="${u('gdpr')}">Zásady ochrany osobních údajů</a></span></label></div>
      <p class="err" id="cErr">Doplňte prosím jméno, e-mail, zprávu a souhlas.</p>
      <button class="btn btn-primary" type="submit" id="cSend">${svg('i-mail')}Odeslat zprávu</button>
      <div class="done" id="cDone" style="margin-top:16px"><h3>Zpráva odeslána</h3><p style="margin:0">Děkujeme, ozveme se vám obvykle do jednoho pracovního dne. Spěchá to? Zavolejte na <a href="tel:${S.phoneIntl}">${S.phone}</a>.</p></div>
      <div class="done" id="cFail" style="margin-top:16px;background:#FDECEC;border-color:#F3B4B4"><h3 style="color:#9B1C1C">Zprávu se nepodařilo odeslat</h3><p style="margin:0">Napište nám prosím přímo na <a href="mailto:${S.email}">${S.email}</a> nebo zavolejte na <a href="tel:${S.phoneIntl}">${S.phone}</a>.</p></div>
    </form>
  </div>
</div></div></section>
` + footer();
}

function gdprPage() {
  return head(PAGES.gdpr) + header('gdpr') + `
${pageHead('Zásady ochrany osobních údajů')}
<section><div class="wrap prose">
<p>Tyto zásady popisují, jak společnost <b>${S.operator}</b>, IČ ${S.ico}, provozovna ${S.street}, ${S.city} (dále „my“ nebo „správce“), zpracovává osobní údaje zákazníků a návštěvníků webu cistevaute.cz v souladu s nařízením (EU) 2016/679 (GDPR) a zákonem č. 110/2019 Sb., o zpracování osobních údajů.</p>
<h2>Jaké údaje zpracováváme a proč</h2>
<ul>
<li><b>Rezervace termínu</b> – jméno a příjmení, telefon, e-mail, typ vozidla, případně SPZ a poznámka k zakázce. Účel: uzavření a plnění smlouvy o poskytnutí služby (čl. 6 odst. 1 písm. b) GDPR), potvrzení a připomenutí termínu. Rezervace jsou zpracovávány v rezervačním systému Reservio (Reservio s.r.o.), který vystupuje jako zpracovatel.</li>
<li><b>Kontaktní formulář a e-mail</b> – jméno, telefon, e-mail a obsah zprávy. Účel: vyřízení vašeho dotazu (oprávněný zájem, čl. 6 odst. 1 písm. f) GDPR).</li>
<li><b>Dárkové poukazy</b> – údaje kupujícího a případně obdarovaného nutné k vystavení a uplatnění poukazu. Prodej zajišťuje služba Voucherino (zpracovatel); platební údaje zpracovává výhradně platební brána.</li>
<li><b>Fakturační údaje</b> – u firemních zákazníků a při vystavení daňového dokladu. Účel: plnění zákonných povinností (účetní a daňové předpisy), čl. 6 odst. 1 písm. c) GDPR.</li>
<li><b>Zprostředkování STK a úkonů v registru vozidel</b> – údaje z technického průkazu, údaje o vlastníkovi a plná moc. Účel: plnění smlouvy o zprostředkování.</li>
</ul>
<h2>Doba uchování</h2>
<p>Údaje z rezervací a komunikace uchováváme po dobu nezbytnou k vyřízení zakázky a dále nejdéle 3 roky pro případ reklamace nebo sporu. Účetní a daňové doklady uchováváme po dobu stanovenou zákonem (zpravidla 10 let).</p>
<h2>Komu údaje předáváme</h2>
<p>Údaje předáváme pouze zpracovatelům nezbytným pro poskytnutí služby: rezervační systém Reservio, prodej poukazů Voucherino, hosting webu (Vercel Inc.), účetní a daňový poradce, a orgánům veřejné moci, pokud nám to ukládá zákon (např. při úkonech v registru vozidel). Údaje neprodáváme ani nepředáváme třetím stranám pro marketingové účely.</p>
<h2>Cookies a mapy</h2>
<p>Web používá pouze technicky nezbytné cookies. Vložené služby třetích stran (Google Maps, Reservio, Voucherino) mohou používat vlastní cookies podle svých zásad; načítají se až při zobrazení příslušné stránky.</p>
<h2>Vaše práva</h2>
<p>Máte právo na přístup ke svým údajům, jejich opravu nebo výmaz, omezení zpracování, přenositelnost a právo vznést námitku proti zpracování založenému na oprávněném zájmu. Žádost pošlete na <a href="mailto:${S.email}">${S.email}</a>. Pokud se domníváte, že zpracování porušuje právní předpisy, můžete podat stížnost u Úřadu pro ochranu osobních údajů (www.uoou.cz).</p>
<p style="color:var(--muted);font-size:.9rem">Tyto zásady jsou účinné od ${new Date().toLocaleDateString('cs-CZ')}.</p>
</div></section>
` + footer();
}

function vopPage() {
  return head(PAGES.vop) + header('vop') + `
${pageHead('Všeobecné obchodní podmínky')}
<section><div class="wrap prose">
<h2>1. Poskytovatel</h2>
<p>${S.operator}, IČ ${S.ico}, provozovna ${S.street}, ${S.city}, telefon ${S.phone}, e-mail ${S.email} (dále „poskytovatel“). Tyto podmínky upravují poskytování služeb čištění interiérů vozidel, doplňkových programů, zprostředkování STK a úkonů v registru vozidel a prodej dárkových poukazů.</p>
<h2>2. Objednávka a rezervace</h2>
<p>Služby lze objednat online přes rezervační systém na webu cistevaute.cz, telefonicky nebo osobně. Rezervace je závazná okamžikem jejího potvrzení poskytovatelem (e-mailem, SMS nebo telefonicky). Zákazník uvádí typ vozidla (sedan, SUV/MPV, dodávka); cena se řídí platným ceníkem pro daný typ vozidla v den objednávky.</p>
<h2>3. Ceny a platba</h2>
<p>Ceny uvedené v ceníku jsou konečné včetně DPH. Platba probíhá po provedení služby na provozovně – hotově, platební kartou nebo CCS kartou; firemním zákazníkům na základě dohody převodem na fakturu. Při nadměrném znečištění vozidla nebo nutnosti vyklizení osobních věcí může být účtován příplatek, na který poskytovatel zákazníka upozorní před zahájením prací.</p>
<h2>4. Zrušení a změna termínu</h2>
<p>Rezervaci lze bezplatně zrušit nebo změnit nejpozději 24 hodin před sjednaným termínem – přes odkaz v potvrzení rezervace nebo telefonicky. Při pozdějším zrušení nebo nedostavení se bez omluvy může poskytovatel požadovat storno poplatek ve výši 30 % ceny objednané služby. Poskytovatel může termín ze závažných důvodů přesunout; v takovém případě nabídne nejbližší náhradní termín.</p>
<h2>5. Předání a převzetí vozidla</h2>
<p>Zákazník přistaví vozidlo s vyklizeným interiérem (osobní věci, cennosti, doklady). Poskytovatel neodpovídá za věci ponechané ve vozidle. Vozidlo je po dobu poskytování služby zaparkováno v prostorách provozovny. Při vyzvednutí a přistavení vozidla zákazníkovi je cena dopravy sjednána předem; zákazník předá klíče a vozidlo s dostatkem pohonných hmot pro přepravu.</p>
<h2>6. Rozsah služby a reklamace</h2>
<p>Rozsah jednotlivých programů je popsán na webu. Některé skvrny a poškození (vypálené, vybledlé, hluboce zapracované, poškozený materiál) nelze zcela odstranit; poskytovatel na takové případy upozorní. Zákazník je povinen vozidlo při převzetí prohlédnout a zjevné vady reklamovat ihned, ostatní bez zbytečného odkladu, nejpozději do 24 měsíců. Reklamaci lze uplatnit osobně, telefonicky nebo e-mailem; vyřízena bude nejpozději do 30 dnů.</p>
<h2>7. Dárkové poukazy</h2>
<p>Dárkový poukaz je vystaven na konkrétní program a platí po dobu uvedenou na poukazu (není-li uvedeno jinak, 12 měsíců od vystavení). Uplatnit jej lze po předchozí rezervaci termínu; nevyčerpaná hodnota se neproplácí v hotovosti. Při online nákupu platí podmínky provozovatele platební služby; spotřebitel má právo odstoupit od smlouvy o koupi poukazu do 14 dnů od jeho doručení, pokud poukaz nebyl uplatněn.</p>
<h2>8. Zprostředkování STK a úkonů v registru vozidel</h2>
<p>Poskytovatel zajišťuje tyto úkony na základě plné moci udělené zákazníkem. Správní poplatky a cena technické kontroly se hradí zvlášť podle skutečné výše. Poskytovatel neodpovídá za výsledek technické kontroly ani za rozhodnutí správního orgánu.</p>
<h2>9. Ochrana osobních údajů</h2>
<p>Zpracování osobních údajů se řídí dokumentem <a href="${u('gdpr')}">Zásady ochrany osobních údajů</a>.</p>
<h2>10. Řešení sporů a závěrečná ustanovení</h2>
<p>Spotřebitel má právo na mimosoudní řešení sporu u České obchodní inspekce (www.coi.cz). Právní vztahy se řídí právem České republiky, zejména občanským zákoníkem a zákonem o ochraně spotřebitele. Tyto podmínky jsou účinné od ${new Date().toLocaleDateString('cs-CZ')}; poskytovatel je může změnit, pro již uzavřené objednávky platí znění účinné v den objednávky.</p>
</div></section>
` + footer();
}

function notFoundPage() {
  return head({ path: '/404', title: 'Stránka nenalezena | Čistě v autě', description: 'Stránka nebyla nalezena.' }, '<meta name="robots" content="noindex">') + header('') + `
${pageHead('Stránka nenalezena', 'Tahle adresa u nás neexistuje – možná se web mezitím změnil. Zkuste některou z těchto stránek:')}
<section><div class="wrap"><div class="cards3">
  <div class="card"><h3><a href="${u('sluzby')}">Služby a programy</a></h3><p>Jednička, Dvojka a devět doplňkových programů.</p></div>
  <div class="card"><h3><a href="${u('cenik')}">Ceník</a></h3><p>Ceny pro sedan, SUV/MPV i dodávky.</p></div>
  <div class="card"><h3><a href="${u('rezervace')}">Rezervace termínu</a></h3><p>Volné termíny online.</p></div>
</div></div></section>
` + footer();
}

/* ---------- BUILD ---------- */
const BUILD_ID = Date.now().toString(36);
fs.rmSync(OUT, { recursive: true, force: true });
fs.mkdirSync(OUT, { recursive: true });
const write = (file, html) => { fs.mkdirSync(path.dirname(path.join(OUT, file)), { recursive: true }); fs.writeFileSync(path.join(OUT, file), html); };

write('index.html', homePage());
write('cisteni-interieru-aut.html', sluzbyPage());
ALL.forEach(x => write(x.slug + '.html', servicePage(x)));
write('cenik.html', cenikPage());
write('rezervace.html', rezervacePage());
write('stk-a-registr.html', stkPage());
write('darkove-poukazy.html', poukazyPage());
write('pro-firmy.html', firmyPage());
write('o-nas.html', onasPage());
write('kontakt.html', kontaktPage());
write('ochrana-osobnich-udaju.html', gdprPage());
write('vseobecne-obchodni-podminky.html', vopPage());
write('404.html', notFoundPage());

// statické soubory
fs.copyFileSync(path.join(__dirname, 'src/style.css'), path.join(OUT, 'style.css'));
fs.copyFileSync(path.join(__dirname, 'src/app.js'), path.join(OUT, 'app.js'));
fs.cpSync(path.join(__dirname, 'img'), path.join(OUT, 'img'), { recursive: true });
fs.cpSync(path.join(__dirname, 'src/api'), path.join(OUT, 'api'), { recursive: true, filter: p => !p.includes('/cache') });

// sitemap + robots
const urls = [
  ['/', '1.0', 'weekly'], [u('sluzby'), '0.9', 'monthly'], ...ALL.map(x => [su(x), '0.8', 'monthly']), [u('cenik'), '0.9', 'monthly'],
  [u('firmy'), '0.7', 'monthly'], [u('stk'), '0.7', 'monthly'], [u('poukazy'), '0.7', 'monthly'], [u('onas'), '0.5', 'yearly'], [u('kontakt'), '0.8', 'yearly'], [u('gdpr'), '0.2', 'yearly'], [u('vop'), '0.2', 'yearly']
];
write('sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.map(([p, pr, f]) => `  <url><loc>${S.url}${p}</loc><lastmod>${TODAY}</lastmod><changefreq>${f}</changefreq><priority>${pr}</priority></url>`).join('\n')}\n</urlset>\n`);
write('site.webmanifest', JSON.stringify({ name: 'Čistě v autě', short_name: 'Čistě v autě', start_url: '/', display: 'browser', background_color: '#ffffff', theme_color: '#DC0000', icons: [{ src: '/img/icon-192.png', sizes: '192x192', type: 'image/png' }, { src: '/img/icon-512.png', sizes: '512x512', type: 'image/png' }] }, null, 2));
fs.copyFileSync(path.join(__dirname, 'img/favicon.ico'), path.join(OUT, 'favicon.ico'));
write('robots.txt', `User-agent: *\nAllow: /\nDisallow: /rezervace\nDisallow: /api/\n\n# AI asistenti a vyhledavace mohou web cist\nUser-agent: GPTBot\nAllow: /\nUser-agent: ClaudeBot\nAllow: /\nUser-agent: PerplexityBot\nAllow: /\nUser-agent: Google-Extended\nAllow: /\nUser-agent: OAI-SearchBot\nAllow: /\n\nSitemap: ${S.url}/sitemap.xml\n`);
write('llms.txt', `# Čistě v autě – čištění interiérů aut v Plzni

> Ruční čištění a mokré tepování interiérů vozidel, dezinfekce ozónem, ošetření a impregnace kůže i plastů. Provozovna Plzeň-Slovany, ${S.street}. Objednávky ${S.phone}, ${S.email}. Online rezervace: ${S.url}${u('rezervace')}. Provozovatel ${S.operator}, IČ ${S.ico}.

## Otevírací doba
- Pondělí–pátek 7:30–16:00; večer Po–Pá a sobota po předchozí domluvě; neděle zavřeno.

## Programy a ceny (sedan / SUV-MPV / dodávka, včetně DPH)
${ALL.map(x => `- ${fullName(x)} – ${fmt(x.price.sedan)} / ${fmt(x.price.suv)} / ${fmt(x.price.van)}, ${fmtTime(x.time)}. ${x.desc} Zahrnuje: ${x.includes.join(', ')}. ${S.url}${su(x)}`).join('\n')}

## Další služby
- Zprostředkování STK, evidenční kontroly a převodu vozidla: ${S.url}${u('stk')}
- Dárkové poukazy (online přes Voucherino): ${S.url}${u('poukazy')}
- Firemní vozy, flotily, autobazary (Čistě v autě Business): ${S.url}${u('firmy')}
- Vyzvednutí a přistavení vozu po domluvě, platba hotově, kartou i CCS kartou.

## Časté dotazy
${D.faq.map(([q, a]) => `- ${q} ${a}`).join('\n')}

## Stránky
- Ceník: ${S.url}${u('cenik')}
- Služby: ${S.url}${u('sluzby')}
- Kontakt: ${S.url}${u('kontakt')}
`);

// .htaccess – pro případ hostování na klasickém Apache hostingu (na Vercelu se ignoruje)
write('.htaccess', `# Čistě v autě – čisté URL a přesměrování (Apache)
Options -Indexes
AddDefaultCharset UTF-8
RewriteEngine On
RewriteCond %{HTTPS} off
RewriteRule ^ https://%{HTTP_HOST}%{REQUEST_URI} [L,R=301]
RewriteCond %{HTTP_HOST} ^www\.(.+)$ [NC]
RewriteRule ^ https://%1%{REQUEST_URI} [L,R=301]
# staré WordPress adresy
RewriteRule ^sluzby-cenik/?$ /cenik [R=301,L]
RewriteRule ^voucher/?$ /darkove-poukazy [R=301,L]
RewriteRule ^sluzby/?$ /cisteni-interieru-aut [R=301,L]
RewriteRule ^objednavka/?$ /rezervace [R=301,L]
RewriteRule ^(feed|comments/feed|index\.php)/?$ / [R=301,L]
# odstranit koncové lomítko
RewriteCond %{REQUEST_FILENAME} !-d
RewriteRule ^(.+)/$ /$1 [R=301,L]
# čisté URL → .html
RewriteCond %{REQUEST_FILENAME} !-f
RewriteCond %{REQUEST_FILENAME}.html -f
RewriteRule ^(.+)$ $1.html [L]
ErrorDocument 404 /404.html
<IfModule mod_expires.c>
  ExpiresActive On
  ExpiresByType image/jpeg "access plus 1 year"
  ExpiresByType image/png "access plus 1 year"
  ExpiresByType text/css "access plus 1 week"
  ExpiresByType application/javascript "access plus 1 week"
</IfModule>
`);

console.log('Build OK →', OUT, '|', fs.readdirSync(OUT).filter(f => f.endsWith('.html')).length, 'stránek');
