/* =========================================================
   Al-Bayt Jameel — SITE CONFIG
   Edit prices, phone numbers, areas and extras here only.
   All prices are in Libyan dinars (LYD). PLACEHOLDER VALUES.
   ========================================================= */
window.SITE_CONFIG = {
  // WhatsApp number in international format, digits only (no +, no spaces)
  whatsapp: "218919004645",
  // Number shown to customers and used for tap-to-call
  phoneDisplay: "0919004645",
  phoneTel: "+218919004645",

  // Future backend: set to a URL (e.g. "https://api.example.com/bookings")
  // and every confirmed booking is POSTed there as JSON before WhatsApp opens.
  bookingEndpoint: null,

  pricing: {
    // Base price per home type
    homeTypes: {
      flat:  { base: 80,  ar: "شقة",  en: "Flat",  icon: "flat"  },
      house: { base: 120, ar: "منزل", en: "House", icon: "house" },
      villa: { base: 200, ar: "فيلا", en: "Villa", icon: "villa" }
    },
    perRoom: 15,         // added for each room
    perBathroom: 10,     // added for each bathroom
    cleaningTypes: {
      regular: { multiplier: 1.0, ar: "تنظيف عادي",  en: "Regular cleaning" },
      deep:    { multiplier: 1.6, ar: "تنظيف عميق", en: "Deep cleaning" }
    },
    backyard: 40,        // flat fee when the customer has a backyard
    extras: [
      { id: "disinfect", price: 30, ar: "تعقيم وتطهير",        en: "Disinfection & sanitizing" },
      { id: "organize",  price: 25, ar: "ترتيب وتنظيم",        en: "Tidying & organizing" },
      { id: "windows",   price: 25, ar: "تنظيف النوافذ",       en: "Window cleaning" },
      { id: "kitchen",   price: 30, ar: "مطبخ وأجهزة",         en: "Kitchen & appliances" },
      { id: "sofa",      price: 35, ar: "غسيل الكنب",          en: "Sofa washing" },
      { id: "carpets",   price: 30, ar: "غسيل السجاد",         en: "Carpet washing" }
    ],
    rooms:     { min: 1, max: 12, default: 3 },
    bathrooms: { min: 1, max: 8,  default: 2 }
  },

  timeSlots: ["08:00", "10:00", "12:00", "14:00", "16:00", "18:00"],
  daysAhead: 14,          // how many days the date picker shows

  // Map centre (Tripoli) used before the customer drops a pin
  mapCenter: [32.8872, 13.1913],

  areas: [
    { ar: "حي الأندلس",   en: "Hay Al-Andalus" },
    { ar: "قرجي",         en: "Gargaresh" },
    { ar: "جنزور",        en: "Janzour" },
    { ar: "سوق الجمعة",   en: "Souq Al-Juma" },
    { ar: "تاجوراء",      en: "Tajoura" },
    { ar: "عين زارة",     en: "Ain Zara" },
    { ar: "بن عاشور",     en: "Ben Ashour" },
    { ar: "الظهرة",       en: "Dahra" },
    { ar: "الفرناج",      en: "Fornaj" },
    { ar: "أبو سليم",     en: "Abu Salim" },
    { ar: "صلاح الدين",   en: "Salah Al-Din" },
    { ar: "النوفليين",    en: "Nofliyeen" },
    { ar: "السراج",       en: "Al-Siraj" },
    { ar: "الهضبة",       en: "Al-Hadba" },
    { ar: "المدينة",      en: "City Centre" },
    { ar: "أخرى",         en: "Other" }
  ],

  github: "https://github.com/abduljr204"
};
