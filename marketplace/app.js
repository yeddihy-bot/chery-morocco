import { initializeApp } from "https://www.gstatic.com/firebasejs/11.0.2/firebase-app.js";

import {
  getAuth,
  GoogleAuthProvider,
  signInWithPopup,
  signOut,
  onAuthStateChanged
} from "https://www.gstatic.com/firebasejs/11.0.2/firebase-auth.js";

import {
  getFirestore,
  collection,
  query,
  where,
  limit,
  startAfter,
  getDocs,
  doc,
  getDoc,
  setDoc,
  updateDoc
} from "https://www.gstatic.com/firebasejs/11.0.2/firebase-firestore.js";

// =====================================================
// 1. FIREBASE STAGING CONFIGURATION
// =====================================================

const firebaseConfig = {
  apiKey: "AIzaSyCLSh9e7vShusgOlhCxmyq7KJ9RawpT4OU",
  authDomain: "chery-morocco-staging.firebaseapp.com",
  projectId: "chery-morocco-staging",
  storageBucket: "chery-morocco-staging.firebasestorage.app",
  messagingSenderId: "222116169691",
  appId: "1:222116169691:web:13a56114d7ed8cf5e949fe"
};

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);

// Plafonds alignes sur la limite Firestore des 20 appels get() dans allow list :
// - offers : 8 offres max * 2 get() (activeUser + activeStore) + 2 (isAdmin) = 18 <= 20
// - stores : 16 boutiques max * 1 get() (activeUser) + 2 (isAdmin) = 18 <= 20
const OFFERS_PAGE_LIMIT = 8;
const STORES_PAGE_LIMIT = 16;

// =====================================================
// 2. TRANSLATIONS (AR / FR / EN)
// =====================================================

