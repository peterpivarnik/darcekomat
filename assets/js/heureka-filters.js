// Filtre kategórií Heureky (téma, typ, značka…) pre produkty pri tipe – podľa heurekaCategory v gifts.js.
// Každý filter vráti iných 10 najobľúbenejších produktov, takže automat má z čoho vyberať.
// base = bežné ceny kategórie bez filtra, [filter, od, do] = bežné ceny (20.–80. percentil) s filtrom.
// Filtre sa berú z adries kategórií na Heureke (napr. https://plysaci.heureka.sk/f:6147:114288/).
// Ceny slúžia len na to, aby mali pri zvolenom rozpočte prednosť vhodné filtre.
const HEUREKA_FILTERS = {
    // Klasické fotoaparáty: Klasický fotoaparát Lomography, Klasický fotoaparát Fujifilm, Klasický fotoaparát Kodak, Klasický fotoaparát AGFA, Klasické fotoaparáty Ilford
    666: { base: [37, 136], filters: [["f:2694:460938", 49, 451], ["f:2694:111655", 70, 170], ["f:2694:123498", 20, 55], ["f:2694:67641", 15, 24], ["f:2694:233702", 20, 27]] },
    // Slúchadlá: Bezdrôtové slúchadlá, Drôtové slúchadlá, Slúchadlá do uší, Slúchadlá cez hlavu, Slúchadlá za uši, Slúchadlá kôstky, Slúchadlá okolo uší, Otvorené slúchadlá, Polozavreté slúchadlá, open-ear slúchadlá, Kostné slúchadlá
    709: { base: [34, 159], filters: [["f:1571:19899", 49, 151], ["f:1571:509083", 10, 47], ["f:2002:105447", 18, 159], ["f:2002:105448", 49, 202], ["f:2002:105449", 69, 381], ["f:24002:30954441", 20, 129], ["f:47554:50820275", 50, 149], ["f:24002:8430268", 32, 337], ["f:24002:8430287", 27, 155], ["f:47754:1", 79, 185], ["f:24002:19532309", 60, 113]] },
    // Vysielačky a rádiostanice: PMR vysielačky, Vysielačky Sencor
    735: { base: [20, 62], filters: [["f:12396:103221", 28, 92], ["f:3022:18610", 16, 41]] },
    // Grafické tablety: Grafické tablety Wacom, Grafické tablety XP-PEN, Grafické tablety Huion
    752: { base: [36, 325], filters: [["f:2860:104265", 73, 987], ["f:2860:29452731", 36, 296], ["f:2860:18821021", 74, 509]] },
    // Klávesnice: Herné klávesnice, Herná mechanická klávesnica, Herná klávesnica bezdrôtová, Bezdrôtové klávesnice, Herná klávesnica RGB, RGB mechanická klávesnica
    763: { base: [29, 70], filters: [["f:12498:1", 53, 132], ["f:12498:1;24972:1", 19, 83], ["f:12498:1;12866:106915", 43, 150], ["f:12866:106915", 22, 141], ["f:12498:1;28198:1", 19, 83], ["f:24972:1;28198:1", 47, 93]] },
    // Korčule na ľad: Krasokorčuliarske korčule, Detské korčule na ľad, detské korčule kačičky, detské korčule 2v1, 2v1, detské korčule s prackami, detské hokejové korčule
    1116: { base: [29, 73], filters: [["f:4208:66122", 20, 62], ["f:10144:106954", 33, 50], ["f:10144:106954;30532:1", 12, 27], ["f:10144:106954;18794:1", 41, 60], ["f:18794:1", 36, 72], ["f:10144:106954;30534:30029883", 15, 60], ["f:4208:70910;10144:106954", 32, 70]] },
    // Puzzle: Pre deti, Krtko, Star Wars, Trollovia, Ľadové kráľovstvo, Ľadové kráľovstvo 2, Labková patrola, Ako vycvičiť draka, Mickey Mouse, Cars, Spiderman, Macko Pu
    1303: { base: [8, 18], filters: [["f:25661:69114", 7, 18], ["f:23999:8431429", 5, 6], ["f:23999:9472220", 9, 18], ["f:23999:9472233", 4, 9], ["f:23999:8431494", 4, 9], ["f:23999:28112163", 4, 12], ["f:23999:9472227", 6, 7], ["f:23999:8431629", 11, 19], ["f:23999:8431490", 5, 9], ["f:23999:9476939", 5, 9], ["f:23999:8431496", 5, 10], ["f:23999:8431431", 6, 14]] },
    // Plyšáci: Plyšové hračky pre bábätká, Labková patrola plyšák, Medvedík Pú plyšák, Myška Minnie plyšák, Plyšové hračky Mickey Mouse, Krtko plyšák, Plyšovým medvedíkom, Plyšáci Minecraft, Mario plyšák
    1304: { base: [15, 28], filters: [["f:6252:19451", 9, 28], ["f:5868:9467291", 9, 13], ["f:5868:30132548", 9, 20], ["f:5868:486169", 13, 31], ["f:5868:485268", 14, 26], ["f:5868:22025204", 17, 28], ["f:6147:114288", 12, 27], ["f:5868:22025206", 8, 20], ["f:5868:9467292", 11, 23]] },
    // Kartové hry: Pexesa, party kariet, Kartové hry 2020, Pán prsteňov, Harry Potter
    1305: { base: [7, 28], filters: [["f:6107:114528", 4, 11], ["f:6107:2703120", 5, 11], ["f:27253:2020", 7, 15], ["f:16701:11102503", 15, 61], ["f:16701:23549922", 7, 50]] },
    // Súpravy autodráh: Hot Wheels, Elektrické, Mechanické, Carrera, Wader, Súpravy autodráh Polistil
    1306: { base: [27, 78], filters: [["f:26053:29851741", 27, 78], ["f:28413:29620455", 29, 132], ["f:28413:29620454", 34, 78], ["f:6253:27880", 29, 64], ["f:6253:111753", 19, 55], ["f:6253:8835951", 11, 96]] },
    // Skateboard komplety: waveboardy, Santa cruz skateboard, Enuff skateboards, Tempish skateboard, Reaper skateboard, Jart skateboard, Almost skateboards
    1339: { base: [17, 29], filters: [["f:23422:1", 12, 76], ["f:6701:137003", 115, 167], ["f:6701:6181420", 57, 69], ["f:6701:106820", 18, 40], ["f:6701:201298", 29, 33], ["f:6701:179732", 101, 111], ["f:6701:155896", 89, 101]] },
    // Stolné futbaly: Stolné futbaly Chemoplast, Stolné futbaly Wiky
    1456: { base: [17, 174], filters: [["f:8125:474372", 18, 31], ["f:8125:170655", 16, 36]] },
    // Stavebnice LEGO®: LEGO Duplo, LEGO Juniors, LEGO City, LEGO Creator Expert, LEGO Architecture, LEGO Ninjago, LEGO Elves
    1474: { base: [34, 116], filters: [["f:6125:110887", 16, 69], ["f:6125:8540356", 37, 49], ["f:6125:110872", 51, 131], ["f:6125:28090152", 35, 491], ["f:6125:452470", 55, 198], ["f:6125:452462", 25, 97], ["f:6125:8533238", 73, 146]] },
    // Doskové hry: párty stolové hry, Stolové hry pre dvoch, Stolové hry pre jedného, Stolové hry pre celú rodinu, vedomostné stolové hry, Logické stolové hry, RPG stolové hry, stolové hry Albi, stolová hra Allplay, Dino stolové hry, Star Trek stolová hra
    1475: { base: [20, 30], filters: [["f:11057:493906", 13, 36], ["f:11056:114547", 11, 30], ["f:11056:114549", 12, 26], ["f:11057:484867", 19, 33], ["f:11057:37324019", 21, 28], ["f:11057:484854", 10, 26], ["f:11057:38564833", 23, 56], ["f:6120:13640", 24, 31], ["f:6120:35535546", 19, 33], ["f:6120:13600", 12, 30], ["f:27458:29319156", 28, 47]] },
    // Cestovné hry: Magnetické hry Albi, Cestovné hry Dino, Cestovné hry Haba
    1476: { base: [5, 24], filters: [["f:6124:74245;7594:114504", 5, 6], ["f:6124:40343", 6, 8], ["f:6124:113061", 9, 14]] },
    // Hračky do vody: Hračky do vody Sedola, Hračky do vody Airhead
    1477: { base: [8, 20], filters: [["f:7177:49138787", 10, 21], ["f:7177:40659218", 190, 305]] },
    // Drevené hračky: Drevené kocky, Puzzle, Vkladačky, Ťahacie, Motorické, Didaktické, Little Dutch
    1478: { base: [17, 30], filters: [["f:6244:112848", 7, 23], ["f:6244:8252057", 5, 13], ["f:6244:29154915", 9, 21], ["f:6244:9453332", 3, 21], ["f:29235:1", 10, 24], ["f:29236:1", 10, 23], ["f:6243:8983091", 17, 21]] },
    // Figúrky a zvieratká: Figúrky Ľadové kráľovstvo, Figúrky Hasbro, Zvieratká Hatchimals, Figúrky a zvieratká Dinosaury, Figúrky koní, Figúrky a zvieratká Ako vycvičiť Draka, Koníky My Little Pony, Zvieratká Littlest Pet Shop, Menej ako 8 cm, 8—9,9 cm, 10—13,9 cm, 14—25,5 cm, 25,5 cm a viac, Menej ako 3 roky
    1479: { base: [20, 52], filters: [["f:10919:8577461", 6, 10], ["f:7188:33494", 12, 47], ["f:10919:12625859", 9, 44], ["f:7553:8826778", 26, 52], ["f:7553:8826777", 5, 23], ["f:10919:8577453", 10, 23], ["f:10919:229541", 5, 23], ["f:10919:506168", 10, 18], ["f:7555:21514", 5, 28], ["f:7555:21522", 8, 29], ["f:7555:31443", 7, 30], ["f:7555:33885", 22, 32], ["f:7555:41661", 30, 84], ["f:7191:31416", 6, 15]] },
    // Bábiky: bábiky L.O.L. Surprise, bábiky Monster High, bábiky Enchantimals, bábika Baby Annabell, Frozen - Ľadového kráľovstva, Česacie hlavy, Na! Na! Na! Surprise, Rainbow High, Shadow High, Llorens, Corolle, Látkové
    1480: { base: [22, 38], filters: [["f:11058:17320368", 11, 30], ["f:11058:474863", 23, 40], ["f:11058:13310904", 12, 32], ["f:11058:113635", 24, 57], ["f:11058:8973324", 9, 17], ["f:28201:1", 25, 46], ["f:11058:31060895", 10, 20], ["f:11058:45322386", 15, 34], ["f:11058:45322328", 14, 63], ["f:6567:8972887", 51, 65], ["f:6567:122287", 21, 52], ["f:40925:1", 13, 63]] },
    // Detské hojdačky a hojdadlá: Hojdačka pre deti, Drevená hojdačka, Plastová hojdačka, Kovová hojdačka, Textilné hojdačka, Hojdacie kruhy, Drevené
    1481: { base: [18, 59], filters: [["f:10909:110893", 7, 33], ["f:16678:160757", 11, 37], ["f:16678:157618", 9, 14], ["f:16678:164522,1158910", 26, 349], ["f:16678:445188", 29, 287], ["f:29297:1", 29, 73], ["f:10909:110893;16678:160757", 10, 54]] },
    // Detské preliezačky: Do bytu
    1483: { base: [13, 143], filters: [["f:29308:1", 244, 430]] },
    // Pieskoviská: pieskovisko plastové, Drevené pieskovisko, S krytom
    1484: { base: [20, 90], filters: [["f:13270:110930", 11, 37], ["f:13270:110931", 37, 112], ["f:16690:1", 18, 198]] },
    // Hracie domčeky: Záhradné domčeky, Drevené domčeky, Hracie domčeky Marimex, Hracie domčeky Smoby
    1485: { base: [50, 268], filters: [["f:14130:110921;29671:1", 126, 225], ["f:14130:110921;16682:364835", 319, 1299], ["f:7265:8375249", 399, 560], ["f:7265:38775", 153, 268]] },
    // Kočíky pre bábiky: Hlboký kočík pre bábiky, Športový kočík pre bábiky, Golfový kočík pre bábiky, Kombinovaný kočík pre bábiky, 2–3 roky, Bayer Chic 2000
    1729: { base: [20, 65], filters: [["f:7592:113651", 44, 68], ["f:7592:113630", 27, 72], ["f:7592:113653", 11, 20], ["f:7592:113629", 50, 98], ["f:20140:2-3", 37, 87], ["f:6927:113163", 53, 65]] },
    // Postieľky pre bábiky: Postieľky pre bábiky Teddies, Postieľky pre bábiky Lamps
    1730: { base: [20, 50], filters: [["f:6566:178077", 17, 27], ["f:6566:220927", 14, 16]] },
    // Domčeky pre bábiky: Drevený domček pre bábiky, Plastový domček pre bábiky, Pre bábiky KidKraft
    1731: { base: [49, 221], filters: [["f:11072:113644", 37, 82], ["f:11072:113645", 22, 221], ["f:6925:163655", 80, 172]] },
    // Doplnky pre bábiky: Oblečenie, Jedálenské stoličky, Karavany, Stoličky
    1732: { base: [14, 69], filters: [["f:7590:113617", 16, 61], ["f:7590:29756485", 17, 33], ["f:7590:29756475", 46, 109], ["f:7590:29756650", 18, 35]] },
    // Hlavolamy: Kocky, ježko v klietke, hlavolamy z dreva, hlavolamy z kovu, Hanayama japonské hlavolamy, Pre deti, Hlavolamy Stiefel
    1733: { base: [6, 20], filters: [["f:6246:112855", 3, 19], ["f:6246:487251", 6, 8], ["f:7489:487257", 16, 43], ["f:7489:487258", 8, 13], ["f:6245:658006", 12, 24], ["f:12230:34224", 3, 17], ["f:6245:45088928", 6, 35]] },
    // Bábky: Maňušky, Bábky Mikro hračky, Bábky Moravská Ústredňa Brno
    1736: { base: [8, 17], filters: [["f:7258:19161993", 10, 18], ["f:7256:159109", 4, 9], ["f:26112:30779910", 18, 24]] },
    // Autá, lietadlá, lode: Lietadlá, Lode, Traktory, Motorky, Vrtuľníky, Autobusy, Hot Wheels
    1838: { base: [24, 54], filters: [["f:7381:905622", 9, 24], ["f:7381:522929", 16, 67], ["f:7381:111568", 22, 36], ["f:7381:13188751", 8, 27], ["f:7381:13188750", 11, 37], ["f:7381:19162191", 7, 17], ["f:26133:18820226", 9, 37]] },
    // Plechové hračky: Plechové hračky GOKI, Plechové hračky Lena, Plechové hračky Moulin Roty
    1845: { base: [5, 57], filters: [["f:7238:8302813", 9, 14], ["f:7238:140505", 5, 9], ["f:7238:8474294", 16, 18]] },
    // Detské náradie : Vŕtačky, Ponky s náradím, So zvukom, Pracovné prilby, Kovové náradie, Náradie v kufríku, Plastové náradie
    1849: { base: [22, 44], filters: [["f:6920:523034", 13, 34], ["f:6920:523033", 44, 119], ["f:27031:1", 17, 67], ["f:6920:29735947", 6, 47], ["f:29006:29738296", 5, 40], ["f:29007:1", 14, 67], ["f:29006:29738294", 13, 83]] },
    // Detské lopty a balóny: Detské lopty a balóny Haba, Detské lopty a balóny Ludi
    1850: { base: [5, 30], filters: [["f:7344:8442848", 6, 9], ["f:7344:337367", 6, 16]] },
    // Detské hudobné hračky a nástroje: Elektrické gitary, Piana, Gitary, Xylofóny, Bubienky, Akustické gitary
    1853: { base: [16, 36], filters: [["f:7743:29430983", 22, 33], ["f:7743:523037", 18, 74], ["f:7743:29848920,29430983", 19, 32], ["f:7743:113716", 5, 12], ["f:7743:113710", 18, 31], ["f:7743:29848920", 9, 28]] },
    // Stavebnice Seva: Monti System
    2072: { base: [31, 69], filters: [["f:43771:1", 14, 32]] },
    // Hojdacie koníky: Drevený kone
    2141: { base: [39, 78], filters: [["f:29265:29768857;29295:1", 50, 108]] },
    // Mikroskopy: Digitálne mikroskopy, Menej ako 400×, Mikroskopy Levenhuk, Mikroskopy Kern, Mikroskopy Bresser
    2165: { base: [38, 86], filters: [["f:15543:1", 32, 198], ["f:15194:66612", 15, 89], ["f:15262:161205", 35, 89], ["f:15262:29528641", 695, 1765], ["f:15262:151374", 45, 269]] },
    // Stavebnice Geomag: Mechanics, Panels, Magicube
    2180: { base: [12, 78], filters: [["f:30283:29963905", 18, 37], ["f:7224:110850", 24, 60], ["f:30283:29963907", 13, 97]] },
    // RC modely: RC autíčok, RC loďami, 1:8, 1:10, 1:12, 1:16, 1:18, Vodeodolné, So svetelnými efektmi
    2318: { base: [20, 88], filters: [["f:8254:131407", 27, 202], ["f:8254:131406", 22, 526], ["f:10377:3599711", 248, 645], ["f:10377:3575703", 107, 409], ["f:10377:3804432", 32, 289], ["f:10377:3576315", 26, 130], ["f:10377:3599710", 22, 202], ["f:31463:1", 88, 226], ["f:31466:1", 42, 124]] },
    // Detské trojkolky: Detské trojkolky Lorelli, Detské trojkolky Lean Toys
    2332: { base: [40, 109], filters: [["f:11013:511336", 50, 146], ["f:11013:29138147", 61, 112]] },
    // Modelíny: Inteligentné plastelíny, Play-Doh, FIMO, Plastelíny, Polymérové, Jovi
    2333: { base: [4, 23], filters: [["f:16761:470782", 6, 25], ["f:26094:20175425", 13, 18], ["f:26094:29858671", 4, 12], ["f:29914:29900619", 6, 25], ["f:16761:29858670", 2, 9], ["f:16741:439050", 2, 22]] },
    // Detské odrážadlá: odrážadlá autá, odrážadlo motorku, odrážadlo bicykel, drevené odrážadlo, Od 1,5 do 4 rokov, Traktory, S nafukovacími kolesami, Rastúce, S vodiacou tyčou, 2v1, 3v1
    2366: { base: [26, 57], filters: [["f:28086:29482703", 27, 57], ["f:28086:29482704", 19, 47], ["f:28086:29482705", 25, 50], ["f:28085:29482634", 42, 69], ["f:19806:75747,57223", 31, 57], ["f:28086:29482707", 37, 62], ["f:18887:483288", 46, 120], ["f:30750:1", 37, 48], ["f:30752:1", 35, 55], ["f:30757:1", 36, 49], ["f:30758:1", 33, 67]] },
    // Školské batohy: školské batohy na kolieskach, Dievčenské školské batohy, Školské batohy pre chlapcov, Pre druhý stupeň, Aktovky, Stil, Bagmaster, Vans, školské batohy Dakine
    2382: { base: [48, 90], filters: [["f:25605:1", 50, 119], ["f:25550:9468453", 58, 87], ["f:25550:9468455", 60, 90], ["f:14114:1", 41, 86], ["f:14115:110742", 62, 94], ["f:9101:379845", 33, 53], ["f:9101:125484", 33, 90], ["f:9101:106394", 26, 35], ["f:9101:74217", 49, 78]] },
    // Detské elektrické vozidlá: detské autíčka, Elektrické autíčko pre dvoch, motorky, elektrické trojkolky, elektrické štvorkolky, elektrickým traktorom, Elektrické vozidlá pre najmenších, Elektrické vozidlá pre staršie deti
    2431: { base: [179, 749], filters: [["f:14102:526424", 117, 390], ["f:14103:1", 332, 468], ["f:14102:110736", 156, 455], ["f:14102:143073", 123, 172], ["f:14102:110735", 89, 729], ["f:14102:110763", 168, 390], ["f:10506:56416", 89, 185], ["f:10506:6-", 421, 869]] },
    // Lietajúce šarkany: Jednošnúrové, Lietajúce šarkany Rappa
    2639: { base: [6, 21], filters: [["f:29898:1", 7, 11], ["f:16737:491123", 3, 8]] },
    // Detské kostýmy: Spiderman, Batmanom, Superman, Avengers, Star Wars, Harryho Pottera, Mickey Mouse, Minnie, Mimoni
    2644: { base: [10, 16], filters: [["f:25342:29086952", 11, 36], ["f:25342:29086949", 6, 29], ["f:25342:29086950", 21, 33], ["f:25342:29086953", 4, 36], ["f:25342:29086955", 16, 40], ["f:25342:29458093", 6, 25], ["f:25342:29086981", 2, 17], ["f:25342:29086954", 5, 36], ["f:25342:29086961", 20, 43]] },
    // Detské boby a sane: Boby s brzdami, Boby s volantom, Boby s operadlom, Boby s bezpečnostným pásom, Menej ako 50 kg, 50—60 kg, 70—75 kg, 80—90 kg, 90 kg a viac, Drevo, Kov
    2685: { base: [20, 67], filters: [["f:11121:1;14018:109936", 20, 77], ["f:14019:1", 60, 104], ["f:20272:1", 35, 102], ["f:20274:1", 18, 29], ["f:11117:38621", 16, 24], ["f:11117:77193", 7, 60], ["f:11117:78960", 28, 119], ["f:11117:82994", 70, 105], ["f:11117:85911", 63, 77], ["f:29049:29740737", 35, 71], ["f:29049:29740739", 76, 181]] },
    // Fingerboardy: Fingerboardy Spin Master
    2701: { base: [3, 26], filters: [["f:38216:35797127", 5, 22]] },
    // Drevené vláčiky: Koľaje, Lokomotívy, Vláčikodráhy, Woody, Brio, Bino, Bigjigs, Lokomotívy
    2721: { base: [16, 36], filters: [["f:10325:23553079", 16, 19], ["f:10325:214399,115910", 11, 26], ["f:10325:24520269", 22, 72], ["f:10323:114135", 21, 34], ["f:10323:109230", 20, 63], ["f:10323:79558", 10, 26], ["f:10323:326954", 13, 57], ["f:10325:214399", 8, 20]] },
    // Kozmetické súpravy: Sety produktov, Kozmetické súpravy Vivian Grey
    2729: { base: [9, 49], filters: [["f:34279:30890671", 12, 47], ["f:10754:1255771", 7, 12]] },
    // Stavebnice Playmobil: Playmobil 1.2.3, Dragons, Ghostbusters, City Action, Dollhouse, Spirit, City Life
    2731: { base: [33, 85], filters: [["f:27994:29453037", 5, 61], ["f:27994:29453061", 10, 35], ["f:27994:29453050", 19, 32], ["f:27994:29453034", 38, 74], ["f:27994:29453039", 15, 21], ["f:27994:29453052", 9, 24], ["f:27994:29453035", 8, 92]] },
    // LED osvetlenie: diaľkovým ovládaním, 2 700–3 300, 5 300–6 500, LED osvetlenie Zumaline
    2890: { base: [25, 126], filters: [["f:23829:1", 22, 29], ["f:23828:2700-3300", 8, 22], ["f:23828:5300-6500", 53, 130], ["f:13560:354512", 18, 24]] },
    // Škrábacie obrázky: Djeco, Škrábacie obrázky Tookyland
    2987: { base: [6, 13], filters: [["f:16748:500754", 6, 11], ["f:16748:36088889", 3, 7]] },
    // Detské vyšívanie: Detské vyšívanie Lucy&Leo
    2989: { base: [13, 40], filters: [["f:14000:28141419", 11, 27]] },
    // Detské kuchynky: z dreva, plastové modely, So zvukmi, Woody, Smoby, Detská kuchynka Little Dutch, Detská kuchynka KidKraft, Kuchynka pre deti EcoToys
    3016: { base: [40, 89], filters: [["f:19825:422431", 57, 89], ["f:19825:422430", 27, 44], ["f:27902:1", 44, 115], ["f:14443:120743", 49, 89], ["f:14443:120741", 44, 87], ["f:14443:9016971", 86, 138], ["f:14443:152893", 111, 203], ["f:14443:8623951", 57, 90]] },
    // Interaktívne hračky: od 2 do 3 rokov, plyšiaci, kúzelné čítanie, dievčatá
    3018: { base: [20, 39], filters: [["f:14215:30833", 18, 39], ["f:14213:481410;14215:30833", 12, 24], ["f:14213:8972255;14215:2-3", 11, 36], ["f:14215:19073;14216:368648", 30, 65]] },
    // Elektronické stavebnice: do 7 rokov veku, od 8 rokov, Elektronické stavebnice Fischertechnik, Elektronické stavebnice ElecFreaks, Elektronické stavebnice Arduino
    3020: { base: [23, 58], filters: [["f:21427:-7", 18, 39], ["f:21427:8-11", 33, 58], ["f:14232:762407", 39, 167], ["f:14232:8383732", 12, 59], ["f:14232:589879", 46, 119]] },
    // Plastové vláčiky: Plastové vláčiky MaDe
    3023: { base: [16, 36], filters: [["f:14325:130791", 13, 22]] },
    // Kovové vláčiky: Kovové vláčiky Pequetren
    3024: { base: [7, 100], filters: [["f:14317:9030008", 38, 67]] },
    // Ostatné spoločenské hry: Kendama, Diabolo, Ostatné spoločenské hry Neo-Sport, Ostatné spoločenské hry Vilac
    3036: { base: [7, 149], filters: [["f:14510:30715693", 25, 29], ["f:14510:30715692", 4, 9], ["f:26107:43294112", 68, 141], ["f:26107:29459851", 17, 70]] },
    // Detské obchodíky: Pokladne, Peniaze, Nákupné vozíky, Drevené obchody
    3079: { base: [15, 34], filters: [["f:16710:201045", 20, 39], ["f:16710:201047", 3, 4], ["f:16710:201048", 15, 63], ["f:16710:183862;29233:29756460", 2, 86]] },
    // Hopsadlá: Jednorožce, Skákacie pogo tyče
    3132: { base: [13, 24], filters: [["f:20115:461190", 16, 29], ["f:18885:29735924", 13, 26]] },
    // Hry na upratovanie a starostlivosť o domácnosť: Vysávače, Práčky, Źehličky
    3140: { base: [16, 30], filters: [["f:30327:29976176", 18, 34], ["f:30327:29976178", 17, 116], ["f:30327:29976175", 9, 19]] },
    // Hry na profesie: Doktorandské kufríky, Doktorandské sety
    3141: { base: [18, 35], filters: [["f:16676:183865;30330:29976173", 9, 49], ["f:16676:183865;30331:1", 9, 25]] },
    // Pečiatky pre deti: Pečiatky pre deti Detoa, Pečiatky pre deti Colop, Pečiatky pre deti Multiprint
    3150: { base: [8, 15], filters: [["f:16744:8578065", 4, 4], ["f:16744:8379539", 13, 16], ["f:16744:8371890", 19, 21]] },
    // Hrejivé plyšové hračky: Albi, Hrejivé plyšové hračky Marvida, Hrejivé plyšové hračky inatura Belgium
    3653: { base: [16, 26], filters: [["f:16738:197584", 18, 25], ["f:16738:29675699", 30, 30], ["f:16738:197585", 20, 22]] },
    // Magnetky pre deti: Magnetky pre deti LAMPS
    3769: { base: [9, 20], filters: [["f:16740:596746", 5, 9]] },
    // Malé parádnice: Náramky, Nechtová štúdia, Malé parádnice Klein, Malé parádnice Lamps
    4008: { base: [14, 35], filters: [["f:17670:201057", 1, 2], ["f:17670:29855596", 14, 22], ["f:16734:178470", 11, 29], ["f:16734:178476", 4, 12]] },
    // Výtvarné a kreatívne sady: Pre dievčatá, Pre chlapcov, Výtvarné a kreatívne sady Bambino, Výtvarné a kreatívne sady MFP Paper, Výtvarné a kreatívne sady Kidea
    4713: { base: [24, 42], filters: [["f:25507:10049700", 25, 33], ["f:25507:10049702", 13, 33], ["f:20556:36026179", 13, 34], ["f:26226:41505853", 3, 5], ["f:20556:38762743", 2, 5]] },
    // Detské koráliky: Drevené, Sklenené, Detské koráliky Small Foot
    4786: { base: [12, 36], filters: [["f:28929:29725383", 0, 14], ["f:28929:29725384", 1, 7], ["f:24775:40450322", 8, 17]] },
    // Montessori zmyslové pomôcky: Drevené hojdačky Montessori
    4810: { base: [10, 68], filters: [["f:22027:29768874", 10, 24]] },
    // Loom bands: Rainbow Loom, Loom bands Bony plus
    4895: { base: [7, 13], filters: [["f:21520:677246", 4, 12], ["f:21520:40600899", 1, 8]] },
    // 3D perá: 3D perá Penobon, 3D perá 3DOODLER
    5191: { base: [21, 42], filters: [["f:23513:8894832", 39, 49], ["f:23513:22641206", 15, 218]] },
    // Fidget spinnery: Fidget spinnery HARAHU
    5313: { base: [2, 10], filters: [["f:24432:49760744", 4, 7]] },
    // Futbalové bránky: Futbalové bránky Schildkrot
    5332: { base: [21, 58], filters: [["f:24594:30735847", 33, 63]] },
    // Pieskovanie obrázkov: Sady na pieskovanie, Farebné piesky na pieskovanie
    5381: { base: [9, 20], filters: [["f:31374:30277115", 14, 17], ["f:31374:30277116", 3, 4]] },
    // 3D puzzle: Star Wars, 3D puzzle Joko, 3D puzzle Nixim, 3D puzzle Metal Earth, 3D puzzle Stadium 3D Replica, 3D puzzle RoboTime
    5470: { base: [12, 48], filters: [["f:26620:28130769", 14, 32], ["f:25823:13424440", 3, 10], ["f:25823:15823741", 11, 30], ["f:25823:13424450", 11, 25], ["f:25823:32099659", 22, 42], ["f:25823:13424423", 10, 38]] },
    // Detské teepee: Detské teepee G21
    5619: { base: [28, 59], filters: [["f:26888:29133069", 16, 30]] },
    // Bábiky Barbie: Barbie povolanie, Barbie s doplnkami, Barbie Dreamtopia, Barbie Chelsea a rodina, Barbie zberateľská, 29–30 cm, od 2 do 3 rokov, od 5 do 6 rokov
    5782: { base: [13, 38], filters: [["f:28010:29458037", 12, 27], ["f:28014:1", 25, 41], ["f:28010:29458075", 13, 33], ["f:28010:29458076", 15, 56], ["f:28013:1", 18, 56], ["f:28015:29-30", 14, 29], ["f:28009:2-3", 13, 24], ["f:28009:5-6", 30, 51]] },
    // Hračky do piesku: Formičky, Vedierka, Lopatky, Sady na piesok, Hračky do piesku Little Dutch
    5793: { base: [5, 18], filters: [["f:28157:29494495", 3, 7], ["f:28157:29494480", 2, 2], ["f:28157:29494698", 2, 9], ["f:28157:29494478", 3, 11], ["f:28161:36081046", 6, 10]] },
    // Bábkové divadlá: Bábkové divadlá Marionetino
    5829: { base: [16, 130], filters: [["f:28406:29610815", 12, 60]] },
    // Guľočkové dráhy: Drevené, Gravitrax
    5875: { base: [37, 77], filters: [["f:28831:29714462", 38, 80], ["f:30710:30119360", 9, 61]] },
    // Spotrebiče do detskej kuchynky: Kávovary, Mixéry, Toustery, Na batérie, So zvukmi
    5892: { base: [12, 33], filters: [["f:29029:29743792", 10, 47], ["f:29029:29743855", 11, 41], ["f:29029:29743791", 11, 20], ["f:29033:1", 8, 29], ["f:29035:1", 11, 31]] },
    // Skákacie hrady: Skákacie hrady Happy Hop
    5921: { base: [86, 513], filters: [["f:29387:34503647", 240, 513]] },
    // Detské tunely: Detské tunely 3 Sprouts
    5931: { base: [23, 39], filters: [["f:29481:46819612", 34, 38]] },
    // Vodné pištole: Vodné pištole Rappa, Vodné pištole ADDO, Vodné pištole MAC TOYS
    5945: { base: [14, 31], filters: [["f:29590:29811119", 2, 5], ["f:29590:29811109", 4, 14], ["f:29590:30085208", 6, 10]] },
    // Bluetooth reproduktory: retro Bluetooth reproduktor, Mini Bluetooth reproduktor, Bluetooth reproduktor FM rádio, vodeodolný Bluetooth reproduktor, party Bluetooth reproduktor, Bluetooth reproduktor vonkajší, Hlasový asistent, Multiroom
    5948: { base: [38, 253], filters: [["f:37940:1", 34, 347], ["f:37938:1", 17, 157], ["f:30555:1", 48, 156], ["f:30556:1", 51, 270], ["f:30782:1", 133, 579], ["f:43002:1", 33, 257], ["f:30559:1", 48, 399], ["f:42993:1", 178, 429]] },
    // Interaktívne roboty: Sphero, So svetelnými efektmi, So zvukovými efektmi, Robo zvieratká
    6251: { base: [25, 102], filters: [["f:31919:30456854", 65, 203], ["f:32047:1", 28, 64], ["f:32048:1", 28, 49], ["f:32045:30456688", 18, 29]] },
    // Detské balančné bicykle: S nafukovacími kolesami, Rastúce, S brzdou, Retro, Detské balančné bicykle Trike Fix
    6381: { base: [38, 185], filters: [["f:33375:30676444", 72, 226], ["f:33374:1", 35, 84], ["f:33362:1", 77, 135], ["f:33370:1", 74, 130], ["f:33373:42913378", 13, 34]] },
    // Detské záhradné náradie: Detské kovové záhradné náradie, Detské fúriky na záhradu, Detské záhradné kanvičky, Detské lopaty na záhradu, Detské motorové píly, Detské kosačky, Detské záhradné hrable
    8317: { base: [10, 48], filters: [["f:39510:40572257", 4, 20], ["f:39507:40572235", 14, 28], ["f:39507:40572244", 6, 11], ["f:39507:40572240", 3, 20], ["f:39507:40572237", 15, 32], ["f:39507:40572234", 15, 31], ["f:39507:40572241", 3, 6]] },
    // Kinetické piesky: Kinetické piesky s formičkami
    8366: { base: [4, 14], filters: [["f:39823:1", 8, 27]] },
    // Detské notebooky: Lexibook
    8440: { base: [23, 69], filters: [["f:40612:43772329", 23, 41]] },
    // Interaktívne stolíky a kocky: Kocky, Stolíky, Interaktívne stolíky a kocky Little Dutch
    8447: { base: [22, 49], filters: [["f:40634:43772931", 16, 76], ["f:40634:43772930", 49, 71], ["f:40640:43772952", 26, 56]] },
    // ALBI Kúzelné čítanie: Knihy, Hry, Doplnky k ceruzke, Kouzelné čtení CZ, Albi Tolki ENG
    8510: { base: [14, 55], filters: [["f:41392:46605092", 9, 15], ["f:41392:46605091", 8, 13], ["f:41392:46605095", 5, 6], ["f:41393:46604873", 8, 48], ["f:41393:46604992", 15, 53]] },
    // Oblečenie pre bábiky: BABY born, Baby Annabell, Oblečenie pre bábiky Asi, Oblečenie pre bábiky Minikane, Oblečenie pre bábiky Simba
    8546: { base: [7, 19], filters: [["f:41708:47046827", 7, 15], ["f:41708:47046556", 9, 13], ["f:41707:47056079", 15, 21], ["f:41707:47207166", 20, 38], ["f:41707:48082897", 6, 8]] },
    // Activity boardy: Domčeky, Dosky
    8557: { base: [30, 123], filters: [["f:41825:47105934", 47, 125], ["f:41825:47105923", 19, 66]] },
    // Detské kolky: Švédské (Kubb), Ruské, Detské kolky Dohány
    8630: { base: [6, 34], filters: [["f:49336:1", 34, 59], ["f:49274:1", 199, 829], ["f:49271:50824089", 7, 13]] }
};
