// Dáta automatu: texty príležitostí, databáza darčekov a cenové pásma.
// Načítava sa pred app.js – konštanty sú dostupné ako globálne.

// ===================== PRÍLEŽITOSTI =====================
const OCCASIONS = {
    vianoce: {
        title: "Ježiškov automat na darčeky 🎄",
        badge: "👼 Z Ježiškovej dielne",
        heading: "Ježiškov automat na darčeky 🎁",
        subheading: "Nevieš, čo si priať pod stromček? Vyber svoj vek, zatoč automatom a nechaj Ježiška, nech ti poradí!",
        idleEmoji: "🎄",
        idleTitle: "Pripravený na losovanie!",
        idleDesc: "Nastav svoj vek a stlač veľké tlačidlo nižšie. Uvidíme, čo ti Ježiško vyberie!",
        thinking: "Ježiško premýšľa a prezerá sklad...",
        listTitle: "📜 List pre Ježiška",
        emptyList: "Zatiaľ tu nič nemáš. Keď ti padne super darček, klikni na „Chcem to!“",
        copyHeader: "🎄 Môj list pre Ježiška:",
        particles: { symbols: ["❄", "❅", "❆", "•"], mode: "fall", count: 30, size: [10, 24], duration: [6, 14] },
        confettiColors: ["#dc2626", "#16a34a", "#fbbf24", "#ffffff"]
    },
    narodeniny: {
        title: "Narodeninový automat na darčeky 🎂",
        badge: "🎉 Narodeninový pomocník",
        heading: "Narodeninový automat na darčeky 🎂",
        subheading: "Blížia sa narodeniny a nevieš, čo si priať? Vyber vek, zatoč automatom a nechaj sa prekvapiť!",
        idleEmoji: "🎁",
        idleTitle: "Pripravený na losovanie!",
        idleDesc: "Nastav vek a stlač veľké tlačidlo nižšie. Uvidíme, aký narodeninový darček ti padne!",
        thinking: "Hľadáme ten najlepší narodeninový darček...",
        listTitle: "🎈 Narodeninové priania",
        emptyList: "Zatiaľ tu nič nemáš. Keď ti padne super darček, klikni na „Chcem to!“",
        copyHeader: "🎂 Moje narodeninové priania:",
        particles: { symbols: ["🎈", "🎈", "🎉", "✨", "🎊"], mode: "rise", count: 18, size: [18, 34], duration: [10, 18] },
        confettiColors: ["#c026d3", "#7c3aed", "#f472b6", "#facc15", "#38bdf8"]
    }
};