const translations = {
  ar: {
    home: "الرئيسية",
    products: "المنتجات",
    stores: "المتاجر",
    login: "تسجيل الدخول",
    logout: "تسجيل الخروج",
    heroTitle: "كل ما تحتاجه لسيارتك شيري في مكان واحد",
    heroText: "اكتشف قطع الغيار والإكسسوارات والمتاجر في جميع أنحاء المغرب.",
    browse: "اكتشف المنتجات",
    openStore: "افتح متجرك",
    search: "ابحث عن قطعة أو مرجع...",
    allModels: "جميع الموديلات",
    allCities: "جميع المدن",
    searchBtn: "بحث",
    latestProducts: "أحدث المنتجات",
    ourStores: "متاجر الموردين",
    loading: "جاري تحميل المنتجات...",
    storesLoading: "جاري تحميل المتاجر...",
    loadMore: "عرض المزيد",
    sellerTitle: "هل أنت مورد لقطع غيار شيري؟",
    sellerText: "أنشئ متجرك واعرض منتجاتك مباشرة للزبائن.",
    startNow: "ابدأ الآن",
    footerText: "التواصل والبيع مباشرة بين الزبون والمورد.",
    noProducts: "لا توجد منتجات متاحة حالياً.",
    noStores: "لا توجد متاجر متاحة حالياً.",
    loginRequired: "يرجى تسجيل الدخول أولاً.",
    loginError: "تعذر تسجيل الدخول. حاول مرة أخرى.",
    loadingError: "تعذر تحميل البيانات. تحقق من الاتصال والصلاحيات.",
    priceOnRequest: "السعر عند التواصل",
    contact: "تواصل مع المورد",
    verified: "موثق",
    unknownStore: "متجر",
    loginSuccess: "تم تسجيل الدخول بنجاح.",
    admin: "الإدارة",
    seller: "مساحة المورد"
  },

  fr: {
    home: "Accueil",
    products: "Produits",
    stores: "Boutiques",
    login: "Connexion",
    logout: "Déconnexion",
    heroTitle: "Tout pour votre Chery au même endroit",
    heroText: "Découvrez les pièces, accessoires et boutiques partout au Maroc.",
    browse: "Découvrir les produits",
    openStore: "Ouvrir votre boutique",
    search: "Rechercher une pièce ou une référence...",
    allModels: "Tous les modèles",
    allCities: "Toutes les villes",
    searchBtn: "Rechercher",
    latestProducts: "Derniers produits",
    ourStores: "Boutiques des fournisseurs",
    loading: "Chargement des produits...",
    storesLoading: "Chargement des boutiques...",
    loadMore: "Afficher plus",
    sellerTitle: "Vous êtes fournisseur de pièces Chery ?",
    sellerText: "Créez votre boutique et présentez vos produits aux clients.",
    startNow: "Commencer",
    footerText: "Contact et vente directement entre client et fournisseur.",
    noProducts: "Aucun produit disponible pour le moment.",
    noStores: "Aucune boutique disponible pour le moment.",
    loginRequired: "Veuillez vous connecter d'abord.",
    loginError: "Connexion impossible. Réessayez.",
    loadingError: "Impossible de charger les données. Vérifiez les accès.",
    priceOnRequest: "Prix sur demande",
    contact: "Contacter le fournisseur",
    verified: "Vérifié",
    unknownStore: "Boutique",
    loginSuccess: "Connexion réussie.",
    admin: "Administration",
    seller: "Espace fournisseur"
  },

  en: {
    home: "Home",
    products: "Products",
    stores: "Stores",
    login: "Sign in",
    logout: "Sign out",
    heroTitle: "Everything your Chery needs in one place",
    heroText: "Discover spare parts, accessories and stores across Morocco.",
    browse: "Explore products",
    openStore: "Open your store",
    search: "Search for a part or reference...",
    allModels: "All models",
    allCities: "All cities",
    searchBtn: "Search",
    latestProducts: "Latest products",
    ourStores: "Supplier stores",
    loading: "Loading products...",
    storesLoading: "Loading stores...",
    loadMore: "Load more",
    sellerTitle: "Are you a Chery parts supplier?",
    sellerText: "Create your store and showcase your products directly to customers.",
    startNow: "Get started",
    footerText: "Direct contact and sales between customers and suppliers.",
    noProducts: "No products available at the moment.",
    noStores: "No stores available at the moment.",
    loginRequired: "Please sign in first.",
    loginError: "Sign-in failed. Please try again.",
    loadingError: "Unable to load data. Check connection and permissions.",
    priceOnRequest: "Price on request",
    contact: "Contact supplier",
    verified: "Verified",
    unknownStore: "Store",
    loginSuccess: "Successfully signed in.",
    admin: "Administration",
    seller: "Supplier area"
  }
};

// =====================================================
// 3. REFERENCE LISTS (ALIGNEES SUR FIRESTORE.RULES)
// =====================================================

const cheryModels = [
  "Tiggo 2",
  "Tiggo 2 Pro",
  "Tiggo 3",
  "Tiggo 3X",
  "Tiggo 4",
  "Tiggo 4 Pro",
  "Tiggo 4 Cross",
  "Tiggo 7",
  "Tiggo 7 Pro",
  "Tiggo 8",
  "Tiggo 8 Pro",
  "Tiggo 9",
  "Arrizo 5",
  "Arrizo 6",
  "Himla",
  "Autres"
];

