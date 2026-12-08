// Logika automatu. Dáta (OCCASIONS, GIFTS, BUDGETS) prichádzajú z gifts.js.

const GIFTS_BY_ID = new Map(GIFTS.map(g => [g.id, g]));

// ===================== ÚLOŽISKO =====================
const STORAGE_PREFIX = "darcekomat_";
const storage = {
    get(key, fallback) {
        try {
            const raw = localStorage.getItem(STORAGE_PREFIX + key);
            return raw === null ? fallback : JSON.parse(raw);
        } catch { return fallback; }
    },
    set(key, value) {
        try { localStorage.setItem(STORAGE_PREFIX + key, JSON.stringify(value)); } catch { /* napr. súkromné okno */ }
    }
};

// Jednorazová migrácia zo starej verzie (ukladala celé objekty pod "jezisko_wishlist")
(function migrateOldWishlist() {
    try {
        const old = localStorage.getItem("jezisko_wishlist");
        if (old === null) return;
        const byName = new Map(GIFTS.map(g => [g.name, g.id]));
        const ids = JSON.parse(old).map(item => byName.get(item && item.name)).filter(Boolean);
        const current = storage.get("wishlist_vianoce", []);
        storage.set("wishlist_vianoce", [...new Set([...current, ...ids])]);
        localStorage.removeItem("jezisko_wishlist");
    } catch { /* poškodené dáta ignorujeme */ }
})();

// Uložené položky (produkty alebo tipy). Staršie verzie ukladali len id tipov – tie prevedieme na tipy.
function loadWishlist(occasion) {
    const saved = storage.get("wishlist_" + occasion, []);
    if (!Array.isArray(saved)) return [];
    return saved
        .map(entry => (typeof entry === "string" ? (GIFTS_BY_ID.has(entry) ? tipItem(GIFTS_BY_ID.get(entry)) : null) : entry))
        .filter(item => item && item.key && item.name);
}

// ===================== STAV =====================
const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

function initialOccasion() {
    const fromUrl = new URLSearchParams(location.search).get("p");
    if (fromUrl in OCCASIONS) return fromUrl;
    const saved = storage.get("occasion", null);
    if (saved in OCCASIONS) return saved;
    const month = new Date().getMonth(); // 0 = január
    return month >= 10 ? "vianoce" : "narodeniny"; // november a december → Vianoce
}

const state = {
    occasion: initialOccasion(),
    age: "6-8",
    gender: "all",
    budget: "any",
    currentGift: null,
    lastTipId: null,
    seenTips: new Set(),     // tipy, ktoré už v tomto sedení padli
    seenProducts: new Set(), // produkty, ktoré už v tomto sedení padli
    wishlist: [],
    isSpinning: false
};

// ===================== ELEMENTY =====================
const $ = id => document.getElementById(id);
const spinBtn = $("spin-btn");
const spinLabel = $("spin-label");
const saveBtn = $("save-btn");
const resultArea = $("result-area");
const giftEmoji = $("gift-emoji");
const giftImage = $("gift-image");
const giftTitle = $("gift-title");
const giftDesc = $("gift-desc");
const giftMeta = $("gift-meta");
const giftCat = $("gift-category");
const giftPrice = $("gift-price");
const giftLink = $("gift-link");
const giftLinkLabel = $("gift-link-label");
const srStatus = $("sr-status");
const poolInfo = $("pool-info");
const moreLink = $("more-link");
const wishlistEl = $("wishlist-items");
const wishlistCount = $("wishlist-count");
const copyBtn = $("copy-btn");
const clearBtn = $("clear-btn");
const copyDialog = $("copy-dialog");
const copyTextEl = $("copy-text");

// ===================== POMOCNÉ =====================
const formatPrice = ([min, max]) => `cca ${min} – ${max} €`;

function plural(n, one, few, many) {
    if (n === 1) return one;
    if (n >= 2 && n <= 4) return few;
    return many;
}

const randomBetween = (min, max) => Math.random() * (max - min) + min;

