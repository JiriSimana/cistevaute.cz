# Čistě v autě – web

Statický web pro cistevaute.cz (návrh Ascendio). Bez frameworku: HTML se generuje skriptem `build.js` z dat v `src/data.json`.

## Struktura

- `build.js` – generátor stránek (hlavička, patička, SEO meta, JSON-LD, sitemap, robots) → výstup `dist/`
- `src/data.json` – programy, ceny (sedan / SUV-MPV / dodávka), texty detailů, FAQ, kontakty
- `src/style.css`, `src/app.js`, `src/icons.svg` – styly, klientský skript, ikony
- `img/` – fotky a loga
- `vercel.json` – build, clean URL, 301 přesměrování starých WordPress adres

## Stránky

`/` · `/cisteni-interieru-aut` · `/program-jednicka` · `/program-dvojka` · `/tepovani-aut` · `/znecisteny-interier` · `/ozonova-dezinfekce` · `/plasty-kuze-prahy` · `/cisteni-dveri` · `/sklo-a-zrcatka` · `/mezidverni-prostory` · `/cisteni-klimatizace` · `/palivova-nadrz` · `/cenik` · `/rezervace` · `/pro-firmy` · `/stk-a-registr` · `/darkove-poukazy` · `/o-nas` · `/kontakt` · `/ochrana-osobnich-udaju` · `/vseobecne-obchodni-podminky`

## Integrace

- Rezervace: Reservio (iframe `cistevaute.reservio.com`)
- Dárkové poukazy: Voucherino (widget `novasave-s-r-o / ciste-v-aute`)
- Kontaktní formulář: FormSubmit → objednavka@cistevaute.cz (první odeslání vyžaduje jednorázové potvrzení e-mailu)
- Google recenze: `api/reviews.php` (Places API New, cache 24 h). Klíč je v `src/api/config.php` (mimo git, vzor `config.sample.php`); při nasazení nahrát `dist/api/` včetně `config.php` a zajistit zapisovatelnou složku `api/cache/`

## Vývoj

```
node build.js        # vygeneruje dist/
npx serve dist       # lokální náhled
```

Vercel: build command `node build.js`, output `dist` (nastaveno ve `vercel.json`).