// ===================== DATABÁZA DARČEKOV =====================
// price: orientačné rozpätie v €
// lean: jemná preferencia ("boy" / "girl") – darček sa nikdy nevylúči, len padá o niečo častejšie
// only: darček sa ponúka len pri danej príležitosti
const GIFTS = [
    // 3 – 5 rokov
    { id: "magna-tiles", name: "Magnetická stavebnica (napr. Magna-Tiles)", desc: "Farebné priesvitné dieliky, z ktorých postavíš svietiaci hrad alebo garáž.", icon: "🏰", age: ["3-5", "6-8"], price: [30, 90], cat: "Stavebnice" },
    { id: "albi-kniha", name: "Interaktívna hovoriaca kniha (Albi ceruzka)", desc: "Kniha, ktorá rozpráva príbehy, spieva pesničky a kladie zábavné otázky.", icon: "📖", age: ["3-5", "6-8"], price: [20, 45], cat: "Knihy a učenie" },
    { id: "vlacikodraha", name: "Drevená vláčikodráha s mostom", desc: "Postav si vlastné mesto s koľajnicami, tunelom a vláčikmi na magnet.", icon: "🚂", age: ["3-5"], price: [30, 80], lean: "boy", cat: "Hračky" },
    { id: "doktorsky-kufrik", name: "Doktorský kufrík so stetoskopom", desc: "Zachráň všetkých plyšákov a vylieč boľavé brušká celej rodine.", icon: "🩺", age: ["3-5"], price: [15, 35], cat: "Hry na povolania" },
    { id: "play-doh", name: "Veľká sada modelovacej hmoty Play-Doh", desc: "Vytvor si vlastnú zmrzlináreň, pizzériu alebo farebné príšerky.", icon: "🍦", age: ["3-5", "6-8"], price: [15, 35], cat: "Tvorenie" },
    { id: "odrazadlo", name: "Odrážadlo alebo prvá kolobežka", desc: "Super parťák na preteky po chodníku a výlety do parku.", icon: "🛴", age: ["3-5"], price: [35, 90], cat: "Pohyb" },
    { id: "domcek", name: "Domček pre bábiky alebo zvieratká", desc: "Vlastný malý svet s nábytkom, kde môžeš vymýšľať nekonečné príbehy.", icon: "🏡", age: ["3-5", "6-8"], price: [40, 120], lean: "girl", cat: "Hračky" },
    { id: "hasicske-auto", name: "Veľké hasičské auto so sirénou", desc: "Má výsuvný rebrík a blikajúce majáky na záchranné akcie v obývačke.", icon: "🚒", age: ["3-5"], price: [20, 50], lean: "boy", cat: "Autá" },
    { id: "typi", name: "Detský stan – týpí do izbičky", desc: "Tajná skrýša na čítanie rozprávok a bunkrovanie s baterkou.", icon: "⛺", age: ["3-5", "6-8"], price: [35, 80], cat: "Do izbičky" },
    { id: "prstove-farby", name: "Sada na maľovanie prstovými farbami", desc: "Veľké papiere a bezpečné farby, s ktorými môžeš tvoriť rukami.", icon: "🎨", age: ["3-5"], price: [10, 20], cat: "Tvorenie" },
    { id: "zoo-aquapark", name: "Výlet do zoo alebo aquaparku", desc: "Celý deň zážitkov s rodinou – žirafy, tobogány a zmrzlina na záver.", icon: "🦒", age: ["3-5", "6-8"], price: [20, 60], only: "narodeniny", cat: "Zážitok" },

    // 6 – 8 rokov
    { id: "lego", name: "LEGO stavebnica (City, Friends alebo Ninjago)", desc: "Postav si vesmírnu raketu, policajnú stanicu alebo tajný chrám.", icon: "🧱", age: ["6-8", "9-12"], price: [20, 120], cat: "Stavebnice" },
    { id: "dobble-karak", name: "Spoločenská hra Dobble alebo Karak", desc: "Rýchly postreh alebo dobrodružná výprava do podzemia plného pokladov.", icon: "🎲", age: ["6-8", "9-12"], price: [15, 45], cat: "Spoločenské hry" },
    { id: "mikroskop", name: "Detský mikroskop s preparátmi", desc: "Preskúmaj zblízka krídlo motýľa, list zo stromu alebo kvapku vody.", icon: "🔬", age: ["6-8", "9-12"], price: [30, 80], cat: "Veda a objavy" },
    { id: "rc-auto", name: "Auto na diaľkové ovládanie do terénu", desc: "Zvládne koberce, prahy aj záhradu a dokáže parádne drifty.", icon: "🏎️", age: ["6-8", "9-12"], price: [30, 80], cat: "RC modely" },
    { id: "naramky", name: "Kreatívna sada na výrobu náramkov", desc: "Korálky, prívesky a bavlnky na vlastné šperky pre teba aj kamarátov.", icon: "📿", age: ["6-8", "9-12"], price: [12, 30], lean: "girl", cat: "Tvorenie" },
    { id: "globus", name: "Globus so svetlom a zvieratami", desc: "Cez deň mapa sveta, v noci parádna lampička plná zvierat a pamiatok.", icon: "🌍", age: ["6-8", "9-12"], price: [30, 70], cat: "Objavovanie" },
    { id: "kuzelnik", name: "Kúzelnícky kufrík pre malých mágov", desc: "Nauč sa triky s kartami, miznúcou loptičkou a urob šou pre rodičov.", icon: "🎩", age: ["6-8", "9-12"], price: [20, 45], cat: "Zábava" },
    { id: "laboratorium", name: "Sada pokusov – Domáce laboratórium", desc: "Vyrob si vlastný sliz, vybuchujúcu sopku alebo farebné kryštály.", icon: "🧪", age: ["6-8", "9-12"], price: [20, 45], cat: "Veda a objavy" },
    { id: "komiks", name: "Komiksová kniha (napr. Psíkman alebo Hilda)", desc: "Napínavý a vtipný príbeh plný obrázkov, ktorý zhltneš za víkend.", icon: "📚", age: ["6-8", "9-12"], price: [10, 20], cat: "Knihy" },
    { id: "vysielacky", name: "Vysielačky pre tajných agentov", desc: "Dorozumievaj sa cez steny izieb alebo vonku na dvore na stovky metrov.", icon: "📻", age: ["6-8", "9-12"], price: [20, 50], cat: "Dobrodružstvo" },
    { id: "korcule", name: "Kolieskové alebo ľadové korčule", desc: "Skvelý pohyb – v zime na klzisko, na jar na cyklotrasu.", icon: "⛸️", age: ["6-8", "9-12"], price: [40, 90], cat: "Šport" },
    { id: "futbal", name: "Futbalová lopta a mini bránka", desc: "Trénuj priame kopy ako najväčšie hviezdy Ligy majstrov.", icon: "⚽", age: ["6-8", "9-12"], price: [25, 60], cat: "Šport" },
    { id: "sanky", name: "Sánky alebo boby", desc: "Keď napadne sneh, budeš prvý na kopci a najrýchlejší dole.", icon: "🛷", age: ["3-5", "6-8", "9-12"], price: [20, 60], only: "vianoce", cat: "Zimná zábava" },
    { id: "pernicky", name: "Sada na pečenie a zdobenie perníčkov", desc: "Formičky, farebné polevy a posýpky – upeč si vlastné vianočné ozdoby.", icon: "🍪", age: ["6-8", "9-12"], price: [15, 30], only: "vianoce", cat: "Tvorenie" },
    { id: "trampoliny", name: "Oslava v trampolínovom parku s kamarátmi", desc: "Skákanie, salta do penovej jamy a narodeninová torta na záver.", icon: "🤸", age: ["6-8", "9-12"], price: [15, 40], only: "narodeniny", cat: "Zážitok" },

    // 9 – 12 rokov
    { id: "3d-pero", name: "3D pero s náplňami", desc: "Kresli priamo do vzduchu a vytváraj vlastné 3D modely, okuliare či figúrky.", icon: "🖊️", age: ["9-12", "13+"], price: [25, 50], cat: "Tech a tvorenie" },
    { id: "vybusne-maciatka", name: "Kartová hra Výbušné mačiatka", desc: "Bláznivá, rýchla a poriadne napínavá hra, pri ktorej sa nasmeje celá rodina.", icon: "💣", age: ["9-12", "13+"], price: [20, 30], cat: "Spoločenské hry" },
    { id: "boffin", name: "Elektronická stavebnica Boffin", desc: "Poskladaj si vlastný alarm, rádio, detektor lži alebo svetelný meč.", icon: "⚡", age: ["9-12"], price: [40, 100], cat: "Tech a veda" },
    { id: "instax", name: "Instantný fotoaparát (Instax)", desc: "Odfoť kamarátov a fotka ti hneď vylezie z foťáku do ruky.", icon: "📸", age: ["9-12", "13+"], price: [70, 110], cat: "Foto" },
    { id: "robot-dron", name: "Programovateľný robot alebo mini dron", desc: "Nauč robota tancovať alebo si zalietaj s malým dronom v izbe.", icon: "🤖", age: ["9-12", "13+"], price: [40, 150], cat: "Tech" },
    { id: "hlavolam", name: "Hlavolam: rýchlostná Rubikova kocka alebo Perplexus", desc: "Rýchlostná kocka na prvé rekordy alebo 3D guľové bludisko – obe preveria trpezlivosť a šikovné ruky.", icon: "🧩", age: ["9-12", "13+"], price: [15, 40], cat: "Hlavolamy" },
    { id: "textil", name: "Sada na maľovanie na textil alebo tenisky", desc: "Navrhni si vlastné tričko alebo plátennú tašku, akú nemá nikto iný.", icon: "👟", age: ["9-12", "13+"], price: [15, 35], cat: "Móda a tvorenie" },
    { id: "knizna-seria", name: "Kniha zo série Harry Potter alebo Denník odvážneho bojka", desc: "Príbehy, od ktorých sa neodtrhneš ani s baterkou pod perinou.", icon: "🧙", age: ["9-12"], price: [12, 25], cat: "Knihy" },
    { id: "led-pasik", name: "LED pásik s ovládačom do izby", desc: "Zmeň svoju izbu na hráčsky brloh alebo farebnú chill zónu.", icon: "🌈", age: ["9-12", "13+"], price: [15, 35], cat: "Do izbičky" },
    { id: "skateboard", name: "Skateboard alebo freestyle kolobežka", desc: "Nauč sa prvé triky v skateparku alebo pred domom.", icon: "🛹", age: ["9-12", "13+"], price: [50, 150], cat: "Šport" },
    { id: "bowling", name: "Bowling s kamarátmi", desc: "Pár dráh, hranolky a súboj o to, kto zhodí najviac strikeov.", icon: "🎳", age: ["9-12"], price: [20, 50], only: "narodeniny", cat: "Zážitok" },

    // 13+ rokov
    { id: "sluchadla", name: "Bezdrôtové slúchadlá s potlačením hluku", desc: "Čistý zvuk na hudbu, hry aj podcasty bez rušenia okolia.", icon: "🎧", age: ["13+"], price: [70, 250], cat: "Tech" },
    { id: "reproduktor", name: "Prenosný Bluetooth reproduktor", desc: "Vezmi si obľúbenú hudbu von s partiou alebo do izby.", icon: "🔊", age: ["13+"], price: [30, 120], cat: "Tech" },
    { id: "party-hra", name: "Párty spoločenská hra (Krycie mená alebo Dixit)", desc: "Skvelé hry na večery s kamarátmi aj rodinné oslavy.", icon: "🃏", age: ["13+"], price: [20, 35], cat: "Spoločenské hry" },
    { id: "poukazka", name: "Poukážka do obľúbeného obchodu alebo na zážitok", desc: "Vyber si presne to oblečenie, hru alebo knihu, po ktorej túžiš.", icon: "🎟️", age: ["13+"], price: [20, 100], cat: "Voľba" },
    { id: "herne-prislusenstvo", name: "Herná myš alebo mechanická podsvietená klávesnica", desc: "Vylepši svoj herný setup o presnejšie a rýchlejšie ovládanie.", icon: "🖱️", age: ["13+"], price: [30, 120], cat: "Gaming" },
    { id: "kozmetika", name: "Sada na starostlivosť o pleť / kozmetický balíček", desc: "Pleťové masky, balzamy a vône pre domáci wellness večer.", icon: "🧴", age: ["13+"], price: [20, 50], lean: "girl", cat: "Starostlivosť" },
    { id: "graficky-tablet", name: "Grafický tablet na kreslenie k počítaču", desc: "Kresli digitálne ilustrácie, komiksy alebo upravuj fotky ako profík.", icon: "🖌️", age: ["13+"], price: [40, 120], cat: "Tvorba" },
    { id: "mikina-ruksak", name: "Teplá mikina alebo štýlový ruksak", desc: "Pohodlný kúsok do školy aj na výlety s kamarátmi.", icon: "🎒", age: ["13+"], price: [30, 70], cat: "Móda" },
    { id: "unikovka", name: "Úniková hra (escape room) s partiou", desc: "Hodina hádaniek, zámkov a tajných chodieb – zvládnete sa dostať von?", icon: "🗝️", age: ["13+"], price: [40, 120], only: "narodeniny", cat: "Zážitok" },
    { id: "listky", name: "Lístky do kina alebo na koncert", desc: "Večer s obľúbeným filmom alebo kapelou – a s kamarátmi ešte lepší.", icon: "🎤", age: ["13+"], price: [10, 80], only: "narodeniny", cat: "Zážitok" }
];

// ===================== ROZPOČTY (v €) =====================
const BUDGETS = {
    any: [0, Infinity],
    low: [0, 30],
    mid: [30, 80],
    high: [80, Infinity]
};