// Pridá partnerský parameter Heureka Affiliate („Priamy odkaz“) k adrese na heureka.sk.
// Parameter ide do časti za #, presne podľa príkladov v administrácii Heureky.
function withHeurekaAffiliate(url) {
    if (!SHOP.heurekaAffiliateId) return url;
    let host;
    try { host = new URL(url).hostname; } catch { return url; }
    if (host !== "heureka.sk" && !host.endsWith(".heureka.sk")) return url;

    const params = `haff=${encodeURIComponent(SHOP.heurekaAffiliateId)}&utm_medium=affiliate`;
    const hashIndex = url.indexOf("#");
    if (hashIndex === -1) return `${url}#?${params}`;
    const hash = url.slice(hashIndex);
    return url + (hash.includes("?") ? "&" : "?") + params;
}

// Adresa sekcie Darčeky na Heureke podľa aktuálneho výberu v automate
function heurekaGiftsUrl() {
    const m = HEUREKA_DARCEKY;
    const parts = [
        m.gender[state.gender],
        m.occasion[state.occasion],
        (m.age[state.age] || []).join(";"),
        m.budget[state.budget]
    ].filter(Boolean);
    return withHeurekaAffiliate(m.base + parts.map(p => p + "/").join(""));
}

// Adresa „Porovnať ceny“ pre darček (alebo null, ak darček nemá kam odkázať – napr. zážitky)
function giftUrl(gift) {
    const target = gift.link || (gift.search ? SHOP.searchUrl(gift.search) : null);
    return target ? withHeurekaAffiliate(target) : null;
}

// Upozornenie o partnerských odkazoch sa zobrazí, len keď sú odkazy naozaj partnerské
document.querySelectorAll("[data-affiliate-only]").forEach(el => {
    el.classList.toggle("hidden", !SHOP.heurekaAffiliateId);
});

// ===================== ČASTICE V POZADÍ =====================
function renderParticles() {
    const container = $("particles");
    container.replaceChildren();
    if (reducedMotion.matches) return;

    const cfg = OCCASIONS[state.occasion].particles;
    for (let i = 0; i < cfg.count; i++) {
        const p = document.createElement("div");
        p.className = "particle " + cfg.mode;
        p.textContent = cfg.symbols[Math.floor(Math.random() * cfg.symbols.length)];
        p.style.left = randomBetween(0, 100) + "vw";
        p.style.fontSize = randomBetween(cfg.size[0], cfg.size[1]) + "px";
        const duration = randomBetween(cfg.duration[0], cfg.duration[1]);
        p.style.animationDuration = duration + "s";
        // záporné oneskorenie → častice sú rozmiestnené hneď od začiatku
        p.style.animationDelay = -randomBetween(0, duration) + "s";
        container.appendChild(p);
    }
}
reducedMotion.addEventListener("change", renderParticles);

// ===================== PRÍLEŽITOSŤ =====================
function setOccasion(occasion, { updateUrl = true } = {}) {
    state.occasion = occasion;
    const cfg = OCCASIONS[occasion];

    document.documentElement.dataset.occasion = occasion;
    document.title = cfg.title;
    document.querySelectorAll("[data-text]").forEach(el => {
        el.textContent = cfg[el.dataset.text];
    });
    document.querySelectorAll(".occasion-btn").forEach(btn => {
        btn.setAttribute("aria-pressed", String(btn.dataset.occasion === occasion));
    });

    storage.set("occasion", occasion);
    if (updateUrl) {
        const url = new URL(location.href);
        url.searchParams.set("p", occasion);
        history.replaceState(null, "", url);
    }

    state.currentGift = null;
    state.lastTipId = null;
    state.wishlist = loadWishlist(occasion);
    showIdle();
    renderParticles();
    renderWishlist();
    updatePoolInfo();
    updateSaveButtonState();
}

document.querySelectorAll(".occasion-btn").forEach(btn => {
    btn.addEventListener("click", () => {
        if (state.isSpinning || btn.dataset.occasion === state.occasion) return;
        setOccasion(btn.dataset.occasion);
    });
});

