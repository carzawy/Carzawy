
import { renderHeader } from "../components/header.js";
import { initializeLanguage, getLanguage } from "../core/language.js";
import { initializeTheme } from "../core/theme.js";


/* =========================================
   HOME PAGE TRANSLATIONS
========================================= */

const homeTranslations = {
  en: {
    heroEyebrow: "YOUR AUTOMOTIVE DESTINATION",
    heroTitle: "Everything about Cars",
    heroSecondTitle: "All in One Place.",
    heroDescription: "Discover new cars, explore the used car market, find spare parts and connect with trusted automotive services.",
    exploreCars: "Explore Cars",
    browseUsed: "Browse Used Cars",
    floatingTitle: "Your Cars Journey",
    floatingSubtitle: "Starts with Carzawy",

    searchEyebrow: "FIND YOUR NEXT CAR",
    searchTitle: "Search Cars",
    brandLabel: "Brand",
    allBrands: "All Brands",
    modelLabel: "Model",
    selectBrandFirst: "Select Brand First",
    allModels: "All Models",
    loadingModels: "Loading Models...",
    noModels: "No Models Available",
    conditionLabel: "Condition",
    allConditions: "All Conditions",
    newCars: "New Cars",
    usedCars: "Used Cars",
    searchButton: "Search Cars",

    brandsEyebrow: "EXPLORE BY BRAND",
    brandsTitle: "Popular Car Brands",
    brandsDescription: "Explore cars from the world's leading manufacturers.",
    viewAll: "View All",

    newEyebrow: "THE LATEST MODELS",
    newTitle: "Explore New Cars",
    newDescription: "Discover specifications and prices of the latest models.",
    newBadge: "NEW",
    startingFrom: "Starting from",

    usedEyebrow: "THE MARKETPLACE",
    usedTitle: "Find the Right Used Car for You",
    usedDescription: "Explore listings from individual sellers and trusted dealerships.",
    browseMarketplace: "Explore Marketplace",

    partsEyebrow: "WE HELP YOU FIND IT",
    partsTitle: "Looking for a Spare Part?",
    partsDescription: "Tell us what you need and get a quote for the part and delivery.",
    requestPart: "Request a Spare Part",

    servicesEyebrow: "KEEP YOUR CAR AT ITS BEST",
    servicesTitle: "Automotive Services",
    servicesDescription: "Everything you need to take care of your car.",
    maintenance: "Maintenance",
    maintenanceDesc: "Find automotive maintenance services.",
    repair: "Repair Centers",
    repairDesc: "Connect with professional repair centers.",
    inspection: "Car Inspection",
    inspectionDesc: "Get help inspecting your next car.",

    footerDescription: "Your trusted destination for everything automotive.",
    quickLinks: "Quick Links",
    homeLink: "Home",
    newCarsLink: "New Cars",
    usedCarsLink: "Used Cars",
    ourServices: "Our Services",
    sparePartsLink: "Spare Parts",
    servicesLink: "Car Services",
    newsLink: "Automotive News",
    account: "Account",
    signInLink: "Sign In",
    createAccountLink: "Create Account",
    rights: "All rights reserved."
  },

  ar: {
    heroEyebrow: "وجهتك المتكاملة لكل ما يخص السيارات",
    heroTitle: "كل ما يتعلق بالسيارات",
    heroSecondTitle: "في مكان واحد.",
    heroDescription: "اكتشف السيارات الجديدة، وتصفح سوق السيارات المستعملة، وابحث عن قطع الغيار، وتواصل مع مراكز خدمات السيارات.",
    exploreCars: "اكتشف السيارات",
    browseUsed: "تصفح السيارات المستعملة",
    floatingTitle: "رحلتك مع السيارات",
    floatingSubtitle: "تبدأ من كارزاوي",

    searchEyebrow: "اعثر على سيارتك القادمة",
    searchTitle: "ابحث عن سيارة",
    brandLabel: "الماركة",
    allBrands: "كل الماركات",
    modelLabel: "الموديل",
    selectBrandFirst: "اختر الماركة أولاً",
    allModels: "كل الموديلات",
    loadingModels: "جاري تحميل الموديلات...",
    noModels: "لا توجد موديلات متاحة",
    conditionLabel: "حالة السيارة",
    allConditions: "كل الحالات",
    newCars: "سيارات جديدة",
    usedCars: "سيارات مستعملة",
    searchButton: "ابحث عن سيارة",

    brandsEyebrow: "اكتشف حسب الماركة",
    brandsTitle: "أشهر ماركات السيارات",
    brandsDescription: "اكتشف السيارات من أشهر الشركات العالمية.",
    viewAll: "عرض الكل",

    newEyebrow: "أحدث الموديلات",
    newTitle: "اكتشف السيارات الجديدة",
    newDescription: "تعرف على مواصفات وأسعار أحدث موديلات السيارات.",
    newBadge: "جديد",
    startingFrom: "يبدأ من",

    usedEyebrow: "سوق السيارات",
    usedTitle: "اعثر على السيارة المستعملة المناسبة لك",
    usedDescription: "تصفح إعلانات الأفراد والمعارض الموثوقة.",
    browseMarketplace: "اكتشف السوق",

    partsEyebrow: "نساعدك في العثور عليها",
    partsTitle: "بتدور على قطعة غيار؟",
    partsDescription: "حدد القطعة اللي محتاجها واحصل على عرض سعر للقطعة والتوصيل.",
    requestPart: "اطلب قطعة غيار",

    servicesEyebrow: "حافظ على سيارتك في أفضل حالة",
    servicesTitle: "خدمات السيارات",
    servicesDescription: "كل الخدمات اللي تحتاجها للعناية بسيارتك.",
    maintenance: "الصيانة",
    maintenanceDesc: "اعثر على مراكز صيانة السيارات.",
    repair: "مراكز الإصلاح",
    repairDesc: "تواصل مع مراكز إصلاح متخصصة.",
    inspection: "فحص السيارات",
    inspectionDesc: "احصل على المساعدة لفحص سيارتك القادمة.",

    footerDescription: "وجهتك الموثوقة لكل ما يخص عالم السيارات.",
    quickLinks: "روابط سريعة",
    homeLink: "الرئيسية",
    newCarsLink: "السيارات الجديدة",
    usedCarsLink: "السيارات المستعملة",
    ourServices: "خدماتنا",
    sparePartsLink: "قطع الغيار",
    servicesLink: "خدمات السيارات",
    newsLink: "أخبار السيارات",
    account: "حسابك",
    signInLink: "تسجيل الدخول",
    createAccountLink: "إنشاء حساب",
    rights: "جميع الحقوق محفوظة."
  }
};