const moroccanCities = [
  { value: "Casablanca", ar: "الدار البيضاء", fr: "Casablanca", en: "Casablanca" },
  { value: "Rabat", ar: "الرباط", fr: "Rabat", en: "Rabat" },
  { value: "Salé", ar: "سلا", fr: "Salé", en: "Sale" },
  { value: "Témara", ar: "تمارة", fr: "Témara", en: "Temara" },
  { value: "Mohammédia", ar: "المحمدية", fr: "Mohammédia", en: "Mohammedia" },
  { value: "Marrakech", ar: "مراكش", fr: "Marrakech", en: "Marrakech" },
  { value: "Tanger", ar: "طنجة", fr: "Tanger", en: "Tangier" },
  { value: "Fès", ar: "فاس", fr: "Fès", en: "Fes" },
  { value: "Meknès", ar: "مكناس", fr: "Meknès", en: "Meknes" },
  { value: "Agadir", ar: "أكادير", fr: "Agadir", en: "Agadir" },
  { value: "Oujda", ar: "وجدة", fr: "Oujda", en: "Oujda" },
  { value: "Kénitra", ar: "القنيطرة", fr: "Kénitra", en: "Kenitra" },
  { value: "Tétouan", ar: "تطوان", fr: "Tétouan", en: "Tetouan" },
  { value: "Nador", ar: "الناظور", fr: "Nador", en: "Nador" },
  { value: "El Jadida", ar: "الجديدة", fr: "El Jadida", en: "El Jadida" },
  { value: "Safi", ar: "آسفي", fr: "Safi", en: "Safi" },
  { value: "Béni Mellal", ar: "بني ملال", fr: "Béni Mellal", en: "Beni Mellal" },
  { value: "Khouribga", ar: "خريبكة", fr: "Khouribga", en: "Khouribga" },
  { value: "Settat", ar: "سطات", fr: "Settat", en: "Settat" },
  { value: "Laâyoune", ar: "العيون", fr: "Laâyoune", en: "Laayoune" },
  { value: "Dakhla", ar: "الداخلة", fr: "Dakhla", en: "Dakhla" }
];

// =====================================================
// 4. STATE & GENERAL HELPERS
// =====================================================

const $ = (selector) => document.querySelector(selector);

let currentLanguage = localStorage.getItem("cheryLang") || "ar";
let currentUser = null;
let currentUserIsAdmin = false;

let allProducts = [];
let lastOfferDoc = null;
let hasMoreOffers = false;
let isLoadingProducts = true;

let allStores = [];
let storesById = new Map();
let lastStoreDoc = null;
let hasMoreStores = false;
let isLoadingStores = true;

function t(key) {
  return translations[currentLanguage]?.[key] || translations.ar[key] || key;
}

function safeText(value) {
  return String(value ?? "").replace(/[&<>"']/g, character => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#039;"
  })[character]);
}

function normalizeText(value) {
  return String(value || "")
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[\u064B-\u065F]/g, "")
    .replace(/[أإآ]/g, "ا")
    .replace(/ة/g, "ه")
    .replace(/ى/g, "ي")
    .trim();
}

function normalizeOem(value) {
  return String(value || "").toLowerCase().replace(/[^a-z0-9]/g, "");
}

function formatMoroccanWhatsApp(phone) {
  let digits = String(phone || "").replace(/\D/g, "");
  if (!digits) return "";
  if (digits.startsWith("00")) digits = digits.slice(2);
  if (digits.startsWith("0")) digits = "212" + digits.slice(1);
  if (!digits.startsWith("212") && digits.length === 9) digits = "212" + digits;
  return digits;
}

function getCityLabel(cityValue) {
  if (!cityValue) return "";
  const target = normalizeText(cityValue);
  const match = moroccanCities.find(c => normalizeText(c.value) === target);
  return match ? (match[currentLanguage] || match.fr) : cityValue;
}

function getLocalizedTitle(item) {
  if (currentLanguage === "en") {
    return item.titleEn || item.titleFr || item.titleAr || "";
  }
  if (currentLanguage === "fr") {
    return item.titleFr || item.titleAr || "";
  }
  return item.titleAr || item.titleFr || "";
}

function formatOfferPrice(offer) {
  const rawPrice = offer.priceMad ?? offer.price;
  if (offer.priceOnRequest && (rawPrice === null || rawPrice === undefined || rawPrice === "")) {
    return t("priceOnRequest");
  }
  if (rawPrice === undefined || rawPrice === null || rawPrice === "") {
    return t("priceOnRequest");
  }
  return `${Number(rawPrice).toLocaleString()} MAD`;
}