// ===================== FILTRE (vek, pohlavie, rozpočet) =====================
document.querySelectorAll("[data-filter]").forEach(group => {
    const key = group.dataset.filter;
    group.addEventListener("click", e => {
        const btn = e.target.closest("button[data-value]");
        if (!btn) return;
        state[key] = btn.dataset.value;
        group.querySelectorAll("button[data-value]").forEach(b => {
            b.setAttribute("aria-pressed", String(b === btn));
        });
        updatePoolInfo();
    });
});

function getPool() {
    const [bMin, bMax] = BUDGETS[state.budget];
    return GIFTS.filter(g =>
        g.age.includes(state.age) &&
        (!g.only || g.only === state.occasion) &&
        g.price[0] < bMax && g.price[1] > bMin
    );
}

// Pohlavie nič nevylučuje – len zvýhodní darčeky, ktoré mu viac sedia
function weightOf(gift) {
    if (state.gender === "all" || !gift.lean) return 2;
    return gift.lean === state.gender ? 3 : 1;
}

function pickWeighted(pool) {
    const total = pool.reduce((sum, g) => sum + weightOf(g), 0);
    let r = Math.random() * total;
    for (const g of pool) {
        r -= weightOf(g);
        if (r < 0) return g;
    }
    return pool[pool.length - 1];
}

function updatePoolInfo() {
    const n = getPool().length;
    if (n === 0) {
        poolInfo.textContent = "😕 Pre túto kombináciu nemáme v automate žiadny darček. Skúste iný rozpočet alebo vek.";
        poolInfo.className = "text-sm font-semibold text-red-600";
    } else {
        poolInfo.textContent = `🎁 V automate ${plural(n, "je", "sú", "je")} ${n} ${plural(n, "darček", "darčeky", "darčekov")}.`;
        poolInfo.className = "text-sm text-slate-500";
    }
    moreLink.href = heurekaGiftsUrl();
    if (!state.isSpinning) spinBtn.disabled = n === 0;
}

// ===================== DISPLEJ =====================
// Na displeji (aj v uložených tipoch) je vždy „položka“: buď konkrétny produkt z Heureky,
// alebo – keď sa produkty nenačítajú – všeobecný tip z nášho zoznamu.
function tipItem(gift) {
    return {
        key: gift.id,
        tipId: gift.id,
        icon: gift.icon,
        name: gift.name,
        desc: gift.desc,
        cat: gift.cat,
        price: formatPrice(gift.price),
        url: giftUrl(gift)
    };
}

function productItem(gift, product) {
    return {
        key: "p:" + product.title,
        tipId: gift.id,
        icon: gift.icon,
        image: product.image,
        name: product.title,
        desc: gift.desc,
        cat: gift.cat,
        price: `od ${product.priceText} €`,
        url: product.url,
        // Do uloženého a skopírovaného zoznamu ide bežná adresa produktu na Heureke s partnerským parametrom
        // (sledovací odkaz reklamného servera je dlhý a nevieme, ako dlho platí)
        shareUrl: /^https:\/\/[a-z0-9.-]*heureka\.sk\//.test(product.pageUrl) ? withHeurekaAffiliate(product.pageUrl) : product.url,
        isProduct: true
    };
}

function showIdle() {
    const cfg = OCCASIONS[state.occasion];
    giftImage.hidden = true;
    giftEmoji.hidden = false;
    giftEmoji.textContent = cfg.idleEmoji;
    giftTitle.textContent = cfg.idleTitle;
    giftDesc.textContent = cfg.idleDesc;
    giftMeta.hidden = true;
    giftLink.hidden = true;
    hideProducts();
}