/* =========================================
   APPLY HOME TRANSLATIONS
========================================= */

function updateText(element, value) {
  const textNode = Array.from(element.childNodes)
    .find(node => node.nodeType === Node.TEXT_NODE);

  if (textNode) {
    textNode.textContent = value;
  } else {
    element.insertBefore(
      document.createTextNode(value),
      element.firstChild
    );
  }
}

function applyHomeTranslations() {
  const language = getLanguage();
  const dictionary = homeTranslations[language] || homeTranslations.en;

  document.querySelectorAll("[data-home]").forEach(element => {
    const key = element.dataset.home;

    if (dictionary[key]) {
      updateText(element, dictionary[key]);
    }
  });

  document.title = language === "ar"
    ? "كارزاوي | وجهتك المتكاملة للسيارات"
    : "Carzawy | Your Automotive Destination";

  document.documentElement.lang = language;
  document.documentElement.dir = language === "ar" ? "rtl" : "ltr";
}

/* =========================================
   HOME SEARCH
   Brand → Model → Condition
========================================= */

function initializeHomeSearch() {
  const searchForm = document.getElementById("home-search-form");

  if (!searchForm) return;

  const brandSelect = document.getElementById("search-brand");
  const modelSelect = document.getElementById("search-model");
  const conditionSelect = document.getElementById("search-condition");

  if (!brandSelect || !modelSelect || !conditionSelect) return;

  function getTranslation(key) {
    const language = getLanguage();
    const dictionary = homeTranslations[language] || homeTranslations.en;

    return dictionary[key] || homeTranslations.en[key] || "";
  }

  function setModelPlaceholder(key) {
    modelSelect.innerHTML = "";

    const option = document.createElement("option");
    option.value = "";
    option.textContent = getTranslation(key);

    modelSelect.appendChild(option);
  }

  // Load models when a brand is selected
  brandSelect.addEventListener("change", async () => {
    const brandId = brandSelect.value;

    modelSelect.disabled = true;
    setModelPlaceholder("loadingModels");

    if (!brandId) {
      setModelPlaceholder("selectBrandFirst");
      return;
    }

    const supabase = window.supabaseClient;

    if (!supabase) {
      console.error("Carzawy: Supabase client is not available.");
      setModelPlaceholder("noModels");
      return;
    }

    try {
      const { data: models, error } = await supabase
        .from("models")
        .select("id, name, name_ar, sort_name")
        .eq("make_id", brandId)
        .eq("hidden", false)
        .order("sort_name", { ascending: true });

      if (error) throw error;

      modelSelect.innerHTML = "";

      const allModelsOption = document.createElement("option");
      allModelsOption.value = "";
      allModelsOption.textContent = getTranslation("allModels");

      modelSelect.appendChild(allModelsOption);

      if (!models || models.length === 0) {
        modelSelect.innerHTML = "";

        const emptyOption = document.createElement("option");
        emptyOption.value = "";
        emptyOption.textContent = getTranslation("noModels");

        modelSelect.appendChild(emptyOption);
        modelSelect.disabled = true;
        return;
      }

      const language = getLanguage();

      models.forEach(model => {
        const option = document.createElement("option");

        option.value = model.id;

        option.textContent = language === "ar"
          ? (model.name_ar || model.name)
          : (model.name || model.name_ar);

        modelSelect.appendChild(option);
      });

      modelSelect.disabled = false;

    } catch (error) {
      console.error("Carzawy: Failed to load models.", error);

      setModelPlaceholder("noModels");
      modelSelect.disabled = true;
    }
  });

  // Search submission
  searchForm.addEventListener("submit", event => {
    event.preventDefault();

    const brand = brandSelect.value;
    const model = modelSelect.value;
    const condition = conditionSelect.value;

    const params = new URLSearchParams();

    if (brand) params.set("brand_id", brand);

    if (model) params.set("model_id", model);

    if (condition) params.set("condition", condition);

    const query = params.toString();

    const destination = condition === "used"
      ? "/pages/marketplace/used-cars.html"
      : "/pages/cars/new-cars.html";

    window.location.href = query
      ? `${destination}?${query}`
      : destination;
  });

  // Refresh translated model placeholder on language change
  window.addEventListener("languageChanged", () => {
    if (!brandSelect.value) {
      setModelPlaceholder("selectBrandFirst");
    } else if (modelSelect.disabled) {
      setModelPlaceholder("noModels");
    } else if (modelSelect.options.length > 0) {
      modelSelect.options[0].textContent = getTranslation("allModels");
    }

    // Update currently loaded model names
    if (brandSelect.value && !modelSelect.disabled) {
      Array.from(modelSelect.options).forEach((option, index) => {
        if (index === 0 || !option.value) return;

        const selectedModel = option.value;

        // Model labels are refreshed by reloading the selected brand
        if (selectedModel) {
          brandSelect.dispatchEvent(new Event("change"));
        }
      });
    }
  });
}


