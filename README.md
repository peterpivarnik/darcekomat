# Darčekomat 🎁

Náhodný automat na tipy na darčeky pre deti – na Vianoce aj na narodeniny.

## Spustenie

Stačí otvoriť `index.html` v prehliadači. Všetko (CSS, fonty, konfety) je v priečinku `assets/`, nič sa nenačítava z internetu.

Príležitosť sa dá zvoliť aj odkazom: `index.html?p=vianoce` alebo `index.html?p=narodeniny`.

## Úprava štýlov

CSS sa generuje Tailwindom zo `src/input.css` do `assets/styles.css` (vygenerovaný súbor je v gite, aby stránka fungovala bez buildu).

```bash
npm install
npm run build   # jednorazovo
npm run watch   # počas úprav
```

Po každej zmene tried v `index.html`, `assets/js/` alebo `src/input.css` treba CSS znova vygenerovať.

## Darčeky

Databáza je v `assets/js/gifts.js` v poli `GIFTS` (tam sú aj texty príležitostí `OCCASIONS` a cenové pásma `BUDGETS`). Logika automatu je v `assets/js/app.js`. Každý darček má:

- `id` – stabilný identifikátor (ukladá sa do zoznamu prianí, **nemeniť**),
- `age` – vekové skupiny, `price` – orientačné rozpätie v €,
- `lean` *(voliteľné)* – `"boy"` / `"girl"`, darček len padá o niečo častejšie, nikdy sa nevylúči,
- `only` *(voliteľné)* – `"vianoce"` / `"narodeniny"`, ak sa hodí len na jednu príležitosť.

## Odkazy do obchodov (affiliate)

Darčeky s poľom `search` majú tlačidlo „Porovnať ceny“, ktoré vedie na vyhľadávanie na Heureka.sk. Pole `link` umožňuje odkázať na konkrétnu adresu (napr. produkt alebo kampaň z Dognetu).

Partnerské odkazy Heureka Affiliate sa zapínajú číslom pozície typu „Priamy odkaz“ v `SHOP.heurekaAffiliateId` (`assets/js/gifts.js`). Ku každému odkazu na heureka.sk sa potom pridá `#?haff=ČÍSLO&utm_medium=affiliate` a na stránke sa zobrazí upozornenie o partnerských odkazoch. Odkazy z poľa `link` mimo heureka.sk (napr. Dognet) zostanú bez zmeny.

### Produkty z Heureky pri tipe

Automat najprv vylosuje tip (podľa veku, rozpočtu a príležitosti) a počas točenia stiahne z jeho kategórie na Heureke (pole `heurekaCategory`) 10 najobľúbenejších produktov – cez skript Heureka Affiliate (`trixam.min.js`) a pozíciu „HTML bez štýlu“ pre kategórie (`SHOP.heurekaCategoryPositionId`). Ako darček sa zobrazí náhodný z nich v rozpočte (ak v rozpočte nie je žiadny, ten s najbližšou cenou), pod ním ďalšie 3 z tej istej kategórie. Keď sa produkty nenačítajú do 5 s (alebo tip kategóriu nemá), zobrazí sa všeobecný tip z nášho zoznamu. Jedna pozícia slúži pre všetky kategórie.

- **Filtre kategórií** (téma, typ, značka) sú v `assets/js/heureka-filters.js`. Každý filter vráti iných 10 produktov; pri zatočení sa načítajú 3 sady naraz (prednostne tie, ktoré cenou sedia do rozpočtu), takže automat vyberá z 20–30 produktov. Filter je časť adresy kategórie na Heureke, napr. `f:6147:114288` z `https://plysaci.heureka.sk/f:6147:114288/`. Cenový filter (`f:p:…`) server Heureky ignoruje, preto sú pri filtroch uložené bežné ceny.
- Používajte **koncové kategórie** (bez podkategórií) – nadradené kategórie nevracajú žiadne produkty.
- ID kategórie zistíte v administrácii Heureka Affiliate (Vybrať prvok → Kategórie → vybrať kategóriu → `data-trixam-categoryid` v kóde).
- Heureka produkty zobrazí len na registrovanej doméne (darcekovyautomat.sk), lokálne sa vždy zobrazí len tip z nášho zoznamu.
- Po pridaní kategórie skontrolujte, či medzi top produktmi nie sú nevhodné alebo zle zaradené položky.

Texty na stránke sa prihovárajú **rodičom**, nie deťom – pri reklame (affiliate odkazoch) je priame nabádanie detí na nákup zakázané.

## Nasadenie

Pri každom pushi do `main` sa stránka automaticky nasadí na GitHub Pages (`.github/workflows/pages.yml`). Zverejní sa len `index.html` a `assets/`.