function showItem(item) {
    if (item.image) {
        giftImage.src = item.image;
        giftImage.alt = item.name;
        giftImage.hidden = false;
        giftEmoji.hidden = true;
    } else {
        giftImage.hidden = true;
        giftEmoji.hidden = false;
        giftEmoji.textContent = item.icon;
    }
    giftTitle.textContent = item.name;
    giftDesc.textContent = item.desc;
    giftCat.textContent = item.cat;
    giftPrice.textContent = item.price;
    giftMeta.hidden = false;

    giftLink.hidden = !item.url;
    if (item.url) {
        giftLink.href = item.url;
        giftLinkLabel.textContent = item.isProduct ? "🛒 Pozrieť na Heureke" : "🔍 Porovnať ceny";
    }
}

// ===================== PRODUKTY Z HEUREKY =====================
// Využíva skript Heureka Affiliate (trixam.min.js). Ten nájde na stránke blok .heureka-affiliate-category,
// stiahne najobľúbenejšie produkty z kategórie a doplní ich do šablóny (atribúty data-trixam-databind).
// Šablónu máme v skrytej sekcii – údaje z nej len prečítame a produkty zobrazíme sami.
const HEUREKA_SCRIPT = "https://serve.affiliate.heurekashopping.sk/js/trixam.min.js";
const PRODUCTS_PER_CATEGORY = 10;
const PRODUCTS_TIMEOUT_MS = 5000;
const productsSection = $("heureka-products");
const productsList = $("heureka-products-list");
const productsLoader = $("heureka-products-loader");
let heurekaScriptRequested = false;
let productsObserver = null;
let productsTimeout = null;

function productTemplate(i) {
    const p = `ProductAdverts[${i}]`;
    return `<a href="#" data-trixam-databind="ifdef: ${p}, href: ${p}.ClickUrl">` +
        `<span data-part="image" data-trixam-databind="text: ${p}.Product.PreviewImage"></span>` +
        `<span data-part="title" data-trixam-databind="text: ${p}.Product.Name"></span>` +
        `<span data-part="page" data-trixam-databind="text: ${p}.Product.Url"></span>` +
        `<span data-part="price" data-trixam-databind="text: ${p}.Product.PriceMinString"></span></a>`;
}

function hideProducts() {
    clearTimeout(productsTimeout);
    if (productsObserver) productsObserver.disconnect();
    productsSection.hidden = true;
    productsList.replaceChildren();
    productsLoader.replaceChildren();
}

const parsePrice = text => parseFloat(text.replace(/[\s ]/g, "").replace(",", "."));

function readProducts(wrapper) {
    return [...wrapper.querySelectorAll("a")]
        .map(a => ({
            url: a.getAttribute("href"),
            image: a.querySelector('[data-part="image"]').textContent.trim(),
            title: a.querySelector('[data-part="title"]').textContent.trim(),
            priceText: a.querySelector('[data-part="price"]').textContent.trim(),
            pageUrl: a.querySelector('[data-part="page"]').textContent.trim()
        }))
        .filter(p => p.url && p.url !== "#" && p.title)
        .map(p => ({ ...p, price: parsePrice(p.priceText) }));
}

// Stiahne produkty z kategórie tipu. Vráti pole produktov (prázdne, ak sa nič nenačíta do 5 s).
// Z ktorých „sád“ produktov kategórie budeme vyberať: kategória bez filtra a jej filtre (téma, typ, značka…)
// z heureka-filters.js. Každá sada je iných 10 produktov. Prednosť majú sady, ktoré cenou sedia do rozpočtu.
const VARIANTS_PER_SPIN = 3;

function pickVariants(gift) {
    const data = (typeof HEUREKA_FILTERS !== "undefined" && HEUREKA_FILTERS[gift.heurekaCategory]) || null;
    const all = [{ filter: null, price: data ? data.base : gift.price }];
    if (data) data.filters.forEach(([filter, min, max]) => all.push({ filter, price: [min, max] }));

    const [bMin, bMax] = BUDGETS[state.budget];
    const fits = v => v.price && v.price[0] <= bMax && v.price[1] >= bMin;
    const shuffle = list => list.map(v => [Math.random(), v]).sort((a, b) => a[0] - b[0]).map(x => x[1]);
    return [...shuffle(all.filter(fits)), ...shuffle(all.filter(v => !fits(v)))].slice(0, VARIANTS_PER_SPIN);
}

