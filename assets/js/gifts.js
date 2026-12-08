// Dáta automatu: texty príležitostí, databáza darčekov, cenové pásma a nastavenie odkazov do obchodov.
// Načítava sa pred app.js – konštanty sú dostupné ako globálne.
// Stránka sa prihovára rodičom (nie deťom) – texty tak aj píšte.

// ===================== ODKAZY DO OBCHODOV =====================
const SHOP = {
    // Číslo pozície „Priamy odkaz“ z Heureka Affiliate (administrácia → Pozície).
    // Ku každému odkazu na Heureku sa pridá #?haff=ČÍSLO&utm_medium=affiliate.
    // Kým je null, odkazy sú bez provízie a na stránke sa nezobrazuje upozornenie o partnerských odkazoch.
    heurekaAffiliateId: 78481,

    // Pozícia „HTML bez štýlu“ pre kategórie (administrácia → Vybrať prvok → Kategórie).
    // Jedna pozícia slúži pre všetky kategórie – kategória sa mení podľa poľa `heurekaCategory` pri tipe.
    heurekaCategoryPositionId: 78482,

    // Vyhľadávanie na porovnávači cien pre darčeky, ktoré majú pole `search`
    searchUrl: query => `https://www.heureka.sk/?h%5Bfraze%5D=${encodeURIComponent(query)}`
};

// ===================== PRÍLEŽITOSTI =====================
const OCCASIONS = {
    vianoce: {
        title: "Ježiškov automat na darčeky 🎄 – tipy na vianočné darčeky pre deti",
        badge: "👼 Pomocník pre všetkých Ježiškov",
        heading: "Ježiškov automat na darčeky 🎁",
        subheading: "Neviete, čo dať dieťaťu pod stromček? Vyberte vek, zatočte automatom a nechajte sa inšpirovať.",
        idleEmoji: "🎄",
        idleTitle: "Pripravené na losovanie!",
        idleDesc: "Nastavte vek dieťaťa a stlačte veľké tlačidlo nižšie. Automat vám ponúkne tip na darček.",
        thinking: "Prehľadávame Ježiškov sklad...",
        listTitle: "📜 Vianočné tipy",
        emptyList: "Zatiaľ tu nič nie je. Keď padne tip, ktorý sa vám páči, kliknite na „Uložiť tip“.",
        copyHeader: "🎄 Tipy na vianočné darčeky:",
        particles: { symbols: ["❄", "❅", "❆", "•"], mode: "fall", count: 30, size: [10, 24], duration: [6, 14] },
        confettiColors: ["#dc2626", "#16a34a", "#fbbf24", "#ffffff"]
    },
    narodeniny: {
        title: "Narodeninový automat na darčeky 🎂 – tipy na darčeky pre deti",
        badge: "🎉 Narodeninový pomocník",
        heading: "Narodeninový automat na darčeky 🎂",
        subheading: "Blížia sa narodeniny a neviete, čím dieťa potešiť? Vyberte vek, zatočte automatom a nechajte sa inšpirovať.",
        idleEmoji: "🎁",
        idleTitle: "Pripravené na losovanie!",
        idleDesc: "Nastavte vek dieťaťa a stlačte veľké tlačidlo nižšie. Automat vám ponúkne tip na narodeninový darček.",
        thinking: "Hľadáme ten najlepší narodeninový darček...",
        listTitle: "🎈 Narodeninové tipy",
        emptyList: "Zatiaľ tu nič nie je. Keď padne tip, ktorý sa vám páči, kliknite na „Uložiť tip“.",
        copyHeader: "🎂 Tipy na narodeninový darček:",
        particles: { symbols: ["🎈", "🎈", "🎉", "✨", "🎊"], mode: "rise", count: 18, size: [18, 34], duration: [10, 18] },
        confettiColors: ["#c026d3", "#7c3aed", "#f472b6", "#facc15", "#38bdf8"]
    }
};