/* =========================================
   FOOTER YEAR
========================================= */

function updateFooterYear() {
  const yearElement = document.getElementById("current-year");

  if (yearElement) {
    yearElement.textContent = new Date().getFullYear();
  }
}


/* =========================================
   INITIALIZE HOME PAGE
========================================= */

function initializeHomePage() {
  initializeTheme();
  initializeLanguage();

  renderHeader();

  applyHomeTranslations();

  initializeHomeSearch();
  updateFooterYear();
  initializeHomeAdLayout();

  window.addEventListener("languageChanged", () => {
    applyHomeTranslations();
  });
}


/* =========================================
   CARZAWY - DYNAMIC AD LAYOUT
========================================= */

function initializeHomeAdLayout() {
  const layout = document.getElementById("home-content-layout");

  if (!layout) return;

  const leftAd = document.getElementById("home-side-ad-left");
  const rightAd = document.getElementById("home-side-ad-right");

  function updateAdLayout() {
      layout.classList.toggle(
          "has-left-ad",
          !!leftAd && !leftAd.hidden
      );

      layout.classList.toggle(
          "has-right-ad",
          !!rightAd && !rightAd.hidden
      );
  }

  updateAdLayout();

  const observer = new MutationObserver(updateAdLayout);

  if (leftAd) {
      observer.observe(leftAd, {
          attributes: true,
          attributeFilter: ["hidden"]
      });
  }

  if (rightAd) {
      observer.observe(rightAd, {
          attributes: true,
          attributeFilter: ["hidden"]
      });
  }
}

initializeHomePage();