function categoryWrapper(gift, filter) {
    const wrapper = document.createElement("div");
    wrapper.className = "heureka-affiliate-category";
    wrapper.setAttribute("data-trixam-positionid", SHOP.heurekaCategoryPositionId);
    wrapper.setAttribute("data-trixam-categoryid", gift.heurekaCategory);
    if (filter) wrapper.setAttribute("data-trixam-categoryfilters", filter);
    wrapper.setAttribute("data-trixam-codetype", "plainhtml");
    wrapper.setAttribute("data-trixam-linktarget", "blank");
    wrapper.innerHTML = Array.from({ length: PRODUCTS_PER_CATEGORY }, (_, i) => productTemplate(i)).join("");
    return wrapper;
}

// Stiahne produkty z kategórie tipu (niekoľko sád naraz). Vráti pole produktov bez duplicít
// (prázdne, ak sa nič nenačíta do 5 s).
function loadProducts(gift) {
    hideProducts();
    if (!gift.heurekaCategory || !SHOP.heurekaCategoryPositionId) return Promise.resolve([]);

    const wrappers = pickVariants(gift).map(v => categoryWrapper(gift, v.filter));
    productsLoader.append(...wrappers);
    const isFilled = w => [...w.querySelectorAll("a")].some(a => a.getAttribute("href") !== "#");

    const result = new Promise(resolve => {
        let settled = false;
        let graceTimer = null;
        const done = () => {
            if (settled) return;
            settled = true;
            clearTimeout(productsTimeout);
            clearTimeout(graceTimer);
            productsObserver.disconnect();
            const unique = new Map();
            wrappers.flatMap(readProducts).forEach(p => { if (!unique.has(p.title)) unique.set(p.title, p); });
            resolve([...unique.values()]);
        };
        // Skript dopĺňa každú sadu naraz. Keď sú doplnené všetky, prečítame ich; keď len niektoré,
        // na ostatné počkáme najviac 1 s.
        productsObserver = new MutationObserver(() => {
            const filled = wrappers.filter(isFilled).length;
            if (filled === wrappers.length) setTimeout(done, 100);
            else if (filled > 0 && !graceTimer) graceTimer = setTimeout(done, 1000);
        });
        productsObserver.observe(productsLoader, { subtree: true, attributes: true, childList: true, characterData: true });
        productsTimeout = setTimeout(done, PRODUCTS_TIMEOUT_MS);
    });

    const trixam = window.Trixam && window.Trixam.AdvertServer && window.Trixam.AdvertServer.CategoryAdvert;
    if (trixam) {
        trixam._ps = [];
        trixam.start();
    } else if (!heurekaScriptRequested) {
        heurekaScriptRequested = true;
        const script = document.createElement("script");
        script.src = HEUREKA_SCRIPT;
        script.async = true;
        document.head.append(script);
    }
    return result;
}

// Náhodný produkt v rozpočte; ak v rozpočte nie je žiadny, ten s cenou najbližšie k rozpočtu
// Náhodný produkt v rozpočte (ak v rozpočte nie je žiadny, ten s cenou najbližšie k rozpočtu).
// Prednostne taký, ktorý ešte nepadol.
function pickProduct(products) {
    const [min, max] = BUDGETS[state.budget];
    const distance = p => (Number.isFinite(p.price) ? Math.max(min - p.price, p.price - max, 0) : Infinity);
    const inBudget = products.filter(p => distance(p) === 0);
    const candidates = inBudget.length
        ? inBudget
        : [products.reduce((best, p) => (distance(p) < distance(best) ? p : best), products[0])];
    const fresh = candidates.filter(p => !state.seenProducts.has(p.title));
    const from = fresh.length ? fresh : candidates;
    const product = from[Math.floor(Math.random() * from.length)];
    state.seenProducts.add(product.title);
    return product;
}

