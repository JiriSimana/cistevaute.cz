# Čistě v autě – návrh nového webu

Demo nového webu pro cistevaute.cz (SmartCase Agency). Statický web bez build kroku – HTML, CSS a JavaScript.

## Struktura

- `index.html` – všechny stránky (hash routing: `#sluzby`, `#cenik`, `#objednavka`, `#stk`, `#voucher`, `#o-nas`, `#kontakt`, detail každé služby např. `#tepovani`)
- `style.css` – styly dle logomanuálu (Montserrat, červená #DC0000, černá, bílá)
- `app.js` – data služeb a ceník, kalkulačka, router, navigace
- `booking.js` – rezervační systém (zákaznický flow, Moje rezervace, Správa rezervací `#admin`, PIN 1234)
- `img/` – fotky a logo

## Rezervační systém (demo)

Rezervace se v této verzi ukládají jen lokálně v prohlížeči (`localStorage`). Vrstva `Store` v `booking.js` je připravená na napojení na backend (API + databáze, e-mail/SMS notifikace), zbytek kódu se nemění.

## Nasazení

Vercel: importovat repozitář, framework „Other“, bez build příkazu, output directory `.`.
