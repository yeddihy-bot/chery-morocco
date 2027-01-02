import { initializeApp } from "https://www.gstatic.com/firebasejs/11.0.2/firebase-app.js";
import {
  getAuth, GoogleAuthProvider, signInWithPopup, signOut, onAuthStateChanged
} from "https://www.gstatic.com/firebasejs/11.0.2/firebase-auth.js";
import {
  getFirestore, collection, doc, getDoc, getDocs, query, where, limit,
  orderBy, setDoc, updateDoc, addDoc, serverTimestamp
} from "https://www.gstatic.com/firebasejs/11.0.2/firebase-firestore.js";

/* CHERY MOROCCO STAGING - keep this project separate from the old production project. */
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
const $ = s => document.querySelector(s);
const $$ = s => [...document.querySelectorAll(s)];
const nowISO = () => new Date().toISOString();
const MODELS = ["Tiggo 2","Tiggo 2 Pro","Tiggo 3","Tiggo 3X","Tiggo 4","Tiggo 4 Pro","Tiggo 4 Cross","Tiggo 7","Tiggo 7 Pro","Tiggo 8","Tiggo 8 Pro","Tiggo 9","Arrizo 5","Arrizo 6","Himla","Autres"];
const CITIES = ["Casablanca","Rabat","Kénitra","Tanger","Tétouan","Marrakech","Fès","Meknès","Agadir","Oujda","Nador","El Jadida","Safi","Béni Mellal","Khouribga","Settat","Laâyoune","Dakhla"];
const CATEGORIES = ["Freinage","Filtration","Carrosserie","Éclairage","Moteur","Suspension","Électricité","Accessoires","Autres"];
const I18N = {
 ar:{navProducts:"المنتجات",navStores:"المتاجر",viewStore:"زيارة المتجر",backToStores:"الرجوع للمتاجر",storeProducts:"منتجات المتجر",navSell:"بيع معنا",eyebrow:"منصة مستقلة لمجتمع شيري بالمغرب",heroTitle:"كل ما تحتاجه لسيارتك شيري، في مكان واحد",heroText:"اكتشف قطع الغيار والإكسسوارات، وتواصل مباشرة مع الموردين في مدينتك.",browse:"اكتشف المنتجات",searchPlaceholder:"ابحث باسم القطعة أو رقم OEM...",search:"بحث",market:"السوق",latestProducts:"أحدث المنتجات",loadMore:"عرض المزيد",network:"شبكة الموردين",partnerStores:"متاجر الموردين",sellerZone:"فضاء الموردين",sellerTitle:"عندك متجر أو كتبيع قطع شيري؟",sellerText:"أنشئ متجرك مجاناً، أضف منتجاتك وتواصل مباشرة مع الزبائن.",openSeller:"افتح فضاء المورد",login:"تسجيل الدخول",logout:"تسجيل الخروج",allModels:"كل الموديلات",allCities:"كل المدن",noProducts:"لا توجد منتجات منشورة حالياً.",noStores:"لا توجد متاجر منشورة حالياً.",loadingError:"تعذر تحميل البيانات. تحقق من الاتصال والصلاحيات.",contact:"تواصل عبر واتساب",priceOnRequest:"الثمن عند الطلب",verified:"موثق",unknownStore:"متجر",privateSpace:"فضاؤك الخاص",close:"إغلاق",createStore:"إنشاء المتجر",storeName:"اسم المتجر",city:"المدينة",address:"العنوان",phone:"الهاتف",whatsapp:"واتساب",specialty:"التخصص",newParts:"قطع جديدة",usedParts:"قطع مستعملة / تشليح",accessories:"إكسسوارات",mechanic:"ميكانيك",description:"الوصف",logoUrl:"رابط صورة المتجر (اختياري HTTPS)",coveredModels:"الموديلات التي تغطيها",delivery:"التوصيل لجميع مدن المغرب",saveStore:"إنشاء المتجر",updateStore:"حفظ التعديلات",editStore:"تعديل بيانات المتجر",addProduct:"إضافة منتج",titleAr:"اسم المنتج بالعربية",titleFr:"Nom du produit (français)",oem:"رقم OEM / المرجع",category:"الفئة",models:"موديلات شيري",price:"الثمن (درهم)",condition:"الحالة",original:"أصلي",aftermarket:"بديل",used:"مستعمل",availability:"التوفر",inStock:"متوفر",onOrder:"حسب الطلب",outOfStock:"غير متوفر",productCity:"مدينة توفر المنتج",photoUrl:"رابط صورة المنتج (HTTPS)",saveProduct:"حفظ المنتج",cancel:"إلغاء",myProducts:"منتجاتي",adminPanel:"لوحة الإدارة",offers:"المنتجات",stores:"المتاجر",users:"المستخدمون",reports:"التبليغات",edit:"تعديل",delete:"حذف",hide:"إخفاء",restore:"استعادة",suspend:"تعليق",activate:"تفعيل",verify:"توثيق",unverify:"إلغاء التوثيق",resolve:"حل",dismiss:"رفض",noItems:"لا توجد عناصر.",loginRequired:"سجل الدخول أولاً.",storeExists:"لديك متجر بالفعل.",storeCreated:"تم إنشاء المتجر.",saved:"تم الحفظ بنجاح.",failed:"تعذر تنفيذ العملية: ",confirmDelete:"هل تريد حذف المنتج؟",confirmSuspend:"هل تريد تغيير حالة الحساب/المتجر؟",disclaimer:"منصة مجتمعية مستقلة، غير تابعة رسمياً لشركة CHERY. البيع والتواصل يتمان مباشرة بين المشتري والمورد.",productCity:"مدينة توفر المنتج",storeSuspended:"المتجر موقوف من الإدارة."},
 fr:{navProducts:"Produits",navStores:"Boutiques",viewStore:"Voir la boutique",backToStores:"Retour aux boutiques",storeProducts:"Produits de la boutique",navSell:"Vendre",eyebrow:"Plateforme indépendante de la communauté Chery au Maroc",heroTitle:"Toutes les pièces Chery au même endroit",heroText:"Découvrez les pièces et accessoires et contactez directement les fournisseurs.",browse:"Voir les produits",searchPlaceholder:"Nom de pièce ou référence OEM...",search:"Rechercher",market:"Marketplace",latestProducts:"Derniers produits",loadMore:"Voir plus",network:"Réseau fournisseurs",partnerStores:"Boutiques fournisseurs",sellerZone:"Espace vendeur",sellerTitle:"Vous vendez des pièces Chery ?",sellerText:"Créez gratuitement votre boutique et contactez directement les clients.",openSeller:"Espace vendeur",login:"Connexion",logout:"Déconnexion",allModels:"Tous les modèles",allCities:"Toutes les villes",noProducts:"Aucun produit publié.",noStores:"Aucune boutique publiée.",loadingError:"Chargement impossible. Vérifiez la connexion et les règles.",contact:"Contacter sur WhatsApp",priceOnRequest:"Prix sur demande",verified:"Vérifié",unknownStore:"Boutique",privateSpace:"Votre espace",close:"Fermer",createStore:"Créer la boutique",storeName:"Nom de la boutique",city:"Ville",address:"Adresse",phone:"Téléphone",whatsapp:"WhatsApp",specialty:"Spécialité",newParts:"Pièces neuves",usedParts:"Pièces d'occasion",accessories:"Accessoires",mechanic:"Mécanique",description:"Description",logoUrl:"URL du logo (HTTPS, facultatif)",coveredModels:"Modèles couverts",delivery:"Livraison partout au Maroc",saveStore:"Créer la boutique",updateStore:"Enregistrer les modifications",editStore:"Modifier la boutique",addProduct:"Ajouter un produit",titleAr:"Nom en arabe",titleFr:"Nom en français",oem:"Référence OEM",category:"Catégorie",models:"Modèles Chery",price:"Prix (MAD)",condition:"État",original:"Origine",aftermarket:"Adaptable",used:"Occasion",availability:"Disponibilité",inStock:"En stock",onOrder:"Sur commande",outOfStock:"Rupture",productCity:"Ville du produit",photoUrl:"URL photo (HTTPS)",saveProduct:"Enregistrer",cancel:"Annuler",myProducts:"Mes produits",adminPanel:"Administration",offers:"Produits",stores:"Boutiques",users:"Utilisateurs",reports:"Signalements",edit:"Modifier",delete:"Supprimer",hide:"Masquer",restore:"Restaurer",suspend:"Suspendre",activate:"Activer",verify:"Vérifier",unverify:"Retirer vérification",resolve:"Résoudre",dismiss:"Rejeter",noItems:"Aucun élément.",loginRequired:"Veuillez vous connecter.",storeExists:"Vous avez déjà une boutique.",storeCreated:"Boutique créée.",saved:"Enregistré.",failed:"Opération impossible : ",confirmDelete:"Supprimer ce produit ?",confirmSuspend:"Changer le statut ?",disclaimer:"Plateforme communautaire indépendante, non affiliée officiellement à CHERY. Vente et contact directement entre acheteur et fournisseur.",productCity:"Ville du produit",storeSuspended:"Boutique suspendue par l'administration."},
 en:{navProducts:"Products",navStores:"Stores",viewStore:"Visit store",backToStores:"Back to stores",storeProducts:"Store products",navSell:"Sell with us",eyebrow:"Independent Chery community platform in Morocco",heroTitle:"Chery parts and accessories in one place",heroText:"Discover parts and contact suppliers directly in your city.",browse:"Browse products",searchPlaceholder:"Search part name or OEM reference...",search:"Search",market:"Marketplace",latestProducts:"Latest products",loadMore:"Load more",network:"Supplier network",partnerStores:"Supplier stores",sellerZone:"Seller area",sellerTitle:"Selling Chery parts?",sellerText:"Create your store for free and contact customers directly.",openSeller:"Open seller area",login:"Sign in",logout:"Sign out",allModels:"All models",allCities:"All cities",noProducts:"No published products yet.",noStores:"No published stores yet.",loadingError:"Could not load data. Check connection and permissions.",contact:"Contact on WhatsApp",priceOnRequest:"Price on request",verified:"Verified",unknownStore:"Store",privateSpace:"Your workspace",close:"Close",createStore:"Create store",storeName:"Store name",city:"City",address:"Address",phone:"Phone",whatsapp:"WhatsApp",specialty:"Specialty",newParts:"New parts",usedParts:"Used / salvage",accessories:"Accessories",mechanic:"Mechanic",description:"Description",logoUrl:"Store logo URL (HTTPS, optional)",coveredModels:"Models covered",delivery:"Delivery throughout Morocco",saveStore:"Create store",updateStore:"Save changes",editStore:"Edit store details",addProduct:"Add product",titleAr:"Product name (Arabic)",titleFr:"Product name (French)",oem:"OEM reference",category:"Category",models:"Chery models",price:"Price (MAD)",condition:"Condition",original:"Genuine",aftermarket:"Aftermarket",used:"Used",availability:"Availability",inStock:"In stock",onOrder:"On order",outOfStock:"Out of stock",productCity:"Product city",photoUrl:"Photo URL (HTTPS)",saveProduct:"Save product",cancel:"Cancel",myProducts:"My products",adminPanel:"Admin panel",offers:"Products",stores:"Stores",users:"Users",reports:"Reports",edit:"Edit",delete:"Delete",hide:"Hide",restore:"Restore",suspend:"Suspend",activate:"Activate",verify:"Verify",unverify:"Unverify",resolve:"Resolve",dismiss:"Dismiss",noItems:"No items.",loginRequired:"Please sign in first.",storeExists:"You already have a store.",storeCreated:"Store created.",saved:"Saved successfully.",failed:"Operation failed: ",confirmDelete:"Delete this product?",confirmSuspend:"Change status?",disclaimer:"Independent community platform, not officially affiliated with CHERY. Sales and contact take place directly between buyer and supplier.",productCity:"Product city",storeSuspended:"Store suspended by admin."}
};
let lang = localStorage.getItem("cheryLang") || "ar";
if (!I18N[lang]) lang = "ar";
let user = null, isAdmin = false, myStore = null, myOffers = [], allStores = [], allProducts = [];
let offerCursor = null, storeCursor = null, moreOffers = false, moreStores = false;
let adminTab = "offers";