// Tip, ktorý v tomto sedení ešte nepadol. Keď sa vystriedajú všetky, začne sa odznova
// (okrem práve zobrazeného, aby nepadol dvakrát za sebou).
function pickTip(pool) {
    let fresh = pool.filter(g => !state.seenTips.has(g.id));
    if (fresh.length === 0) {
        pool.forEach(g => state.seenTips.delete(g.id));
        fresh = pool.length > 1 ? pool.filter(g => g.id !== state.lastTipId) : pool;
    }
    const gift = pickWeighted(fresh);
    state.seenTips.add(gift.id);
    state.lastTipId = gift.id;
    return gift;
}

function productCard(product) {
    const a = document.createElement("a");
    a.href = product.url;
    a.target = "_blank";
    a.rel = "sponsored noopener";
    a.className = "group flex sm:flex-col items-center gap-3 bg-white border border-slate-200 hover:border-slate-400 rounded-xl p-3 text-left sm:text-center transition";
    const img = document.createElement("img");
    img.src = product.image;
    img.alt = "";
    img.width = 96;
    img.height = 96;
    img.loading = "lazy";
    img.className = "w-20 h-20 sm:w-24 sm:h-24 object-contain shrink-0";
    const text = document.createElement("span");
    text.className = "flex-1 min-w-0";
    const title = document.createElement("span");
    title.className = "block text-sm font-semibold text-slate-800 leading-snug line-clamp-2 group-hover:underline";
    title.textContent = product.title;
    const price = document.createElement("span");
    price.className = "block text-sm text-slate-600 mt-1";
    const strong = document.createElement("strong");
    strong.textContent = product.priceText;
    price.append("od ", strong, " €");
    text.append(title, price);
    a.append(img, text);
    return a;
}

// Pod vylosovaným produktom ukážeme ďalšie z tej istej kategórie (prednostne v rozpočte)
function showOtherProducts(products, chosen) {
    const [min, max] = BUDGETS[state.budget];
    const others = products.filter(p => p !== chosen);
    others.sort((a, b) => Number(!(a.price >= min && a.price <= max)) - Number(!(b.price >= min && b.price <= max)));
    const shown = others.slice(0, 3);
    if (!shown.length) return;
    productsList.replaceChildren(...shown.map(productCard));
    productsSection.hidden = false;
}

// ===================== LOSOVANIE =====================
spinBtn.addEventListener("click", () => {
    if (state.isSpinning) return;
    const pool = getPool();
    if (pool.length === 0) return;

    state.isSpinning = true;
    spinBtn.disabled = true;
    spinLabel.textContent = "Točím...";
    saveBtn.disabled = true;
    giftMeta.hidden = true;
    giftLink.hidden = true;
    giftImage.hidden = true;
    giftEmoji.hidden = false;

    // Tip (kategóriu) vyberieme hneď, aby sa produkty načítavali počas točenia
    const gift = pickTip(pool);
    let products = null;

    let animationDone = reducedMotion.matches;
    let finished = false;
    const finish = () => {
        if (finished || !animationDone || products === null) return;
        finished = true;
        clearInterval(interval);

        const product = products.length ? pickProduct(products) : null;
        state.currentGift = product ? productItem(gift, product) : tipItem(gift);
        showItem(state.currentGift);
        if (product) showOtherProducts(products, product);
        srStatus.textContent = `Padol darček: ${state.currentGift.name}, ${state.currentGift.price}.`;

        resultArea.classList.remove("slot-bounce");
        void resultArea.offsetWidth;
        resultArea.classList.add("slot-bounce");

        if (typeof confetti === "function") {
            confetti({
                particleCount: 55,
                spread: 65,
                origin: { y: 0.6 },
                colors: OCCASIONS[state.occasion].confettiColors,
                disableForReducedMotion: true
            });
        }

        state.isSpinning = false;
        spinLabel.textContent = "Zatočiť automatom!";
        updatePoolInfo();
        updateSaveButtonState();
    };

    // Automat sa točí aspoň 16 „pretočení“ a potom, kým neprídu produkty (najviac 5 s)
    let ticks = 0;
    const interval = reducedMotion.matches ? null : setInterval(() => {
        const preview = pool[Math.floor(Math.random() * pool.length)];
        giftEmoji.textContent = preview.icon;
        giftTitle.textContent = preview.name;
        giftDesc.textContent = OCCASIONS[state.occasion].thinking;
        if (++ticks >= 16) {
            animationDone = true;
            finish();
        }
    }, 75);
    loadProducts(gift).then(list => {
        products = list;
        finish();
    });
});

