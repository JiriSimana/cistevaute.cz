# Čistě v autě – návrh nového webu

Demo nového webu pro cistevaute.cz (Ascendio). Statický web bez build kroku – HTML, CSS a JavaScript.

## Struktura

- `index.html` – všechny stránky (hash routing: `#sluzby`, `#cenik`, `#objednavka`, `#stk`, `#voucher`, `#o-nas`, `#kontakt`, detail každé služby např. `#tepovani`)
- `style.css` – styly dle logomanuálu (Montserrat, červená #DC0000, černá, bílá)
- `app.js` – data služeb a ceník, kalkulačka, router, navigace
- `img/` – fotky a logo

## Rezervace a poukazy

Rezervace běží přes Reservio (vestavěný iframe cistevaute.reservio.com na stránce Rezervace), prodej poukazů přes Voucherino (widget na stránce Dárkový poukaz). Poptávkový a kontaktní formulář jsou zatím ukázkové (bez odeslání).

## Nasazení

Vercel: importovat repozitář, framework „Other“, bez build příkazu, output directory `.`.