function populateFilters() {
  const modelSelect = $("#modelFilter");
  if (modelSelect) {
    const currentModel = modelSelect.value;
    modelSelect.innerHTML =
      `<option value="">${safeText(t("allModels"))}</option>` +
      cheryModels.map(m => `<option value="${safeText(m)}">${safeText(m)}</option>`).join("");
    modelSelect.value = currentModel;
  }

  const citySelect = $("#cityFilter");
  if (citySelect) {
    const currentCity = citySelect.value;
    citySelect.innerHTML =
      `<option value="">${safeText(t("allCities"))}</option>` +
      moroccanCities.map(c => `<option value="${safeText(c.value)}">${safeText(c[currentLanguage] || c.fr)}</option>`).join("");
    citySelect.value = currentCity;
  }
}

// =====================================================
// 5. LANGUAGE MANAGEMENT
// =====================================================

function updateLoginButtonLabel() {
  const loginButton = $("#loginBtn");
  if (!loginButton) return;
  loginButton.textContent = currentUser ? t("logout") : t("login");
}

async function syncUserLanguageInFirestore(language) {
  if (!currentUser) return;
  try {
    const userRef = doc(db, "users", currentUser.uid);
    const snap = await getDoc(userRef);
    if (snap.exists() && snap.data().accountStatus === "active") {
      await updateDoc(userRef, {
        language,
        updatedAt: new Date().toISOString()
      });
    }
  } catch (err) {
    console.warn("Language sync skipped:", err.code || err.message);
  }
}

function applyLanguage(language, persistRemote = false) {
  if (!translations[language]) language = "ar";

  currentLanguage = language;
  localStorage.setItem("cheryLang", language);

  document.documentElement.lang = language;
  document.documentElement.dir = language === "ar" ? "rtl" : "ltr";

  const langSelect = $("#language");
  if (langSelect && langSelect.value !== language) {
    langSelect.value = language;
  }

  document.querySelectorAll("[data-i18n]").forEach(element => {
    if (element.id === "loginBtn") return;
    const key = element.dataset.i18n;
    if (translations[language][key]) {
      element.textContent = translations[language][key];
    }
  });

  document.querySelectorAll("[data-i18n-placeholder]").forEach(element => {
    const key = element.dataset.i18nPlaceholder;
    if (translations[language][key]) {
      element.placeholder = translations[language][key];
    }
  });

  populateFilters();
  updateLoginButtonLabel();

  if (!isLoadingProducts) filterProducts();
  if (!isLoadingStores) renderStores(allStores);

  if (persistRemote) {
    syncUserLanguageInFirestore(language);
  }
}

$("#language")?.addEventListener("change", event => {
  applyLanguage(event.target.value, true);
});

// =====================================================
// 6. GOOGLE AUTHENTICATION & USER PROFILE CREATION
// =====================================================

// Cree automatiquement users/{uid} lors de la premiere connexion en respectant
// strictement le schema et les contraintes de firestore.rules.
async function ensureUserProfile(user) {
  if (!user || !user.email) return;
  try {
    const userRef = doc(db, "users", user.uid);
    const snap = await getDoc(userRef);
    if (!snap.exists()) {
      const now = new Date().toISOString();
      const safePhoto =
        user.photoURL && user.photoURL.startsWith("https://") && user.photoURL.length <= 500
          ? user.photoURL
          : "";
      const validLang = ["ar", "fr", "en"].includes(currentLanguage) ? currentLanguage : "ar";

      await setDoc(userRef, {
        displayName: String(user.displayName || "").slice(0, 100),
        email: user.email,
        photoURL: safePhoto,
        accountStatus: "active",
        language: validLang,
        createdAt: now,
        updatedAt: now
      });
    }
  } catch (err) {
    console.warn("User profile check/init note:", err.code || err.message);
  }
}

