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
    { id: "listky", name: "Lístky do kina alebo na koncert", desc: "Večer s obľúbeným filmom alebo kapelou – s kamarátmi ešte lepší.", icon: "🎤", age: ["13+"], price: [10, 80], only: "narodeniny", cat: "Zážitok" }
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