// ===================== DATABÁZA DARČEKOV =====================
// id: stabilný identifikátor (ukladá sa do zoznamu) – NEMENIŤ
// price: orientačné rozpätie v €
// lean: jemná preferencia ("boy" / "girl") – darček sa nikdy nevylúči, len padá o niečo častejšie
// only: darček sa ponúka len pri danej príležitosti
// search: hľadaný výraz pre porovnávač cien (bez neho sa tlačidlo „Porovnať ceny“ nezobrazí)
// heurekaCategory: ID kategórie na Heureke – pri tipe sa zobrazia jej najobľúbenejšie produkty
// link: voliteľná presná adresa (napr. konkrétny produkt alebo obchod) – má prednosť pred `search`;
//       odkazy na heureka.sk dostanú partnerský parameter automaticky, iné adresy zostanú bez zmeny
const GIFTS = [
    // 3 – 5 rokov
    { id: "magna-tiles", name: "Magnetická stavebnica (napr. Magna-Tiles)", desc: "Farebné priesvitné dieliky, z ktorých dieťa postaví svietiaci hrad alebo garáž.", icon: "🏰", age: ["3-5", "6-8"], price: [30, 90], cat: "Stavebnice", search: "magnetická stavebnica", heurekaCategory: 5462 },
    { id: "albi-kniha", name: "Interaktívna hovoriaca kniha (Albi ceruzka)", desc: "Kniha, ktorá rozpráva príbehy, spieva pesničky a kladie zábavné otázky.", icon: "📖", age: ["3-5", "6-8"], price: [20, 45], cat: "Knihy a učenie", search: "albi kúzelné čítanie", heurekaCategory: 8510 },
    { id: "vlacikodraha", name: "Drevená vláčikodráha s mostom", desc: "Koľajnice, tunel a vláčiky na magnet – celé mesto, ktoré sa dá stále prestavovať.", icon: "🚂", age: ["3-5"], price: [30, 80], lean: "boy", cat: "Hračky", search: "drevená vláčikodráha", heurekaCategory: 2721 },
    { id: "doktorsky-kufrik", name: "Doktorský kufrík so stetoskopom", desc: "Na záchranu všetkých plyšákov a liečenie boľavých brušiek celej rodiny.", icon: "🩺", age: ["3-5"], price: [15, 35], cat: "Hry na povolania", search: "detský doktorský kufrík", heurekaCategory: 3141 },
    { id: "play-doh", name: "Veľká sada modelovacej hmoty Play-Doh", desc: "Vlastná zmrzlináreň, pizzéria alebo farebné príšerky – modelovanie zabaví na celé popoludnie.", icon: "🍦", age: ["3-5", "6-8"], price: [15, 35], cat: "Tvorenie", search: "Play-Doh sada", heurekaCategory: 2333 },
    { id: "odrazadlo", name: "Odrážadlo alebo prvá kolobežka", desc: "Spoľahlivý parťák na preteky po chodníku a výlety do parku.", icon: "🛴", age: ["3-5"], price: [35, 90], cat: "Pohyb", search: "detské odrážadlo", heurekaCategory: 2366 },
    { id: "domcek", name: "Domček pre bábiky alebo zvieratká", desc: "Malý svet s nábytkom, v ktorom vznikajú nekonečné príbehy.", icon: "🏡", age: ["3-5", "6-8"], price: [40, 120], lean: "girl", cat: "Hračky", search: "domček pre bábiky", heurekaCategory: 1731 },
    { id: "hasicske-auto", name: "Veľké hasičské auto so sirénou", desc: "Výsuvný rebrík a blikajúce majáky na záchranné akcie v obývačke.", icon: "🚒", age: ["3-5"], price: [20, 50], lean: "boy", cat: "Autá", search: "hasičské auto hračka", heurekaCategory: 1838 },
    { id: "typi", name: "Detský stan – týpí do izbičky", desc: "Tajná skrýša na čítanie rozprávok a bunkrovanie s baterkou.", icon: "⛺", age: ["3-5", "6-8"], price: [35, 80], cat: "Do izbičky", search: "detské týpí", heurekaCategory: 5619 },
    { id: "prstove-farby", name: "Sada na maľovanie prstovými farbami", desc: "Veľké papiere a bezpečné farby na tvorenie rukami.", icon: "🎨", age: ["3-5"], price: [10, 20], cat: "Tvorenie", search: "prstové farby", heurekaCategory: 4713 },
    { id: "zoo-aquapark", name: "Výlet do zoo alebo aquaparku", desc: "Celý deň zážitkov s rodinou – žirafy, tobogány a zmrzlina na záver.", icon: "🦒", age: ["3-5", "6-8"], price: [20, 60], only: "narodeniny", cat: "Zážitok" },

    // 6 – 8 rokov
    { id: "lego", name: "LEGO stavebnica (City, Friends alebo Ninjago)", desc: "Vesmírna raketa, policajná stanica alebo tajný chrám – stavanie, ktoré dieťa nepustí.", icon: "🧱", age: ["6-8", "9-12"], price: [20, 120], cat: "Stavebnice", search: "LEGO", heurekaCategory: 1474 },
    { id: "dobble-karak", name: "Spoločenská hra Dobble alebo Karak", desc: "Rýchly postreh alebo dobrodružná výprava do podzemia plného pokladov.", icon: "🎲", age: ["6-8", "9-12"], price: [15, 45], cat: "Spoločenské hry", search: "Dobble", heurekaCategory: 1305 },
    { id: "mikroskop", name: "Detský mikroskop s preparátmi", desc: "Krídlo motýľa, list zo stromu či kvapka vody zblízka – malý vedec bude nadšený.", icon: "🔬", age: ["6-8", "9-12"], price: [30, 80], cat: "Veda a objavy", search: "detský mikroskop", heurekaCategory: 2165 },
    { id: "rc-auto", name: "Auto na diaľkové ovládanie do terénu", desc: "Zvládne koberce, prahy aj záhradu a dokáže parádne drifty.", icon: "🏎️", age: ["6-8", "9-12"], price: [30, 80], cat: "RC modely", search: "RC auto do terénu", heurekaCategory: 2318 },
    { id: "naramky", name: "Kreatívna sada na výrobu náramkov", desc: "Korálky, prívesky a bavlnky na vlastné šperky pre seba aj kamarátov.", icon: "📿", age: ["6-8", "9-12"], price: [12, 30], lean: "girl", cat: "Tvorenie", search: "sada na výrobu náramkov", heurekaCategory: 4786 },
    { id: "globus", name: "Globus so svetlom a zvieratami", desc: "Cez deň mapa sveta, v noci lampička plná zvierat a pamiatok.", icon: "🌍", age: ["6-8", "9-12"], price: [30, 70], cat: "Objavovanie", search: "svietiaci globus pre deti" },
    { id: "kuzelnik", name: "Kúzelnícky kufrík pre malých mágov", desc: "Triky s kartami a miznúcou loptičkou na vlastnú šou pre celú rodinu.", icon: "🎩", age: ["6-8", "9-12"], price: [20, 45], cat: "Zábava", search: "kúzelnícka sada pre deti" },
    { id: "laboratorium", name: "Sada pokusov – Domáce laboratórium", desc: "Vlastný sliz, vybuchujúca sopka alebo farebné kryštály – veda, ktorá baví.", icon: "🧪", age: ["6-8", "9-12"], price: [20, 45], cat: "Veda a objavy", search: "sada pokusov pre deti", heurekaCategory: 3143 },
    { id: "komiks", name: "Komiksová kniha (napr. Psíkman alebo Hilda)", desc: "Napínavý a vtipný príbeh plný obrázkov – ideálny na rozčítanie.", icon: "📚", age: ["6-8", "9-12"], price: [10, 20], cat: "Knihy", search: "Psíkman komiks" },
    { id: "vysielacky", name: "Vysielačky pre tajných agentov", desc: "Dorozumievanie cez steny izieb alebo vonku na dvore na stovky metrov.", icon: "📻", age: ["6-8", "9-12"], price: [20, 50], cat: "Dobrodružstvo", search: "detské vysielačky", heurekaCategory: 735 },
    { id: "korcule", name: "Kolieskové alebo ľadové korčule", desc: "Pohyb na celý rok – v zime na klzisku, na jar na cyklotrase.", icon: "⛸️", age: ["6-8", "9-12"], price: [40, 90], cat: "Šport", search: "detské korčule", heurekaCategory: 1116 },
    { id: "futbal", name: "Futbalová lopta a mini bránka", desc: "Na tréning priamych kopov ako hviezdy Ligy majstrov.", icon: "⚽", age: ["6-8", "9-12"], price: [25, 60], cat: "Šport", search: "futbalová bránka pre deti", heurekaCategory: 5332 },
    { id: "sanky", name: "Sánky alebo boby", desc: "Keď napadne sneh, bude dieťa prvé na kopci a najrýchlejšie dole.", icon: "🛷", age: ["3-5", "6-8", "9-12"], price: [20, 60], only: "vianoce", cat: "Zimná zábava", search: "detské sánky", heurekaCategory: 2685 },
    { id: "pernicky", name: "Sada na pečenie a zdobenie perníčkov", desc: "Formičky, farebné polevy a posýpky na spoločné pečenie vianočných ozdôb.", icon: "🍪", age: ["6-8", "9-12"], price: [15, 30], only: "vianoce", cat: "Tvorenie", search: "vykrajovačky na perníky" },
    { id: "trampoliny", name: "Oslava v trampolínovom parku s kamarátmi", desc: "Skákanie, salta do penovej jamy a narodeninová torta na záver.", icon: "🤸", age: ["6-8", "9-12"], price: [15, 40], only: "narodeniny", cat: "Zážitok" },

    // 9 – 12 rokov
    { id: "3d-pero", name: "3D pero s náplňami", desc: "Kreslenie priamo do vzduchu – vlastné 3D modely, okuliare či figúrky.", icon: "🖊️", age: ["9-12", "13+"], price: [25, 50], cat: "Tech a tvorenie", search: "3D pero", heurekaCategory: 5191 },
    { id: "vybusne-maciatka", name: "Kartová hra Výbušné mačiatka", desc: "Bláznivá, rýchla a poriadne napínavá hra, pri ktorej sa nasmeje celá rodina.", icon: "💣", age: ["9-12", "13+"], price: [20, 30], cat: "Spoločenské hry", search: "Výbušné mačiatka", heurekaCategory: 1305 },
    { id: "boffin", name: "Elektronická stavebnica Boffin", desc: "Vlastný alarm, rádio, detektor lži alebo svetelný meč – elektronika hravou formou.", icon: "⚡", age: ["9-12"], price: [40, 100], cat: "Tech a veda", search: "Boffin", heurekaCategory: 3020 },
    { id: "instax", name: "Instantný fotoaparát (Instax)", desc: "Fotka vylezie z fotoaparátu hneď do ruky – hit každej oslavy.", icon: "📸", age: ["9-12", "13+"], price: [70, 110], cat: "Foto", search: "Instax mini", heurekaCategory: 666 },
    { id: "robot-dron", name: "Programovateľný robot alebo mini dron", desc: "Prvé kroky v programovaní alebo lietanie s malým dronom priamo v izbe.", icon: "🤖", age: ["9-12", "13+"], price: [40, 150], cat: "Tech", search: "programovateľný robot pre deti", heurekaCategory: 6251 },
    { id: "hlavolam", name: "Hlavolam: rýchlostná Rubikova kocka alebo Perplexus", desc: "Rýchlostná kocka na prvé rekordy alebo 3D guľové bludisko – obe preveria trpezlivosť a šikovné ruky.", icon: "🧩", age: ["9-12", "13+"], price: [15, 40], cat: "Hlavolamy", search: "Perplexus", heurekaCategory: 1733 },
    { id: "textil", name: "Sada na maľovanie na textil alebo tenisky", desc: "Vlastné tričko alebo plátenná taška, akú nemá nikto iný.", icon: "👟", age: ["9-12", "13+"], price: [15, 35], cat: "Móda a tvorenie", search: "farby na textil sada", heurekaCategory: 4726 },
    { id: "knizna-seria", name: "Kniha zo série Harry Potter alebo Denník odvážneho bojka", desc: "Príbehy, od ktorých sa neodtrhne ani s baterkou pod perinou.", icon: "🧙", age: ["9-12"], price: [12, 25], cat: "Knihy", search: "Denník odvážneho bojka" },
    { id: "led-pasik", name: "LED pásik s ovládačom do izby", desc: "Z izby sa stane hráčsky brloh alebo farebná chill zóna.", icon: "🌈", age: ["9-12", "13+"], price: [15, 35], cat: "Do izbičky", search: "RGB LED pásik s ovládačom", heurekaCategory: 2890 },
    { id: "skateboard", name: "Skateboard alebo freestyle kolobežka", desc: "Na prvé triky v skateparku alebo pred domom.", icon: "🛹", age: ["9-12", "13+"], price: [50, 150], cat: "Šport", search: "freestyle kolobežka", heurekaCategory: 1339 },
    { id: "bowling", name: "Bowling s kamarátmi", desc: "Pár dráh, hranolky a súboj o to, kto zhodí najviac strikeov.", icon: "🎳", age: ["9-12"], price: [20, 50], only: "narodeniny", cat: "Zážitok" },

    // 13+ rokov
    { id: "sluchadla", name: "Bezdrôtové slúchadlá s potlačením hluku", desc: "Čistý zvuk na hudbu, hry aj podcasty bez rušenia okolia.", icon: "🎧", age: ["13+"], price: [70, 250], cat: "Tech", search: "bezdrôtové slúchadlá ANC", heurekaCategory: 709 },
    { id: "reproduktor", name: "Prenosný Bluetooth reproduktor", desc: "Obľúbená hudba všade – vonku s partiou aj v izbe.", icon: "🔊", age: ["13+"], price: [30, 120], cat: "Tech", search: "bluetooth reproduktor", heurekaCategory: 5948 },
    { id: "party-hra", name: "Párty spoločenská hra (Krycie mená alebo Dixit)", desc: "Skvelé hry na večery s kamarátmi aj rodinné oslavy.", icon: "🃏", age: ["13+"], price: [20, 35], cat: "Spoločenské hry", search: "Krycie mená", heurekaCategory: 3036 },
    { id: "poukazka", name: "Poukážka do obľúbeného obchodu alebo na zážitok", desc: "Nech si vyberie presne to oblečenie, hru alebo knihu, po ktorej túži.", icon: "🎟️", age: ["13+"], price: [20, 100], cat: "Voľba" },
    { id: "herne-prislusenstvo", name: "Herná myš alebo mechanická podsvietená klávesnica", desc: "Vylepšenie herného setupu o presnejšie a rýchlejšie ovládanie.", icon: "🖱️", age: ["13+"], price: [30, 120], cat: "Gaming", search: "mechanická herná klávesnica", heurekaCategory: 763 },
    { id: "kozmetika", name: "Sada na starostlivosť o pleť / kozmetický balíček", desc: "Pleťové masky, balzamy a vône na domáci wellness večer.", icon: "🧴", age: ["13+"], price: [20, 50], lean: "girl", cat: "Starostlivosť", search: "darčeková sada kozmetiky pre tínedžerov", heurekaCategory: 2729 },
    { id: "graficky-tablet", name: "Grafický tablet na kreslenie k počítaču", desc: "Digitálne ilustrácie, komiksy alebo úprava fotiek ako u profíka.", icon: "🖌️", age: ["13+"], price: [40, 120], cat: "Tvorba", search: "grafický tablet", heurekaCategory: 752 },
    { id: "mikina-ruksak", name: "Teplá mikina alebo štýlový ruksak", desc: "Pohodlný kúsok do školy aj na výlety s kamarátmi.", icon: "🎒", age: ["13+"], price: [30, 70], cat: "Móda", search: "študentský ruksak", heurekaCategory: 2382 },
    { id: "unikovka", name: "Úniková hra (escape room) s partiou", desc: "Hodina hádaniek, zámkov a tajných chodieb – zvládnu sa dostať von?", icon: "🗝️", age: ["13+"], price: [40, 120], only: "narodeniny", cat: "Zážitok" },
    { id: "listky", name: "Lístky do kina alebo na koncert", desc: "Večer s obľúbeným filmom alebo kapelou – s kamarátmi ešte lepší.", icon: "🎤", age: ["13+"], price: [10, 80], only: "narodeniny", cat: "Zážitok" },

    // Hračky podľa kategórií Heureky (produkty sa načítavajú z kategórie, „Porovnať ceny“ vedie na kategóriu)
    { id: "drevene-hracky", name: "Drevené hračky (zatĺkačky, skladačky, hry)", desc: "Poctivé drevené hračky, ktoré vydržia roky a rozvíjajú šikovnosť rúk.", icon: "🪵", age: ["3-5"], price: [15, 30], cat: "Hračky", link: "https://drevene-hracky.heureka.sk/", heurekaCategory: 1478 },
    { id: "figurky", name: "Figúrky obľúbených hrdinov a zvieratká", desc: "Dinosaury, rozprávkové postavičky či hrdinovia z filmov – na nekonečné príbehy.", icon: "🦖", age: ["3-5", "6-8"], price: [15, 50], cat: "Hračky", link: "https://figurky-a-zvieratka.heureka.sk/", heurekaCategory: 1479 },
    { id: "hojdaci-konik", name: "Hojdací koník", desc: "Klasika detskej izby – jazdenie na koníkovi baví aj posilňuje rovnováhu.", icon: "🐴", age: ["3-5"], price: [40, 80], cat: "Hračky", link: "https://hojdacie-kone.heureka.sk/", heurekaCategory: 2141 },
    { id: "igracik", name: "Igráčik – figúrka s povolaním", desc: "Policajt, hasič či paleontológ s doplnkami – malý darček, ktorý poteší.", icon: "👷", age: ["3-5", "6-8"], price: [3, 10], cat: "Hračky", link: "https://igracky.heureka.sk/", heurekaCategory: 3003 },
    { id: "plechova-hracka", name: "Plechová hračka na kľúčik", desc: "Nostalgické plechové traktory a zvieratká na kľúčik, ktoré sa naozaj hýbu.", icon: "🚜", age: ["3-5", "6-8"], price: [10, 50], cat: "Hračky", link: "https://plechove-hracky.heureka.sk/", heurekaCategory: 1845 },
    { id: "babika", name: "Bábika", desc: "Bábika na obliekanie, česanie a hranie sa na mamičku či kamarátku.", icon: "🪆", age: ["3-5", "6-8"], price: [20, 40], lean: "girl", cat: "Bábiky", link: "https://babiky.heureka.sk/", heurekaCategory: 1480 },
    { id: "barbie", name: "Barbie a jej svet", desc: "Barbie, Ken a ich doplnky – od baletky po dovolenku na pláži.", icon: "👱‍♀️", age: ["3-5", "6-8"], price: [15, 40], lean: "girl", cat: "Bábiky", link: "https://babiky-barbie.heureka.sk/", heurekaCategory: 5782 },
    { id: "kocik-babiky", name: "Kočík pre bábiky", desc: "Na prechádzky s bábikou ako s ozajstným bábätkom.", icon: "🛒", age: ["3-5", "6-8"], price: [20, 65], lean: "girl", cat: "Bábiky", link: "https://kociky-pre-babiky.heureka.sk/", heurekaCategory: 1729 },
    { id: "postielka-babiky", name: "Postieľka alebo kolíska pre bábiky", desc: "Aby mala bábika kde spinkať – s perinkou a vankúšikom.", icon: "🛏️", age: ["3-5"], price: [20, 50], lean: "girl", cat: "Bábiky", link: "https://postielky-pre-babiky.heureka.sk/", heurekaCategory: 1730 },
    { id: "doplnky-babiky", name: "Doplnky pre bábiky (vanička, prebaľovací pult)", desc: "Vanička, prebaľovací pult či karavan – všetko, čo bábika potrebuje.", icon: "🛁", age: ["3-5", "6-8"], price: [15, 70], lean: "girl", cat: "Bábiky", link: "https://doplnky-pre-babiky.heureka.sk/", heurekaCategory: 1732 },
    { id: "oblecenie-babiky", name: "Oblečenie pre bábiky", desc: "Nové šatičky a súpravy pre bábiku – malý darček s veľkou radosťou.", icon: "👗", age: ["3-5", "6-8"], price: [7, 20], lean: "girl", cat: "Bábiky", link: "https://oblecenie-babiky.heureka.sk/", heurekaCategory: 8546 },
    { id: "babkove-divadlo", name: "Bábkové divadlo", desc: "Domáce divadlo s bábkami – predstavenie pre celú rodinu.", icon: "🎭", age: ["3-5", "6-8"], price: [20, 100], cat: "Hry na povolania", link: "https://babkove-divadla.heureka.sk/", heurekaCategory: 5829 },
    { id: "manusky", name: "Maňušky na ruku", desc: "Žralok, dinosaurus či víla na ruku – rozprávky ožijú.", icon: "🧤", age: ["3-5", "6-8"], price: [8, 20], cat: "Hračky", link: "https://babky.heureka.sk/", heurekaCategory: 1736 },
    { id: "hudobne-nastroje", name: "Detský hudobný nástroj (bubienok, gitara, xylofón)", desc: "Prvé hudobné pokusy – rytmus, melódie a veľa radosti.", icon: "🥁", age: ["3-5", "6-8"], price: [15, 40], cat: "Hudba", link: "https://hudobne-nastroje-pre-deti.heureka.sk/", heurekaCategory: 1853 },
    { id: "kostym", name: "Detský kostým (princezná, rytier, superhrdina)", desc: "Na karneval, oslavu aj obyčajné popoludnie plné fantázie.", icon: "🦸", age: ["3-5", "6-8"], price: [10, 30], cat: "Hry na povolania", link: "https://detske-karnevalove-kostymy.heureka.sk/", heurekaCategory: 2644 },
    { id: "detske-naradie", name: "Detský pracovný stôl s náradím", desc: "Kladivko, skrutkovač a pracovný stôl ako u otecka v dielni.", icon: "🔧", age: ["3-5", "6-8"], price: [20, 45], lean: "boy", cat: "Hry na povolania", link: "https://detske-naradie-a-nastroje.heureka.sk/", heurekaCategory: 1849 },
    { id: "upratovanie", name: "Detský vysávač alebo upratovací vozík", desc: "Malí pomocníci v domácnosti – vysávač, ktorý naozaj bzučí.", icon: "🧹", age: ["3-5"], price: [15, 30], cat: "Hry na povolania", link: "https://hry-na-domacnost.heureka.sk/", heurekaCategory: 3140 },
    { id: "male-paradnice", name: "Sada pre malé parádnice (líčenie, šperky, účesy)", desc: "Detské líčidlá, šperky a doplnky na účesy pre malé parádnice.", icon: "💄", age: ["3-5", "6-8", "9-12"], price: [14, 35], lean: "girl", cat: "Hry na povolania", link: "https://mala-paradnica.heureka.sk/", heurekaCategory: 4008 },
    { id: "interaktivna-hracka", name: "Interaktívna hračka (zvieratko, tajný denník)", desc: "Hračky, ktoré reagujú na dotyk a hlas, alebo strážia tajomstvá.", icon: "🐣", age: ["6-8", "9-12"], price: [20, 40], cat: "Interaktívne hračky", link: "https://interaktivne-hracky.heureka.sk/", heurekaCategory: 3018 },
    { id: "activity-kocka", name: "Interaktívna kocka alebo stolík s aktivitami", desc: "Svetielka, zvuky a úlohy na každej strane – zabaví aj naučí.", icon: "🧊", age: ["3-5"], price: [20, 50], cat: "Interaktívne hračky", link: "https://interaktivne-stoliky-kocky.heureka.sk/", heurekaCategory: 8447 },
    { id: "cecka", name: "Céčka – farebné spojovacie články", desc: "Retro hit, z ktorého vzniknú reťaze, náramky aj postavičky.", icon: "🔗", age: ["3-5", "6-8"], price: [3, 15], cat: "Tvorenie", link: "https://cecka.heureka.sk/", heurekaCategory: 8524 },
    { id: "sijaci-stroj", name: "Detský šijací stroj alebo sada na vyšívanie", desc: "Prvé šitie a vyšívanie – vlastné výrobky pre bábiky aj kamarátov.", icon: "🧵", age: ["6-8", "9-12"], price: [13, 40], lean: "girl", cat: "Tvorenie", link: "https://detske-vysivanie.heureka.sk/", heurekaCategory: 2989 },
    { id: "loom-bands", name: "Loom bands – náramky z gumičiek", desc: "Stovky farebných gumičiek na náramky a prívesky pre celú partiu.", icon: "🌈", age: ["6-8", "9-12"], price: [7, 15], lean: "girl", cat: "Tvorenie", link: "https://loom-bands.heureka.sk/", heurekaCategory: 4895 },
    { id: "peciatky", name: "Pečiatky pre deti", desc: "Zvieratká, rozprávkové postavy a farebné poduštičky na tvorenie.", icon: "🔖", age: ["3-5", "6-8"], price: [8, 15], cat: "Tvorenie", link: "https://peciatky-pre-deti.heureka.sk/", heurekaCategory: 3150 },
    { id: "pieskovanie", name: "Pieskovanie obrázkov", desc: "Trblietavé obrázky z farebného piesku – pokojné tvorenie.", icon: "🏝️", age: ["3-5", "6-8"], price: [9, 20], cat: "Tvorenie", link: "https://piskovanie-obrazkov.heureka.sk/", heurekaCategory: 5381 },
    { id: "skrabacie-obrazky", name: "Škrabacie obrázky a kreatívne sady", desc: "Pod čiernou vrstvou sa ukrývajú dúhové obrázky.", icon: "✨", age: ["6-8"], price: [6, 15], cat: "Tvorenie", link: "https://skrabacie-obrazky.heureka.sk/", heurekaCategory: 2987 },
    { id: "activity-board", name: "Activity board – doska s aktivitami", desc: "Zámky, vypínače a koliesko na jednej doske – pre zvedavé ručičky.", icon: "🔩", age: ["3-5"], price: [30, 120], cat: "Motorické hračky", link: "https://activity-boardy.heureka.sk/", heurekaCategory: 8557 },
    { id: "fidget", name: "Fidget hračky (spinner, antistresová guľa)", desc: "Malé hračky na zamestnanie rúk – do školy aj na cesty.", icon: "🌀", age: ["6-8", "9-12"], price: [3, 10], cat: "Motorické hračky", link: "https://fidget-spinner.heureka.sk/", heurekaCategory: 5313 },
    { id: "fingerboard", name: "Fingerboard – prstový skateboard", desc: "Skateboardové triky prstami – na stole aj na rampe.", icon: "🛹", age: ["6-8", "9-12"], price: [5, 25], lean: "boy", cat: "Motorické hračky", link: "https://fingerboardy.heureka.sk/", heurekaCategory: 2701 },
    { id: "jojo", name: "Profesionálne jojo", desc: "Jojo na skutočné triky – hit školských prestávok.", icon: "🪀", age: ["6-8", "9-12", "13+"], price: [10, 25], cat: "Motorické hračky", link: "https://joja.heureka.sk/", heurekaCategory: 3873 },
    { id: "magnetky", name: "Magnetická kniha alebo hra s magnetkami", desc: "Skladanie obrázkov z magnetiek – aj na cesty autom.", icon: "🧲", age: ["3-5"], price: [9, 20], cat: "Motorické hračky", link: "https://magnetky-pre-deti.heureka.sk/", heurekaCategory: 3769 },
    { id: "montessori", name: "Montessori pomôcky (Piklerov trojuholník, senzorická tabuľa)", desc: "Pomôcky podporujúce pohyb, zmysly a samostatnosť.", icon: "🔺", age: ["3-5"], price: [10, 70], cat: "Motorické hračky", link: "https://montessori-zmyslove-pomocky.heureka.sk/", heurekaCategory: 4810 },
    { id: "pop-it", name: "Pop it – senzorická hračka", desc: "Praskajúce bublinky, ktoré sa nedajú prestať stláčať.", icon: "🫧", age: ["3-5", "6-8"], price: [5, 15], cat: "Motorické hračky", link: "https://pop-it.heureka.sk/", heurekaCategory: 8556 },
    { id: "plysak", name: "Plyšák", desc: "Mäkký kamarát na maznanie a zaspávanie.", icon: "🧸", age: ["3-5", "6-8"], price: [15, 30], cat: "Plyšové hračky", link: "https://plysaci.heureka.sk/", heurekaCategory: 1304 },
    { id: "hrejivy-plysak", name: "Hrejivý plyšák", desc: "Plyšák, ktorý sa dá zohriať v mikrovlnke – zahreje na zimné večery.", icon: "🦙", age: ["3-5", "6-8", "9-12"], price: [15, 30], cat: "Plyšové hračky", link: "https://hrejive-plysove-hracky.heureka.sk/", heurekaCategory: 3653 },
    { id: "gulockova-draha", name: "Guľôčková dráha (GraviTrax, Connetix)", desc: "Staviteľná dráha, kde guľôčky robia slučky a skoky.", icon: "🎢", age: ["6-8", "9-12"], price: [35, 80], cat: "Stavebnice", link: "https://gulockove-drahy.heureka.sk/", heurekaCategory: 5875 },
    { id: "cobi", name: "Stavebnica COBI (lode, lietadlá, autá)", desc: "Detailné modely Titanicu, lietadiel či áut z kociek.", icon: "🚢", age: ["9-12", "13+"], price: [35, 65], lean: "boy", cat: "Stavebnice", link: "https://stavebnice-cobi.heureka.sk/", heurekaCategory: 5458 },
    { id: "playmobil", name: "Playmobil", desc: "Policajná stanica, karavan či domček – celé svety na hranie.", icon: "🏕️", age: ["3-5", "6-8"], price: [30, 85], cat: "Stavebnice", link: "https://stavebnice-playmobil.heureka.sk/", heurekaCategory: 2731 },
    { id: "merkur", name: "Kovová stavebnica Merkur", desc: "Legendárna česká stavebnica – skrutky, matičky a vlastné stroje.", icon: "🔩", age: ["9-12", "13+"], price: [20, 90], lean: "boy", cat: "Stavebnice", link: "https://stavebnice-merkur.heureka.sk/", heurekaCategory: 1472 },
    { id: "mega-bloks", name: "Veľké kocky Mega Bloks", desc: "Veľké kocky do malých rúk – prvé stavanie bez frustrácie.", icon: "🟦", age: ["3-5"], price: [15, 60], cat: "Stavebnice", link: "https://stavebnice-megabloks.heureka.sk/", heurekaCategory: 2732 },
    { id: "seva", name: "Stavebnica Seva", desc: "Česká klasika na stavanie domčekov, hradov a dedín.", icon: "🏠", age: ["6-8", "9-12"], price: [30, 70], cat: "Stavebnice", link: "https://stavebnice-seva.heureka.sk/", heurekaCategory: 2072 },
    { id: "sluban", name: "Stavebnica Sluban", desc: "Kocky kompatibilné s LEGO – vily, lode aj vojenská technika.", icon: "🏰", age: ["6-8", "9-12"], price: [13, 55], cat: "Stavebnice", link: "https://stavebnice-sluban.heureka.sk/", heurekaCategory: 5466 },
    { id: "meccano", name: "Stavebnica Meccano", desc: "Kovové modely bagrov a plachetníc pre budúcich inžinierov.", icon: "⚙️", age: ["9-12", "13+"], price: [55, 200], lean: "boy", cat: "Stavebnice", link: "https://stavebnice-meccano.heureka.sk/", heurekaCategory: 3117 },
    { id: "geomag", name: "Magnetická stavebnica Geomag", desc: "Magnetické tyčinky a guľôčky na priestorové stavby.", icon: "🧲", age: ["6-8", "9-12"], price: [12, 80], cat: "Stavebnice", link: "https://geomag.heureka.sk/", heurekaCategory: 2180 },
    { id: "quercetti", name: "Mozaika a hry Quercetti", desc: "Farebné kolíčkové mozaiky a logické hry z Talianska.", icon: "🔴", age: ["3-5"], price: [12, 25], cat: "Stavebnice", link: "https://stavebnice-quercetti.heureka.sk/", heurekaCategory: 5463 },
    { id: "laq", name: "Japonská stavebnica LaQ", desc: "Malé dieliky, z ktorých vzniknú žraloky, robotí či kryštály.", icon: "🦈", age: ["6-8", "9-12"], price: [13, 25], cat: "Stavebnice", link: "https://stavebnice-laq.heureka.sk/", heurekaCategory: 5465 },
    { id: "autodraha", name: "Autodráha (Carrera, Hot Wheels)", desc: "Preteky na vlastnej trati – s ovládačmi pre dvoch hráčov.", icon: "🏁", age: ["6-8", "9-12"], price: [27, 80], lean: "boy", cat: "Autá a vláčiky", link: "https://autodrahy-supravy.heureka.sk/", heurekaCategory: 1306 },
    { id: "elektricky-vlacik", name: "Elektrický vláčik so súpravou", desc: "Kovová lokomotíva s vagónmi, koľajami a ozajstným pohonom.", icon: "🚆", age: ["6-8", "9-12"], price: [30, 100], lean: "boy", cat: "Autá a vláčiky", link: "https://kovove-vlaciky.heureka.sk/", heurekaCategory: 3024 },
    { id: "plastova-vlacikodraha", name: "Vláčikodráha z plastu", desc: "Mašinka, ktorá púšťa bubliny alebo stavia domino.", icon: "🚂", age: ["3-5"], price: [15, 40], lean: "boy", cat: "Autá a vláčiky", link: "https://plastove-vlaciky.heureka.sk/", heurekaCategory: 3023 },
    { id: "preliezacka", name: "Detská preliezačka alebo lezecká kupola", desc: "Na lezenie, šplhanie a vybitie energie na záhrade.", icon: "🧗", age: ["3-5", "6-8"], price: [15, 150], only: "narodeniny", cat: "Na záhradu", link: "https://preliezacky.heureka.sk/", heurekaCategory: 1483 },
    { id: "smykacka", name: "Detská šmykľavka", desc: "Vlastná šmykľavka na záhradu alebo do detskej izby.", icon: "🛝", age: ["3-5"], price: [27, 70], only: "narodeniny", cat: "Na záhradu", link: "https://smykacky.heureka.sk/", heurekaCategory: 1482 },
    { id: "tunel", name: "Detský tunel a stan", desc: "Prelezenie tunelom do tajnej skrýše – v izbe aj vonku.", icon: "🕳️", age: ["3-5"], price: [23, 40], cat: "Do izbičky", link: "https://hracie-tunely.heureka.sk/", heurekaCategory: 5931 },
    { id: "skakaci-hrad", name: "Nafukovací skákací hrad", desc: "Hviezda každej záhradnej oslavy – skákanie bez konca.", icon: "🏯", age: ["3-5", "6-8"], price: [90, 500], only: "narodeniny", cat: "Na záhradu", link: "https://skakacie-hrady.heureka.sk/", heurekaCategory: 5921 },
    { id: "balancny-bicykel", name: "Balančný bicykel", desc: "Odrážadlo s dvoma kolesami – najlepšia príprava na bicykel.", icon: "🚲", age: ["3-5"], price: [40, 185], cat: "Pohyb", link: "https://detske-balancne-bicykle.heureka.sk/", heurekaCategory: 6381 },
    { id: "elektricke-auticko", name: "Elektrické autíčko pre deti", desc: "Ozajstné autíčko na batériu s diaľkovým ovládaním pre rodičov.", icon: "🏎️", age: ["3-5", "6-8"], price: [180, 750], lean: "boy", cat: "Pohyb", link: "https://elektricke-vozidla.heureka.sk/", heurekaCategory: 2431 },
    { id: "slapaci-traktor", name: "Šliapací traktor alebo motokára", desc: "Šliapanie do pedálov s vlečkou na prevážanie pokladov.", icon: "🚜", age: ["3-5", "6-8"], price: [50, 115], lean: "boy", cat: "Pohyb", link: "https://slapadla.heureka.sk/", heurekaCategory: 2386 },
    { id: "trojkolka", name: "Trojkolka", desc: "Rastúca trojkolka s vodiacou tyčou – od prvých jázd po samostatnosť.", icon: "🚲", age: ["3-5"], price: [40, 110], cat: "Pohyb", link: "https://trojkolky.heureka.sk/", heurekaCategory: 2332 },
    { id: "hracky-do-piesku", name: "Hračky do piesku", desc: "Vedierko, lopatky, formičky a vozík na stavanie hradov.", icon: "🪣", age: ["3-5"], price: [5, 20], only: "narodeniny", cat: "Na záhradu", link: "https://hracky-na-piesek.heureka.sk/", heurekaCategory: 5793 },
    { id: "pieskovisko", name: "Pieskovisko", desc: "Vlastné pieskovisko s krytom – leto na záhrade.", icon: "🏖️", age: ["3-5"], price: [20, 90], only: "narodeniny", cat: "Na záhradu", link: "https://pieskoviska.heureka.sk/", heurekaCategory: 1484 },
    { id: "hracky-do-vody", name: "Hračky do vody", desc: "Plávajúce zvieratká a robotické rybky do vane aj bazéna.", icon: "🐳", age: ["3-5", "6-8"], price: [8, 20], only: "narodeniny", cat: "Na záhradu", link: "https://vodne-hracky.heureka.sk/", heurekaCategory: 1477 },
    { id: "vodna-pistol", name: "Vodná pištoľ", desc: "Letné vodné bitky s kamarátmi – osvieženie zaručené.", icon: "💦", age: ["6-8", "9-12"], price: [14, 30], only: "narodeniny", cat: "Na záhradu", link: "https://vodne-pistole.heureka.sk/", heurekaCategory: 5945 },
    { id: "vodny-stolik", name: "Vodný a pieskový stolík", desc: "Prelievanie, mlynčeky a piesok na jednom stolíku.", icon: "🚰", age: ["3-5"], price: [27, 150], only: "narodeniny", cat: "Na záhradu", link: "https://vodne-stoly.heureka.sk/", heurekaCategory: 8627 },
    { id: "kolky", name: "Kolky alebo Mölkky", desc: "Hra pre celú rodinu – na záhradu, do parku aj na chalupu.", icon: "🎳", age: ["3-5", "6-8", "9-12"], price: [6, 35], cat: "Hry vonku", link: "https://detske-kolky.heureka.sk/", heurekaCategory: 8630 },
    { id: "lopty", name: "Lopty a hádzacie disky", desc: "Lopty a disky na hádzanie a chytanie – pohyb vonku.", icon: "⚾", age: ["3-5", "6-8"], price: [5, 30], cat: "Hry vonku", link: "https://lopty-a-baloniky.heureka.sk/", heurekaCategory: 1850 },
    { id: "guma-na-skakanie", name: "Guma na skákanie", desc: "Klasická hra z dvora, ktorú pozná každá generácia.", icon: "➰", age: ["6-8", "9-12"], price: [2, 8], lean: "girl", only: "narodeniny", cat: "Hry vonku", link: "https://gumy-skakanie.heureka.sk/", heurekaCategory: 8631 },
    { id: "hadzanie-kruzkov", name: "Hádzanie krúžkov na terč", desc: "Jednoduchá hra na presnosť pre malých aj veľkých.", icon: "⭕", age: ["3-5", "6-8"], price: [7, 25], cat: "Hry vonku", link: "https://hadzanie-kruzkov.heureka.sk/", heurekaCategory: 8628 },
    { id: "kroket", name: "Záhradný kroket", desc: "Pohodová hra na trávnik pre celú rodinu.", icon: "🏑", age: ["6-8", "9-12", "13+"], price: [25, 160], only: "narodeniny", cat: "Hry vonku", link: "https://kroket.heureka.sk/", heurekaCategory: 8629 },
    { id: "sarkan", name: "Lietajúci šarkan", desc: "Jesenné púšťanie šarkana na lúke – zážitok pre celú rodinu.", icon: "🪁", age: ["6-8", "9-12"], price: [6, 21], only: "narodeniny", cat: "Hry vonku", link: "https://sarkany.heureka.sk/", heurekaCategory: 2639 },
    { id: "bublifuk", name: "Veľký bublifuk", desc: "Obrovské bubliny, ktoré zabavia deti aj dospelých.", icon: "🫧", age: ["3-5", "6-8"], price: [6, 23], only: "narodeniny", cat: "Hry vonku", search: "bublifuk pre deti" },
    { id: "hojdacka", name: "Detská hojdačka alebo hrazda", desc: "Hojdanie na záhrade alebo v detskej izbe.", icon: "🎡", age: ["3-5", "6-8"], price: [18, 60], only: "narodeniny", cat: "Na záhradu", link: "https://hojdacky.heureka.sk/", heurekaCategory: 1481 },
    { id: "zahradne-naradie", name: "Detské záhradné náradie", desc: "Hrabličky, lopatka a krhla na pomoc v záhrade.", icon: "🌱", age: ["3-5"], price: [10, 50], only: "narodeniny", cat: "Na záhradu", link: "https://detske-zahradne-naradie.heureka.sk/", heurekaCategory: 8317 },
    { id: "hopsadlo", name: "Skákacia lopta (hopsadlo)", desc: "Skákanie na lopte s držadlom – rovnováha a zábava.", icon: "🔵", age: ["3-5", "6-8"], price: [13, 25], cat: "Pohyb", link: "https://hopsadla.heureka.sk/", heurekaCategory: 3132 },
    { id: "hraci-domcek", name: "Záhradný hrací domček", desc: "Vlastný domček na záhrade – miesto na hry aj tajomstvá.", icon: "🛖", age: ["3-5", "6-8"], price: [50, 270], only: "narodeniny", cat: "Na záhradu", link: "https://hracie-domceky.heureka.sk/", heurekaCategory: 1485 },
    { id: "kuchynka", name: "Detská kuchynka", desc: "Varenie, pečenie a pohostenie celej rodiny v detskej kuchynke.", icon: "🍳", age: ["3-5"], price: [40, 90], cat: "Hry na povolania", link: "https://detske-kuchynky.heureka.sk/", heurekaCategory: 3016 },
    { id: "spotrebice-kuchynka", name: "Kávovar alebo chladnička do detskej kuchynky", desc: "Doplnky, ktoré urobia z detskej kuchynky ozajstnú.", icon: "☕", age: ["3-5"], price: [12, 35], cat: "Hry na povolania", link: "https://detske-spotrebice.heureka.sk/", heurekaCategory: 5892 },
    { id: "obchodik", name: "Detský obchodík s pokladňou", desc: "Pokladňa, platobný terminál a nákupy ako v ozajstnom obchode.", icon: "🏪", age: ["3-5", "6-8"], price: [15, 35], cat: "Hry na povolania", link: "https://detske-obchodiky.heureka.sk/", heurekaCategory: 3079 },
    { id: "detsky-notebook", name: "Detský vzdelávací notebook", desc: "Písmenká, čísla a hry na vlastnom počítači.", icon: "💻", age: ["3-5", "6-8"], price: [23, 70], cat: "Interaktívne hračky", link: "https://detske-notebooky.heureka.sk/", heurekaCategory: 8440 },
    { id: "kineticky-piesok", name: "Kinetický piesok", desc: "Piesok, ktorý drží tvar a nesype sa – pieskovisko v obývačke.", icon: "⏳", age: ["3-5", "6-8"], price: [4, 15], cat: "Tvorenie", link: "https://kineticke-piesky.heureka.sk/", heurekaCategory: 8366 },
    { id: "puzzle", name: "Puzzle", desc: "Od 50 po 1000 dielikov – obrázky zvieratiek, hrdinov aj krajiniek.", icon: "🧩", age: ["6-8", "9-12", "13+"], price: [8, 20], cat: "Spoločenské hry", link: "https://puzzle.heureka.sk/", heurekaCategory: 1303 },
    { id: "3d-puzzle", name: "3D puzzle (Harry Potter, svietiace budovy)", desc: "Priestorové puzzle, z ktorých vznikne dekorácia do izby.", icon: "🏛️", age: ["9-12", "13+"], price: [12, 50], cat: "Spoločenské hry", link: "https://3d-puzzle.heureka.sk/", heurekaCategory: 5470 },
    { id: "doskova-hra", name: "Rodinná dosková hra", desc: "Scrabble, vedomostné či párty hry na spoločné večery.", icon: "🎲", age: ["9-12", "13+"], price: [20, 30], cat: "Spoločenské hry", link: "https://doskove-hry.heureka.sk/", heurekaCategory: 1475 },
    { id: "cestovna-hra", name: "Cestovná hra alebo Tamagotchi", desc: "Malé hry do auta a vlaku – aj legendárne Tamagotchi.", icon: "🧳", age: ["6-8", "9-12"], price: [5, 25], cat: "Spoločenské hry", link: "https://cestovne-hry.heureka.sk/", heurekaCategory: 1476 },
    { id: "stolny-futbal", name: "Stolný futbal", desc: "Zápasy pri stole pre celú rodinu – od mini verzií po veľké stoly.", icon: "⚽", age: ["6-8", "9-12", "13+"], price: [17, 175], lean: "boy", cat: "Spoločenské hry", link: "https://stolne-futbaly.heureka.sk/", heurekaCategory: 1456 }
];

// ===================== ROZPOČTY (v €) =====================
// Kľúče zodpovedajú cenovým pásmam v sekcii Darčeky na Heureke
const BUDGETS = {
    any: [0, Infinity],
    "0-20": [0, 20],
    "20-40": [20, 40],
    "40-100": [40, 100],
    "nad-100": [100, Infinity]
};

// ===================== SEKCIA DARČEKY NA HEUREKE =====================
// Odkaz „Ďalšie darčeky pre tento výber“ – adresa sa skladá z filtrov automatu, napr.
// https://darceky.heureka.sk/dieta/dievca/vianoce/pre-najmensich;predskolske/0-20/
// null = filter sa do adresy nepridá
const HEUREKA_DARCEKY = {
    base: "https://darceky.heureka.sk/dieta/",
    gender: { boy: "chlapec", girl: "dievca", all: null },
    occasion: { vianoce: "vianoce", narodeniny: "narodeniny-meniny" },
    age: {
        "3-5": ["pre-najmensich", "predskolske"],
        "6-8": ["skolaci"],
        "9-12": ["skolaci"],
        "13+": ["teenageri"]
    },
    budget: { any: null, "0-20": "0-20", "20-40": "20-40", "40-100": "40-100", "nad-100": "100-" }
};