async function loginWithGoogle() {
  try {
    const provider = new GoogleAuthProvider();
    provider.setCustomParameters({ prompt: "select_account" });
    await signInWithPopup(auth, provider);
  } catch (error) {
    if (error && (error.code === "auth/popup-closed-by-user" || error.code === "auth/cancelled-popup-request")) {
      return;
    }
    console.error("Google login error:", error);
    alert(t("loginError"));
  }
}

async function logout() {
  try {
    await signOut(auth);
  } catch (error) {
    console.error("Logout error:", error);
  }
}

$("#loginBtn")?.addEventListener("click", async () => {
  if (currentUser) {
    await logout();
  } else {
    await loginWithGoogle();
  }
});

// =====================================================
// 7. USER AND ADMIN STATUS
// =====================================================

async function checkAdminStatus(user) {
  try {
    const adminRef = doc(db, "admins", user.uid);
    const adminSnapshot = await getDoc(adminRef);
    currentUserIsAdmin =
      adminSnapshot.exists() &&
      adminSnapshot.data().role === "admin";
  } catch (error) {
    console.error("Admin check failed:", error);
    currentUserIsAdmin = false;
  }
}

onAuthStateChanged(auth, async user => {
  currentUser = user;

  if (user) {
    await Promise.all([
      ensureUserProfile(user),
      checkAdminStatus(user)
    ]);
    console.log("Connected user:", user.uid, "| Admin:", currentUserIsAdmin);
  } else {
    currentUserIsAdmin = false;
  }

  updateLoginButtonLabel();
});

// =====================================================
// 8. PRODUCTS DISPLAY (ALIGNE SUR OFFERS)
// =====================================================

async function ensureMissingStoresLoaded(products) {
  const missingIds = [
    ...new Set(
      products
        .map(p => p.storeId || p.ownerUid)
        .filter(id => id && !storesById.has(id))
    )
  ];

  await Promise.all(
    missingIds.map(async storeId => {
      try {
        const snap = await getDoc(doc(db, "stores", storeId));
        if (snap.exists()) {
          storesById.set(snap.id, { id: snap.id, ...snap.data() });
        }
      } catch {
        // Boutique suspendue ou non accessible : ignoree proprement
      }
    })
  );
}

function renderProducts(products) {
  const container = $("#productsGrid");
  if (!container) return;

  $("#loadMoreOffersWrap")?.classList.toggle("hidden", !hasMoreOffers);

  if (!products.length) {
    container.innerHTML = `<div class="empty-state">${safeText(t("noProducts"))}</div>`;
    return;
  }

  container.innerHTML = products.map(product => {
    const title = getLocalizedTitle(product);
    const image = product.photoUrl || product.imageUrl || product.photo || "";
    const modelsList = Array.isArray(product.models)
      ? product.models.join(" • ")
      : (product.model || "");
    const oem = product.oem || product.reference || "";
    const city = getCityLabel(product.city || "");
    const price = formatOfferPrice(product);

    const linkedStore = storesById.get(product.storeId || product.ownerUid);
    const rawPhone =
      linkedStore?.whatsapp ||
      linkedStore?.phone ||
      product.whatsapp ||
      product.phone ||
      "";
    const waNumber = formatMoroccanWhatsApp(rawPhone);
    const waMessage = encodeURIComponent(
      `${title || "CHERY PART"}${oem ? ` | OEM: ${oem}` : ""}`
    );
    const contactLink = waNumber ? `https://wa.me/${waNumber}?text=${waMessage}` : "";

    return `
      <article class="product-card">
        <img
          class="product-image"
          src="${safeText(image || "https://placehold.co/600x400?text=CHERY+MOROCCO")}"
          alt="${safeText(title || "CHERY PART")}"
          loading="lazy"
        >

        <div class="product-info">
          ${oem ? `<span class="oem-tag" dir="ltr">OEM: ${safeText(oem)}</span>` : ""}
          <h3>${safeText(title || "CHERY PART")}</h3>

          ${modelsList ? `<p class="product-meta">${safeText(modelsList)}</p>` : ""}
          ${city ? `<p class="product-meta">${safeText(city)}</p>` : ""}

          <div class="product-price">${safeText(price)}</div>

          ${
            contactLink
              ? `<a class="btn btn-primary product-contact"
                    href="${safeText(contactLink)}"
                    target="_blank"
                    rel="noopener noreferrer">
                    ${safeText(t("contact"))}
                 </a>`
              : ""
          }
        </div>
      </article>
    `;
  }).join("");
}

