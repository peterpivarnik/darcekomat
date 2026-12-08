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

function loadWishlist(occasion) {
    const ids = storage.get("wishlist_" + occasion, []);
    return Array.isArray(ids) ? ids.filter(id => GIFTS_BY_ID.has(id)) : [];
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
const giftTitle = $("gift-title");
const giftDesc = $("gift-desc");
const giftMeta = $("gift-meta");
const giftCat = $("gift-category");
const giftPrice = $("gift-price");
const giftLink = $("gift-link");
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
function showIdle() {
    const cfg = OCCASIONS[state.occasion];
    giftEmoji.textContent = cfg.idleEmoji;
    giftTitle.textContent = cfg.idleTitle;
    giftDesc.textContent = cfg.idleDesc;
    giftMeta.hidden = true;
    giftLink.hidden = true;
    hideProducts();
}

function showGift(gift) {
    giftEmoji.textContent = gift.icon;
    giftTitle.textContent = gift.name;
    giftDesc.textContent = gift.desc;
    giftCat.textContent = gift.cat;
    giftPrice.textContent = formatPrice(gift.price);
    giftMeta.hidden = false;

    const url = giftUrl(gift);
    giftLink.hidden = !url;
    if (url) giftLink.href = url;

    showProducts(gift);
}

// ===================== PRODUKTY Z HEUREKY =====================
// Využíva skript Heureka Affiliate (trixam.min.js). Ten pri načítaní nájde na stránke blok
// .heureka-affiliate-category, stiahne produkty z kategórie a doplní ich do šablóny
// (atribúty data-trixam-databind). Pri ďalších tipoch ho spustíme znova cez jeho vlastnú funkciu start().
const HEUREKA_SCRIPT = "https://serve.affiliate.heurekashopping.sk/js/trixam.min.js";
const productsSection = $("heureka-products");
const productsSlot = $("heureka-products-slot");
let heurekaScriptRequested = false;
let productsObserver = null;
let productsTimeout = null;

function productCardTemplate(i) {
    const p = `ProductAdverts[${i}]`;
    return `
        <a href="#" rel="sponsored noopener" data-trixam-databind="ifdef: ${p}, target: LinkTarget, href: ${p}.ClickUrl"
           class="group flex sm:flex-col items-center gap-3 bg-white border border-slate-200 hover:border-slate-400 rounded-xl p-3 text-left sm:text-center transition">
            <img src="" alt="" width="96" height="96" loading="lazy" data-trixam-databind="src: ${p}.Product.PreviewImage"
                 class="w-20 h-20 sm:w-24 sm:h-24 object-contain shrink-0" />
            <span class="flex-1 min-w-0">
                <span class="block text-sm font-semibold text-slate-800 leading-snug line-clamp-2 group-hover:underline" data-trixam-databind="text: ${p}.Product.Title"></span>
                <span class="block text-sm text-slate-600 mt-1">od <strong data-trixam-databind="text: ${p}.Product.PriceMinString"></strong> <span data-trixam-databind="text: Currency"></span></span>
            </span>
        </a>`;
}

function hideProducts() {
    clearTimeout(productsTimeout);
    if (productsObserver) productsObserver.disconnect();
    productsSection.hidden = true;
    productsSlot.replaceChildren();
}

function showProducts(gift) {
    hideProducts();
    if (!gift.heurekaCategory || !SHOP.heurekaCategoryPositionId) return;

    const wrapper = document.createElement("div");
    wrapper.className = "heureka-affiliate-category";
    wrapper.setAttribute("data-trixam-positionid", SHOP.heurekaCategoryPositionId);
    wrapper.setAttribute("data-trixam-categoryid", gift.heurekaCategory);
    wrapper.setAttribute("data-trixam-codetype", "plainhtml");
    wrapper.setAttribute("data-trixam-linktarget", "blank");
    wrapper.innerHTML = `<div class="grid grid-cols-1 sm:grid-cols-3 gap-3">${[0, 1, 2].map(productCardTemplate).join("")}</div>`;
    productsSlot.append(wrapper);

    // Sekciu ukážeme, až keď skript doplní prvý odkaz na produkt; ak do 6 s nič nepríde, zostane skrytá
    productsObserver = new MutationObserver(() => {
        if ([...wrapper.querySelectorAll("a")].some(a => a.getAttribute("href") !== "#")) {
            productsSection.hidden = false;
            productsObserver.disconnect();
            clearTimeout(productsTimeout);
        }
    });
    productsObserver.observe(wrapper, { subtree: true, attributes: true, attributeFilter: ["href"], childList: true });
    productsTimeout = setTimeout(() => productsObserver.disconnect(), 6000);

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
    hideProducts();

    const finish = () => {
        // Vyber finálny darček (iný než predošlý, ak sa dá)
        const finalPool = pool.length > 1 && state.currentGift
            ? pool.filter(g => g.id !== state.currentGift.id)
            : pool;
        state.currentGift = pickWeighted(finalPool);
        showGift(state.currentGift);
        srStatus.textContent = `Padol darček: ${state.currentGift.name}, ${formatPrice(state.currentGift.price)}.`;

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

    if (reducedMotion.matches) {
        finish();
        return;
    }

    let ticks = 0;
    const maxTicks = 16;
    const interval = setInterval(() => {
        const preview = pool[Math.floor(Math.random() * pool.length)];
        giftEmoji.textContent = preview.icon;
        giftTitle.textContent = preview.name;
        giftDesc.textContent = OCCASIONS[state.occasion].thinking;
        if (++ticks >= maxTicks) {
            clearInterval(interval);
            finish();
        }
    }, 75);
});

// ===================== ULOŽENÉ TIPY =====================
function saveWishlist() {
    storage.set("wishlist_" + state.occasion, state.wishlist);
}

function updateSaveButtonState() {
    if (!state.currentGift || state.isSpinning) {
        saveBtn.disabled = true;
        return;
    }
    const alreadySaved = state.wishlist.includes(state.currentGift.id);
    saveBtn.disabled = alreadySaved;
    saveBtn.innerHTML = alreadySaved
        ? '<span aria-hidden="true">✅</span> Uložené'
        : '<span aria-hidden="true">❤️</span> Uložiť tip';
}

saveBtn.addEventListener("click", () => {
    const gift = state.currentGift;
    if (!gift || state.wishlist.includes(gift.id)) return;
    state.wishlist.push(gift.id);
    saveWishlist();
    renderWishlist();
    updateSaveButtonState();
});

function renderWishlist() {
    const items = state.wishlist.map(id => GIFTS_BY_ID.get(id));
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

    wishlistEl.replaceChildren(...items.map(gift => {
        const li = document.createElement("li");
        li.className = "flex items-center justify-between bg-(--item-bg) border border-(--item-border) rounded-xl px-3 py-2.5 text-sm";

        const left = document.createElement("div");
        left.className = "flex items-center gap-2.5 pr-2";
        const icon = document.createElement("span");
        icon.className = "text-xl";
        icon.setAttribute("aria-hidden", "true");
        icon.textContent = gift.icon;
        const text = document.createElement("div");
        const name = document.createElement("div");
        name.className = "font-semibold text-slate-800 leading-tight";
        name.textContent = gift.name;
        const price = document.createElement("div");
        price.className = "text-xs text-slate-500";
        price.textContent = formatPrice(gift.price);
        const url = giftUrl(gift);
        if (url) {
            const link = document.createElement("a");
            link.href = url;
            link.target = "_blank";
            link.rel = "sponsored noopener";
            link.className = "ml-1.5 font-semibold text-blue-600 hover:underline";
            link.textContent = "porovnať ceny";
            link.setAttribute("aria-label", `Porovnať ceny: ${gift.name} (otvorí sa v novom okne)`);
            price.append(" ·", link);
        }
        text.append(name, price);
        left.append(icon, text);

        const remove = document.createElement("button");
        remove.type = "button";
        remove.dataset.removeId = gift.id;
        remove.title = "Odstrániť";
        remove.setAttribute("aria-label", `Odstrániť ${gift.name}`);
        remove.className = "text-slate-400 hover:text-red-600 font-bold px-1.5 py-0.5 rounded transition cursor-pointer";
        remove.textContent = "✕";

        li.append(left, remove);
        return li;
    }));
}

wishlistEl.addEventListener("click", e => {
    const btn = e.target.closest("button[data-remove-id]");
    if (!btn) return;
    state.wishlist = state.wishlist.filter(id => id !== btn.dataset.removeId);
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
function buildListText() {
    const lines = state.wishlist.map((id, i) => {
        const g = GIFTS_BY_ID.get(id);
        const url = giftUrl(g);
        return `${i + 1}. ${g.icon} ${g.name} (${formatPrice(g.price)})` + (url ? `\n   ${url}` : "");
    });
    return OCCASIONS[state.occasion].copyHeader + "\n\n" + lines.join("\n");
}

async function copyToClipboard(text) {
    // 1) moderné API (vyžaduje https alebo localhost)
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
    const ok = await copyToClipboard(text);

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