// ===================== ULOŽENÉ TIPY =====================
function saveWishlist() {
    storage.set("wishlist_" + state.occasion, state.wishlist);
}

const isSaved = item => state.wishlist.some(w => w.key === item.key);

function updateSaveButtonState() {
    if (!state.currentGift || state.isSpinning) {
        saveBtn.disabled = true;
        return;
    }
    const alreadySaved = isSaved(state.currentGift);
    saveBtn.disabled = alreadySaved;
    saveBtn.innerHTML = alreadySaved
        ? '<span aria-hidden="true">✅</span> Uložené'
        : '<span aria-hidden="true">❤️</span> Uložiť tip';
}

saveBtn.addEventListener("click", () => {
    const item = state.currentGift;
    if (!item || isSaved(item)) return;
    state.wishlist.push(item);
    saveWishlist();
    renderWishlist();
    updateSaveButtonState();
});

function renderWishlist() {
    const items = state.wishlist;
    wishlistCount.textContent = `${items.length} ks`;
    copyBtn.disabled = items.length === 0;
    clearBtn.classList.toggle("hidden", items.length === 0);

    if (items.length === 0) {
        const li = document.createElement("li");
        li.className = "text-slate-400 text-sm text-center py-10 italic";
        li.textContent = OCCASIONS[state.occasion].emptyList;
        wishlistEl.replaceChildren(li);
        return;
    }

    wishlistEl.replaceChildren(...items.map(item => {
        const li = document.createElement("li");
        li.className = "flex items-center justify-between bg-(--item-bg) border border-(--item-border) rounded-xl px-3 py-2.5 text-sm";

        const left = document.createElement("div");
        left.className = "flex items-center gap-2.5 pr-2 min-w-0";
        let icon;
        if (item.image) {
            icon = document.createElement("img");
            icon.src = item.image;
            icon.alt = "";
            icon.width = 40;
            icon.height = 40;
            icon.loading = "lazy";
            icon.className = "w-10 h-10 object-contain bg-white rounded-lg shrink-0";
        } else {
            icon = document.createElement("span");
            icon.className = "text-xl";
            icon.setAttribute("aria-hidden", "true");
            icon.textContent = item.icon;
        }
        const text = document.createElement("div");
        text.className = "min-w-0";
        const name = document.createElement("div");
        name.className = "font-semibold text-slate-800 leading-tight line-clamp-2";
        name.textContent = item.name;
        const price = document.createElement("div");
        price.className = "text-xs text-slate-500";
        price.textContent = item.price;
        const itemUrl = item.shareUrl || item.url;
        if (itemUrl) {
            const label = item.isProduct ? "pozrieť" : "porovnať ceny";
            const link = document.createElement("a");
            link.href = itemUrl;
            link.target = "_blank";
            link.rel = "sponsored noopener";
            link.className = "ml-1.5 font-semibold text-blue-600 hover:underline";
            link.textContent = label;
            link.setAttribute("aria-label", `${item.isProduct ? "Pozrieť na Heureke" : "Porovnať ceny"}: ${item.name} (otvorí sa v novom okne)`);
            price.append(" ·", link);
        }
        text.append(name, price);
        left.append(icon, text);

        const remove = document.createElement("button");
        remove.type = "button";
        remove.dataset.removeKey = item.key;
        remove.title = "Odstrániť";
        remove.setAttribute("aria-label", `Odstrániť ${item.name}`);
        remove.className = "text-slate-400 hover:text-red-600 font-bold px-1.5 py-0.5 rounded transition cursor-pointer";
        remove.textContent = "✕";

        li.append(left, remove);
        return li;
    }));
}