// =====================================================
// 9. STORES DISPLAY (ALIGNE SUR STORES)
// =====================================================

function renderStores(stores) {
  const container = $("#storesGrid");
  if (!container) return;

  $("#loadMoreStoresWrap")?.classList.toggle("hidden", !hasMoreStores);

  if (!stores.length) {
    container.innerHTML = `<div class="empty-state">${safeText(t("noStores"))}</div>`;
    return;
  }

  container.innerHTML = stores.map(store => {
    const name = store.name || store.storeName || t("unknownStore");
    const city = getCityLabel(store.city || "");
    const description = store.description || "";
    const waNumber = formatMoroccanWhatsApp(store.whatsapp || store.phone || "");

    return `
      <article class="store-card">
        <div>
          <h3>
            <span>${safeText(name)}</span>
            ${store.verified ? `<span class="verified-badge">✓ ${safeText(t("verified"))}</span>` : ""}
          </h3>
          ${city ? `<p>${safeText(city)}</p>` : ""}
          ${description ? `<p>${safeText(description)}</p>` : ""}
        </div>

        ${
          waNumber
            ? `<a class="btn btn-primary product-contact"
                  style="margin-top:14px"
                  href="https://wa.me/${safeText(waNumber)}"
                  target="_blank"
                  rel="noopener noreferrer">
                  ${safeText(t("contact"))}
               </a>`
            : ""
        }
      </article>
    `;
  }).join("");
}

// =====================================================
// 10. LOAD ACTIVE STORES & PUBLISHED OFFERS (PAGINES)
// =====================================================

async function loadStores(reset = true) {
  const container = $("#storesGrid");
  isLoadingStores = true;

  try {
    if (reset) {
      allStores = [];
      lastStoreDoc = null;
      hasMoreStores = false;
      if (container) {
        container.innerHTML = `<div class="empty-state">${safeText(t("storesLoading"))}</div>`;
      }
    }

    const constraints = [where("status", "==", "active")];
    if (!reset && lastStoreDoc) {
      constraints.push(startAfter(lastStoreDoc));
    }
    constraints.push(limit(STORES_PAGE_LIMIT));

    const snapshot = await getDocs(query(collection(db, "stores"), ...constraints));
    const batch = snapshot.docs.map(document => ({
      id: document.id,
      ...document.data()
    }));

    allStores = reset ? batch : [...allStores, ...batch];
    allStores.forEach(store => storesById.set(store.id, store));

    lastStoreDoc = snapshot.docs[snapshot.docs.length - 1] || null;
    hasMoreStores = snapshot.docs.length === STORES_PAGE_LIMIT;
    isLoadingStores = false;

    renderStores(allStores);
  } catch (error) {
    console.error("Stores loading error:", error);
    isLoadingStores = false;
    if (reset && container) {
      container.innerHTML = `<div class="empty-state">${safeText(t("loadingError"))}</div>`;
    }
  }
}