function tr(k){return I18N[lang]?.[k] || I18N.ar[k] || k;}
function esc(v=""){return String(v ?? "").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));}
function notify(msg){const el=$("#toast");el.textContent=msg;el.classList.add("show");setTimeout(()=>el.classList.remove("show"),3200);}
function norm(v){return String(v||"").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"").replace(/[أإآ]/g,"ا").replace(/ة/g,"ه").trim();}
function waNumber(v){let d=String(v||"").replace(/\D/g,"");if(d.startsWith("00"))d=d.slice(2);if(d.startsWith("0"))d="212"+d.slice(1);if(d.length===9)d="212"+d;return d;}
function safeHttps(v){
 const s=String(v||"").trim();
 if(!s)return true;
 return s.length>=12&&s.length<=500&&/^https:\/\/[A-Za-z0-9-]+(?:\.[A-Za-z0-9-]+)+(?:\/[A-Za-z0-9._~:/?#@!$&()*+,;=%-]*)?$/.test(s);
}
function slugify(s){return norm(s).replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,"").slice(0,120)||"store";}
function applyLanguage(){
 document.documentElement.lang=lang;document.documentElement.dir=lang==="ar"?"rtl":"ltr";
 $("#language").value=lang;
 $$("[data-i18n]").forEach(el=>{const k=el.dataset.i18n;if(tr(k))el.textContent=tr(k);});
 $$("[data-i18n-placeholder]").forEach(el=>el.placeholder=tr(el.dataset.i18nPlaceholder));
 $("#loginBtn").textContent=user?tr("logout"):tr("login");
 fillStaticSelects(); syncStoreSubmitLabel(); renderProducts(); renderStores();
}
function syncStoreSubmitLabel(){
 const button=$("#storeForm button[type=submit]");
 if(button)button.textContent=storeEditMode?tr("updateStore"):tr("saveStore");
}
let storeEditMode=false;
function fillStaticSelects(){
 const modelOpts=MODELS.map(x=>`<option value="${esc(x)}">${esc(x)}</option>`).join("");
 ["#modelFilter","#coveredModels","#offerModels"].forEach(sel=>{const el=$(sel);if(!el)return;const old=[...el.selectedOptions].map(o=>o.value);el.innerHTML=(sel==="#modelFilter"?`<option value="">${esc(tr("allModels"))}</option>`:"")+modelOpts;[...el.options].forEach(o=>o.selected=old.includes(o.value));});
 const cityOpts=CITIES.map(x=>`<option value="${esc(x)}">${esc(x)}</option>`).join("");
 $("#cityFilter").innerHTML=`<option value="">${esc(tr("allCities"))}</option>`+cityOpts;
 $$(".city-options").forEach(el=>{const old=el.value;el.innerHTML=cityOpts;el.value=old;});
}
function localizedTitle(p){return lang==="ar"?(p.titleAr||p.titleFr):(p.titleFr||p.titleAr);}
function priceText(p){return p.priceOnRequest?tr("priceOnRequest"):`${Number(p.priceMad||0).toLocaleString()} MAD`;}
function storeFor(p){return allStores.find(s=>s.id===(p.storeId||p.ownerUid));}
function renderProducts(){
 const q=norm($("#searchInput")?.value||""), model=$("#modelFilter")?.value||"", city=norm($("#cityFilter")?.value||"");
 const filtered=allProducts.filter(p=>{
  const hay=norm([p.titleAr,p.titleFr,p.description,p.oem,p.category].join(" "));
  return (!q||hay.includes(q)||norm(p.oemKey).includes(q))&&(!model||(p.models||[]).includes(model))&&(!city||norm(p.city)===city);
 });
 const box=$("#productsGrid");if(!box)return;
 if(!filtered.length){box.innerHTML=`<div class="empty-state">${esc(tr("noProducts"))}</div>`;return;}
 box.innerHTML=filtered.map(p=>{
  const s=storeFor(p),num=waNumber(s?.whatsapp||s?.phone||"");
  const title=localizedTitle(p)||p.oem||"CHERY PART";
  const link=num?`https://wa.me/${num}?text=${encodeURIComponent(title+(p.oem?" | OEM: "+p.oem:""))}`:"";
  return `<article class="product-card"><img class="product-image" loading="lazy" src="${esc(p.photoUrl||"https://placehold.co/600x400?text=CHERY+MOROCCO")}" alt="${esc(title)}" onerror="this.src='https://placehold.co/600x400?text=CHERY+PART'"><div class="product-info">${p.oem?`<span class="oem-tag">OEM: ${esc(p.oem)}</span>`:""}<h3>${esc(title)}</h3><p class="product-meta">${esc((p.models||[]).join(" • "))}</p><p class="product-meta">${esc(p.city||"")}</p><div class="product-price">${esc(priceText(p))}</div>${link?`<a class="btn btn-primary product-contact" target="_blank" rel="noopener" href="${link}">${esc(tr("contact"))}</a>`:""}</div></article>`;
 }).join("");
}
function renderStores(){
 const box=$("#storesGrid");if(!box)return;
 if(!allStores.length){box.innerHTML=`<div class="empty-state">${esc(tr("noStores"))}</div>`;return;}
 box.innerHTML=allStores.map(s=>{
  const n=waNumber(s.whatsapp||s.phone||"");
  return `<article class="store-card"><h3>${esc(s.name)} ${s.verified?`<span class="verified-badge">✓ ${esc(tr("verified"))}</span>`:""}</h3><p>${esc(s.city||"")} · ${esc(s.address||"")}</p><p>${esc(s.description||"")}</p><div class="form-actions"><button class="btn btn-primary" type="button" data-open-store="${esc(s.id)}">${esc(tr("viewStore"))}</button>${n?`<a class="btn btn-outline" target="_blank" rel="noopener" href="https://wa.me/${n}">${esc(tr("contact"))}</a>`:""}</div></article>`;
 }).join("");
 box.querySelectorAll("[data-open-store]").forEach(btn=>btn.addEventListener("click",()=>openStoreDetails(btn.dataset.openStore)));
}
async function openStoreDetails(storeId){
 const store=allStores.find(s=>s.id===storeId);
 if(!store)return;
 const grid=$("#storeDetailGrid");
 const section=$("#storeDetailSection");
 if(!grid||!section){notify("Store details section is missing in index.html");return;}
 grid.innerHTML=`<div class="empty-state">...</div>`;
 $("#storeDetailName").textContent=store.name||tr("unknownStore");
 $("#storeDetailInfo").textContent=[store.city,store.address,store.description].filter(Boolean).join(" · ");
 $("#products").classList.add("hidden");
 $("#stores").classList.add("hidden");
 section.classList.remove("hidden");
 section.scrollIntoView({behavior:"smooth"});
 try{
  const snap=await getDocs(query(collection(db,"offers"),where("storeId","==",storeId),limit(100)));
  let products=snap.docs.map(d=>({id:d.id,...d.data()})).filter(p=>p.visibility==="published"&&p.storeActive===true);
  // Compatibility with older offers that may only contain ownerUid.
  if(!products.length){
   const oldSnap=await getDocs(query(collection(db,"offers"),where("ownerUid","==",storeId),limit(100)));
   products=oldSnap.docs.map(d=>({id:d.id,...d.data()})).filter(p=>p.visibility==="published"&&p.storeActive===true);
  }
  if(!products.length){grid.innerHTML=`<div class="empty-state">${esc(tr("noProducts"))}</div>`;return;}
  grid.innerHTML=products.map(p=>{
   const title=localizedTitle(p)||p.oem||"CHERY PART";
   const n=waNumber(store.whatsapp||store.phone||"");
   const link=n?`https://wa.me/${n}?text=${encodeURIComponent(title+(p.oem?" | OEM: "+p.oem:""))}`:"";
   return `<article class="product-card"><img class="product-image" loading="lazy" src="${esc(p.photoUrl||"https://placehold.co/600x400?text=CHERY+MOROCCO")}" alt="${esc(title)}" onerror="this.src='https://placehold.co/600x400?text=CHERY+PART'"><div class="product-info">${p.oem?`<span class="oem-tag">OEM: ${esc(p.oem)}</span>`:""}<h3>${esc(title)}</h3><p class="product-meta">${esc((p.models||[]).join(" • "))}</p><p class="product-meta">${esc(p.city||store.city||"")}</p><div class="product-price">${esc(priceText(p))}</div>${link?`<a class="btn btn-primary product-contact" target="_blank" rel="noopener" href="${link}">${esc(tr("contact"))}</a>`:""}</div></article>`;
  }).join("");
 }catch(e){console.error("store products",e);grid.innerHTML=`<div class="empty-state">${esc(tr("loadingError"))}<br>${esc(e.message||"")}</div>`;}
}
$("#backToStores")?.addEventListener("click",()=>{
 $("#storeDetailSection").classList.add("hidden");
 $("#products").classList.remove("hidden");
 $("#stores").classList.remove("hidden");
 $("#stores").scrollIntoView({behavior:"smooth"});
});
async function loadStores(reset=true){
 try{
  if(reset){allStores=[];storeCursor=null;}
  const snap=await getDocs(query(collection(db,"stores"),where("status","==","active"),limit(40)));
  allStores=snap.docs.map(d=>({id:d.id,...d.data()}));moreStores=false;renderStores();
 }catch(e){console.error("load stores",e);$("#storesGrid").innerHTML=`<div class="empty-state">${esc(tr("loadingError"))}</div>`;}
}
async function loadOffers(){
 try{
  const snap=await getDocs(query(collection(db,"offers"),where("visibility","==","published"),where("storeActive","==",true),limit(60)));
  allProducts=snap.docs.map(d=>({id:d.id,...d.data()}));
  const ids=[...new Set(allProducts.map(p=>p.storeId||p.ownerUid).filter(Boolean))];
  await Promise.all(ids.map(async id=>{if(!allStores.some(s=>s.id===id)){try{const d=await getDoc(doc(db,"stores",id));if(d.exists()&&d.data().status==="active")allStores.push({id:d.id,...d.data()});}catch{}}}));
  renderProducts();renderStores();
 }catch(e){console.error("load offers",e);$("#productsGrid").innerHTML=`<div class="empty-state">${esc(tr("loadingError"))}</div>`;}
}
async function login(){try{const p=new GoogleAuthProvider();p.setCustomParameters({prompt:"select_account"});await signInWithPopup(auth,p);}catch(e){console.error(e);notify(e.message||"Google sign-in failed");}}
async function ensureProfile(u){
 const ref=doc(db,"users",u.uid),snap=await getDoc(ref);
 if(!snap.exists()){
  const photo=u.photoURL?.startsWith("https://")&&u.photoURL.length<=500?u.photoURL:"";
  await setDoc(ref,{displayName:String(u.displayName||"").slice(0,100),email:u.email,photoURL:photo,accountStatus:"active",language:lang,createdAt:nowISO(),updatedAt:nowISO()});
 }
}
async function adminCheck(u){try{const s=await getDoc(doc(db,"admins",u.uid));return s.exists()&&s.data().role==="admin";}catch{return false;}}
function showDashboard(){ $("#accountArea").classList.remove("hidden"); $("#accountArea").scrollIntoView({behavior:"smooth"}); }
function hideDashboard(){ $("#accountArea").classList.add("hidden");}
async function openSellerArea(){
 if(!user){notify(tr("loginRequired"));await login();return;}
 showDashboard();
 if(isAdmin){$("#dashboardTitle").textContent=tr("adminPanel");$("#adminWorkspace").classList.remove("hidden");$("#storeSetup").classList.add("hidden");$("#sellerWorkspace").classList.add("hidden");await loadAdminTab(adminTab);return;}
 $("#adminWorkspace").classList.add("hidden");
 try{
  const snap=await getDoc(doc(db,"stores",user.uid));myStore=snap.exists()?{id:snap.id,...snap.data()}:null;
  if(!myStore){storeEditMode=false;syncStoreSubmitLabel();$("#storeSetup").classList.remove("hidden");$("#sellerWorkspace").classList.add("hidden");}
  else if(myStore.status!=="active"){ $("#storeSetup").classList.add("hidden");$("#sellerWorkspace").classList.add("hidden");notify(tr("storeSuspended")); }
  else{ $("#storeSetup").classList.add("hidden");$("#sellerWorkspace").classList.remove("hidden");$("#myStoreName").textContent=myStore.name;$("#myStoreStatus").textContent=myStore.verified?tr("verified"):"";await loadMyOffers();}
 }catch(e){console.error(e);notify(tr("failed")+e.message);}
}
function formData(form){return Object.fromEntries(new FormData(form).entries());}
function selectedValues(el){return [...el.selectedOptions].map(o=>o.value);}
function validPhone(p){return /^[0-9+(). -]{8,20}$/.test(p)&&p.replace(/\D/g,"").length>=8&&p.replace(/\D/g,"").length<=15;}
function phoneDigits(p){let d=String(p||"").replace(/\D/g,"");if(d.startsWith("00"))d=d.slice(2);if(d.startsWith("0"))d="212"+d.slice(1);if(d.length===9)d="212"+d;return d;}
$("#storeForm").addEventListener("submit",async e=>{
 e.preventDefault();if(!user)return;
 const f=e.currentTarget,d=formData(f),models=selectedValues($("#coveredModels")),now=nowISO();
 const phone=d.phone.trim(),wa=d.whatsapp.trim(),logo=d.logo.trim();
 if(!validPhone(phone)||!validPhone(wa))return notify("Invalid phone / WhatsApp");
 if(!safeHttps(logo))return notify("Logo must be HTTPS URL (max 500 chars)");
 const name=d.name.trim(),city=d.city;
 const data={ownerUid:user.uid,name,slug:slugify(name)+"-"+user.uid.slice(0,6),logo,description:(d.description||"").trim(),phone:phoneDigits(phone),whatsapp:phoneDigits(wa),city,address:d.address.trim(),coveredModels:models,specialty:d.specialty,deliveryMorocco:$("#storeForm [name=deliveryMorocco]").checked,verified:false,status:"active",createdAt:now,updatedAt:now};
 try{
  if(myStore){
   const {ownerUid,status,verified,createdAt,...editable}=data;
   await updateDoc(doc(db,"stores",user.uid),{...editable,updatedAt:now});
   myStore={...myStore,...editable,updatedAt:now};
   notify(tr("saved"));
  }else{
   await setDoc(doc(db,"stores",user.uid),data);
   myStore={id:user.uid,...data};
   notify(tr("storeCreated"));
  }
  f.reset();storeEditMode=false;syncStoreSubmitLabel();await openSellerArea();await loadStores();
 }catch(err){console.error(err);notify(tr("failed")+err.message);}
});
$("#offerForm").addEventListener("submit",async e=>{
 e.preventDefault();if(!user||!myStore)return;
 const f=e.currentTarget,d=formData(f),id=d.offerId,models=selectedValues($("#offerModels")),onReq=$("#offerForm [name=priceOnRequest]").checked,photo=d.photoUrl.trim(),now=nowISO();
 if(!d.titleAr.trim()&&!d.titleFr.trim())return notify("Enter product title");
 if(!models.length)return notify("Select at least one model");
 if(!safeHttps(photo))return notify("Photo must be HTTPS URL (max 500 chars)");
 const priceRaw=d.priceMad.trim(),price=priceRaw===""?null:Number(priceRaw);
 if(!onReq&&(price===null||!Number.isFinite(price)||price<0||price>500000))return notify("Enter a valid price or select price on request");
 const data={titleAr:d.titleAr.trim(),titleFr:d.titleFr.trim(),description:(d.description||"").trim(),oem:d.oem.trim(),oemKey:d.oem.toLowerCase().replace(/[^a-z0-9]/g,""),category:d.category,models,priceMad:price,currency:"MAD",priceOnRequest:onReq,condition:d.condition,availability:d.availability,city:d.city,photoUrl:photo,updatedAt:now};
 try{
  if(id){await updateDoc(doc(db,"offers",id),data);}
  else{await addDoc(collection(db,"offers"),{ownerUid:user.uid,storeId:user.uid,partId:null,...data,visibility:"published",storeActive:true,hiddenBy:null,hiddenReason:null,deletedAt:null,createdAt:now});}
  f.reset();$("#offerForm [name=offerId]").value="";$("#offerFormTitle").textContent=tr("addProduct");$("#cancelEditOffer").classList.add("hidden");notify(tr("saved"));await loadMyOffers();await loadOffers();
 }catch(err){console.error(err);notify(tr("failed")+err.message);}
});
async function loadMyOffers(){
 const box=$("#myOffers");box.innerHTML="...";
 try{
  const snap=await getDocs(query(collection(db,"offers"),where("ownerUid","==",user.uid),limit(100)));
  myOffers=snap.docs.map(d=>({id:d.id,...d.data()})).filter(x=>x.visibility!=="deleted");
  if(!myOffers.length){box.innerHTML=`<p class="muted">${esc(tr("noItems"))}</p>`;return;}
  box.innerHTML=myOffers.map(p=>`<div class="manage-item"><div><b>${esc(localizedTitle(p)||p.oem||"Product")}</b><p>${esc(p.oem||"")} · ${esc(p.visibility||"")}</p></div><div class="manage-actions"><button class="btn btn-outline" data-edit-offer="${esc(p.id)}">${esc(tr("edit"))}</button><button class="btn btn-outline" data-delete-offer="${esc(p.id)}">${esc(tr("delete"))}</button></div></div>`).join("");
  $$("[data-edit-offer]").forEach(b=>b.onclick=()=>editOffer(b.dataset.editOffer));
  $$("[data-delete-offer]").forEach(b=>b.onclick=()=>deleteOffer(b.dataset.deleteOffer));
 }catch(e){console.error(e);box.textContent=tr("loadingError");}
}
function editOffer(id){
 const p=myOffers.find(x=>x.id===id);if(!p)return;
 const f=$("#offerForm");for(const key of ["titleAr","titleFr","oem","category","priceMad","condition","availability","city","photoUrl","description"])if(f.elements[key])f.elements[key].value=p[key]??"";
 f.elements.priceOnRequest.checked=!!p.priceOnRequest;f.elements.offerId.value=id;
 [...$("#offerModels").options].forEach(o=>o.selected=(p.models||[]).includes(o.value));
 $("#offerFormTitle").textContent=tr("edit");$("#cancelEditOffer").classList.remove("hidden");f.scrollIntoView({behavior:"smooth"});
}
async function deleteOffer(id){
 if(!confirm(tr("confirmDelete")))return;
 try{const now=nowISO();await updateDoc(doc(db,"offers",id),{visibility:"deleted",deletedAt:now,updatedAt:now});notify(tr("saved"));await loadMyOffers();await loadOffers();}catch(e){notify(tr("failed")+e.message);}
}
$("#cancelEditOffer").onclick=()=>{$("#offerForm").reset();$("#offerForm [name=offerId]").value="";$("#offerFormTitle").textContent=tr("addProduct");$("#cancelEditOffer").classList.add("hidden");};
$("#editStoreBtn").onclick=()=>{if(!myStore)return;const f=$("#storeForm");for(const k of ["name","city","address","phone","whatsapp","specialty","description","logo"])if(f.elements[k])f.elements[k].value=myStore[k]||"";[...$("#coveredModels").options].forEach(o=>o.selected=(myStore.coveredModels||[]).includes(o.value));f.elements.deliveryMorocco.checked=!!myStore.deliveryMorocco;storeEditMode=true;syncStoreSubmitLabel();$("#storeSetup").classList.remove("hidden");};
$("#closeDashboard").onclick=hideDashboard;$("#sellerBtn").onclick=openSellerArea;$("#loginBtn").onclick=async()=>user?signOut(auth):login();
$("#language").onchange=e=>{lang=e.target.value;localStorage.setItem("cheryLang",lang);applyLanguage();if(user)updateDoc(doc(db,"users",user.uid),{language:lang,updatedAt:nowISO()}).catch(console.warn);};
$("#searchBtn").onclick=renderProducts;$("#searchInput").oninput=renderProducts;$("#modelFilter").onchange=renderProducts;$("#cityFilter").onchange=renderProducts;

/* Admin tools: every write remains constrained by the active Firestore rules. */
async function logModeration(action,col,id,prev,next,reason=""){
 try{await addDoc(collection(db,"moderationLogs"),{adminUid:user.uid,action,targetCollection:col,targetId:id,previousState:String(prev||"unknown"),newState:String(next||"unknown"),reason:String(reason||"").slice(0,300),timestamp:serverTimestamp()});}catch(e){console.warn("Moderation log not written:",e);}
}
async function loadAdminTab(tab){
 adminTab=tab;$$("[data-admin-tab]").forEach(b=>b.classList.toggle("active",b.dataset.adminTab===tab));
 const box=$("#adminContent");box.textContent="...";
 try{
  let docs=[];
  if(tab==="offers"){const s=await getDocs(query(collection(db,"offers"),limit(100)));docs=s.docs.map(d=>({id:d.id,...d.data()}));}
  if(tab==="stores"){const s=await getDocs(query(collection(db,"stores"),limit(100)));docs=s.docs.map(d=>({id:d.id,...d.data()}));}
  if(tab==="users"){const s=await getDocs(query(collection(db,"users"),limit(100)));docs=s.docs.map(d=>({id:d.id,...d.data()}));}
  if(tab==="reports"){const s=await getDocs(query(collection(db,"reports"),where("status","==","pending"),limit(100)));docs=s.docs.map(d=>({id:d.id,...d.data()}));}
  if(!docs.length){box.innerHTML=`<p class="muted">${esc(tr("noItems"))}</p>`;return;}
  box.innerHTML=docs.map(x=>{
   const title=tab==="offers"?(x.titleAr||x.titleFr||x.oem||x.id):tab==="stores"?(x.name||x.id):tab==="users"?(x.displayName||x.email||x.id):(x.reason+" · "+x.targetType+" · "+x.targetId);
   const status=tab==="offers"?x.visibility:tab==="stores"?x.status:tab==="users"?x.accountStatus:x.status;
   let buttons="";
   if(tab==="offers"){
    if(x.visibility==="published")buttons+=`<button class="btn btn-outline" data-admin-action="hide_offer" data-id="${esc(x.id)}">${esc(tr("hide"))}</button>`;
    else if(x.visibility==="hidden")buttons+=`<button class="btn btn-outline" data-admin-action="restore_offer" data-id="${esc(x.id)}">${esc(tr("restore"))}</button>`;
    if(x.visibility!=="deleted")buttons+=`<button class="btn btn-outline" data-admin-action="delete_offer" data-id="${esc(x.id)}">${esc(tr("delete"))}</button>`;
   }else if(tab==="stores"){
    buttons+=`<button class="btn btn-outline" data-admin-action="${x.status==="suspended"?"restore_store":"suspend_store"}" data-id="${esc(x.id)}">${esc(x.status==="suspended"?tr("activate"):tr("suspend"))}</button>`;
    buttons+=`<button class="btn btn-outline" data-admin-action="${x.verified?"unverify_store":"verify_store"}" data-id="${esc(x.id)}">${esc(x.verified?tr("unverify"):tr("verify"))}</button>`;
   }else if(tab==="users"&&x.id!==user.uid){
    buttons+=`<button class="btn btn-outline" data-admin-action="${x.accountStatus==="suspended"?"restore_user":"suspend_user"}" data-id="${esc(x.id)}">${esc(x.accountStatus==="suspended"?tr("activate"):tr("suspend"))}</button>`;
   }else if(tab==="reports"){
    buttons+=`<button class="btn btn-outline" data-admin-action="resolve_report" data-id="${esc(x.id)}">${esc(tr("resolve"))}</button><button class="btn btn-outline" data-admin-action="dismiss_report" data-id="${esc(x.id)}">${esc(tr("dismiss"))}</button>`;
   }
   return `<div class="manage-item"><div><b>${esc(title)}</b><p>${esc(status||"")} · ${esc(x.city||x.email||"")}</p></div><div class="manage-actions">${buttons}</div></div>`;
  }).join("");
  $$("[data-admin-action]").forEach(b=>b.onclick=()=>adminAction(b.dataset.adminAction,b.dataset.id));
 }catch(e){console.error(e);box.textContent=tr("loadingError");}
}
$$("[data-admin-tab]").forEach(b=>b.addEventListener("click",()=>loadAdminTab(b.dataset.adminTab)));
async function syncOffersStoreActive(ownerUid, shouldBeActive){
 // Admin-only reconciliation. Each offer is updated through the exact Rule 1A fields.
 const snap=await getDocs(query(collection(db,"offers"),where("ownerUid","==",ownerUid)));
 for(const item of snap.docs){
  const offer=item.data();
  if(offer.storeActive===shouldBeActive)continue;
  await updateDoc(item.ref,{storeActive:shouldBeActive,updatedAt:nowISO()});
 }
}
async function adminAction(action,id){
 if(!isAdmin)return;
 if(["suspend_store","suspend_user","delete_offer"].includes(action)&&!confirm(tr("confirmSuspend")))return;
 const now=nowISO();
 try{
  if(action==="hide_offer"||action==="restore_offer"||action==="delete_offer"){
   const ref=doc(db,"offers",id),snap=await getDoc(ref);if(!snap.exists())return;
   const current=snap.data(),prev=current.visibility;
   const next=action==="hide_offer"?"hidden":action==="restore_offer"?"published":"deleted";
   let storeActive=current.storeActive===true;
   if(next==="published"){
    const [storeSnap,userSnap]=await Promise.all([getDoc(doc(db,"stores",current.ownerUid)),getDoc(doc(db,"users",current.ownerUid))]);
    storeActive=storeSnap.exists()&&storeSnap.data().status==="active"&&userSnap.exists()&&userSnap.data().accountStatus==="active";
   }
   const patch={visibility:next,storeActive,hiddenBy:next==="published"?null:user.uid,hiddenReason:next==="published"?null:(next==="hidden"?"Hidden by admin":null),deletedAt:next==="deleted"?now:null,updatedAt:now};
   await updateDoc(ref,patch);await logModeration(action,"offers",id,prev,next);
  }else if(action==="suspend_store"||action==="restore_store"||action==="verify_store"||action==="unverify_store"){
   const ref=doc(db,"stores",id),snap=await getDoc(ref);if(!snap.exists())return;
   const d=snap.data(),patch={updatedAt:now};
   if(action==="suspend_store"||action==="restore_store"){
    patch.status=action==="suspend_store"?"suspended":"active";
    await updateDoc(ref,patch);
    let active=patch.status==="active";
    if(active){const u=await getDoc(doc(db,"users",id));active=u.exists()&&u.data().accountStatus==="active";}
    await syncOffersStoreActive(id,active);
   }else{
    patch.verified=action==="verify_store";
    await updateDoc(ref,patch);
   }
   await logModeration(action,"stores",id,d.status||String(d.verified),patch.status||String(patch.verified));
  }else if(action==="suspend_user"||action==="restore_user"){
   const ref=doc(db,"users",id),snap=await getDoc(ref);if(!snap.exists())return;
   const prev=snap.data().accountStatus,next=action==="suspend_user"?"suspended":"active";
   await updateDoc(ref,{accountStatus:next,updatedAt:now});
   const storeRef=doc(db,"stores",id),storeSnap=await getDoc(storeRef);
   if(next==="suspended"&&storeSnap.exists()&&storeSnap.data().status==="active"){
    await updateDoc(storeRef,{status:"suspended",updatedAt:now});
    await logModeration("suspend_store","stores",id,"active","suspended","Account suspended by admin");
   }
   // Restoring a user does not automatically restore a previously suspended store.
   // The Admin must explicitly restore the store, preserving independent moderation decisions.
   const active=next==="active"&&storeSnap.exists()&&storeSnap.data().status==="active";
   await syncOffersStoreActive(id,active);
   await logModeration(action,"users",id,prev,next);
  }else if(action==="resolve_report"||action==="dismiss_report"){
   const ref=doc(db,"reports",id),snap=await getDoc(ref);if(!snap.exists())return;
   const next=action==="resolve_report"?"resolved":"dismissed";
   await updateDoc(ref,{status:next,resolvedAt:now,adminNote:"Reviewed by admin"});await logModeration(action,"reports",id,"pending",next);
  }
  notify(tr("saved"));await loadAdminTab(adminTab);await loadOffers();await loadStores();
 }catch(e){console.error(e);notify(tr("failed")+e.message);}
}
onAuthStateChanged(auth,async u=>{
 user=u;isAdmin=false;myStore=null;
 if(u){
  try{await ensureProfile(u);}catch(e){console.error("Profile creation failed",e);notify("User profile: "+e.message);}
  isAdmin=await adminCheck(u);
 }
 $("#loginBtn").textContent=user?tr("logout"):tr("login");
 if(!user)hideDashboard();
});
fillStaticSelects();applyLanguage();loadStores();loadOffers();
if("serviceWorker" in navigator){
 window.addEventListener("load",()=>navigator.serviceWorker.register("./sw.js").catch(e=>console.warn("Service worker registration failed",e)));
}