wishlistEl.addEventListener("click", e => {
    const btn = e.target.closest("button[data-remove-key]");
    if (!btn) return;
    state.wishlist = state.wishlist.filter(item => item.key !== btn.dataset.removeKey);
    saveWishlist();
    renderWishlist();
    updateSaveButtonState();
});

clearBtn.addEventListener("click", () => {
    state.wishlist = [];
    saveWishlist();
    renderWishlist();
    updateSaveButtonState();
});

// ===================== KOPÍROVANIE =====================
const itemLink = item => item.shareUrl || item.url;

function buildListText() {
    const lines = state.wishlist.map((item, i) =>
        `${i + 1}. ${item.icon} ${item.name} (${item.price})` + (itemLink(item) ? `\n   ${itemLink(item)}` : "")
    );
    return OCCASIONS[state.occasion].copyHeader + "\n\n" + lines.join("\n");
}

// Tá istá verzia ako HTML – názov darčeka je klikateľný odkaz (pri vložení do e-mailu, Wordu, Google Docs…)
function buildListHtml() {
    const esc = text => text.replace(/[&<>"]/g, ch => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[ch]);
    const items = state.wishlist.map(item => {
        const url = itemLink(item);
        const name = url ? `<a href="${esc(url)}">${esc(item.name)}</a>` : esc(item.name);
        return `<li>${item.icon} ${name} (${esc(item.price)})</li>`;
    });
    return `<p>${esc(OCCASIONS[state.occasion].copyHeader)}</p><ol>${items.join("")}</ol>`;
}

async function copyToClipboard(text, html) {
    // 1) moderné API (vyžaduje https alebo localhost) – naraz text aj HTML, aplikácia si vyberie, čo vie vložiť
    try {
        if (html && navigator.clipboard && navigator.clipboard.write && window.ClipboardItem && window.isSecureContext) {
            await navigator.clipboard.write([new ClipboardItem({
                "text/plain": new Blob([text], { type: "text/plain" }),
                "text/html": new Blob([html], { type: "text/html" })
            })]);
            return true;
        }
    } catch { /* skúsime len text */ }
    try {
        if (navigator.clipboard && window.isSecureContext) {
            await navigator.clipboard.writeText(text);
            return true;
        }
    } catch { /* skúsime záložnú cestu */ }
    // 2) starší spôsob cez skryté textové pole
    try {
        const ta = document.createElement("textarea");
        ta.value = text;
        ta.setAttribute("readonly", "");
        ta.style.position = "fixed";
        ta.style.opacity = "0";
        document.body.appendChild(ta);
        ta.select();
        const ok = document.execCommand("copy");
        ta.remove();
        return ok;
    } catch {
        return false;
    }
}

let copyResetTimer = null;
copyBtn.addEventListener("click", async () => {
    if (state.wishlist.length === 0) return;
    const text = buildListText();
    const ok = await copyToClipboard(text, buildListHtml());

    if (!ok) {
        // 3) nič nefungovalo – ukážeme text na ručné skopírovanie
        copyTextEl.value = text;
        copyDialog.showModal();
        copyTextEl.focus();
        copyTextEl.select();
        return;
    }

    clearTimeout(copyResetTimer);
    copyBtn.textContent = "✅ Skopírované!";
    copyBtn.classList.replace("bg-blue-600", "bg-emerald-600");
    copyResetTimer = setTimeout(() => {
        copyBtn.textContent = "📋 Skopírovať zoznam";
        copyBtn.classList.replace("bg-emerald-600", "bg-blue-600");
    }, 2500);
});

// ===================== INICIALIZÁCIA =====================
setOccasion(state.occasion, { updateUrl: false });