async function loadProducts(reset = true) {
  const container = $("#productsGrid");
  isLoadingProducts = true;

  try {
    if (reset) {
      allProducts = [];
      lastOfferDoc = null;
      hasMoreOffers = false;
      if (container) {
        container.innerHTML = `<div class="empty-state">${safeText(t("loading"))}</div>`;
      }
    }

    // Requete strictement conforme a firestore.rules :
    // visibility == "published" && storeActive == true + limit(8)
    const constraints = [
      where("visibility", "==", "published"),
      where("storeActive", "==", true)
    ];
    if (!reset && lastOfferDoc) {
      constraints.push(startAfter(lastOfferDoc));
    }
    constraints.push(limit(OFFERS_PAGE_LIMIT));

    const snapshot = await getDocs(query(collection(db, "offers"), ...constraints));
    const batch = snapshot.docs.map(document => ({
      id: document.id,
      ...document.data()
    }));

    await ensureMissingStoresLoaded(batch);

    allProducts = reset ? batch : [...allProducts, ...batch];
    lastOfferDoc = snapshot.docs[snapshot.docs.length - 1] || null;
    hasMoreOffers = snapshot.docs.length === OFFERS_PAGE_LIMIT;
    isLoadingProducts = false;

    filterProducts();
  } catch (error) {
    console.error("Products loading error:", error);
    isLoadingProducts = false;
    if (reset && container) {
      container.innerHTML = `<div class="empty-state">${safeText(t("loadingError"))}</div>`;
    }
  }
}

// =====================================================
// 11. SEARCH AND FILTERS
// =====================================================

function filterProducts() {
  const rawSearch = ($("#searchInput")?.value || "").trim();
  const normSearch = normalizeText(rawSearch);
  const oemSearch = normalizeOem(rawSearch);
  const selectedModel = $("#modelFilter")?.value || "";
  const selectedCity = normalizeText($("#cityFilter")?.value || "");

  const filtered = allProducts.filter(product => {
    const hay = normalizeText([
      product.titleAr,
      product.titleFr,
      product.titleEn,
      product.description,
      product.category,
      product.oem
    ].join(" "));
    const oemKey = normalizeOem(product.oemKey || product.oem || product.reference || "");
    const models = Array.isArray(product.models)
      ? product.models
      : (product.model ? [product.model] : []);
    const city = normalizeText(product.city || "");

    const matchesSearch =
      !normSearch ||
      hay.includes(normSearch) ||
      (oemSearch && oemKey.includes(oemSearch));

    const matchesModel =
      !selectedModel || models.includes(selectedModel);

    const matchesCity =
      !selectedCity || city === selectedCity;

    return matchesSearch && matchesModel && matchesCity;
  });

  renderProducts(filtered);
}

$("#searchBtn")?.addEventListener("click", filterProducts);
$("#searchInput")?.addEventListener("input", filterProducts);
$("#searchInput")?.addEventListener("keydown", event => {
  if (event.key === "Enter") filterProducts();
});
$("#modelFilter")?.addEventListener("change", filterProducts);
$("#cityFilter")?.addEventListener("change", filterProducts);

$("#loadMoreOffersBtn")?.addEventListener("click", () => loadProducts(false));
$("#loadMoreStoresBtn")?.addEventListener("click", () => loadStores(false));

// =====================================================
// 12. SELLER ENTRY - NOT ACTIVATED YET
// =====================================================

function openSellerArea() {
  if (!currentUser) {
    alert(t("loginRequired"));
    loginWithGoogle();
    return;
  }

  alert(
    currentUserIsAdmin
      ? "Admin account connected. Seller and administration modules will be activated after schema validation."
      : "Seller area will be activated after Firestore schema validation."
  );
}

$("#sellerBtn")?.addEventListener("click", openSellerArea);
$("#sellerBannerBtn")?.addEventListener("click", openSellerArea);

// =====================================================
// 13. INITIALIZATION
// =====================================================

async function initializeMarketplace() {
  applyLanguage(currentLanguage, false);
  await loadStores(true);
  await loadProducts(true);
}

initializeMarketplace();
