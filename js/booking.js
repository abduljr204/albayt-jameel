/* Al-Bayt Jameel — booking logic (no DOM here).
   Keeping this pure makes it easy to reuse on a backend later. */
(function () {
  const C = window.SITE_CONFIG;
  const P = C.pricing;

  function createBooking() {
    return {
      homeType: "flat",
      rooms: P.rooms.default,
      bathrooms: P.bathrooms.default,
      cleaning: "regular",
      backyard: false,
      extras: [],
      date: "",
      time: "",
      area: "",
      landmark: "",
      lat: null,
      lng: null,
      mapLink: "",
      name: "",
      phone: "",
      notes: ""
    };
  }

  function estimate(b) {
    const home = P.homeTypes[b.homeType];
    let total = home.base + b.rooms * P.perRoom + b.bathrooms * P.perBathroom;
    total *= P.cleaningTypes[b.cleaning].multiplier;
    if (b.backyard) total += P.backyard;
    for (const id of b.extras) {
      const ex = P.extras.find(e => e.id === id);
      if (ex) total += ex.price;
    }
    return Math.round(total / 5) * 5; // round to nearest 5 LYD
  }

  function mapsLink(b) {
    if (b.lat != null && b.lng != null) {
      return `https://www.google.com/maps?q=${b.lat.toFixed(6)},${b.lng.toFixed(6)}`;
    }
    return b.mapLink || "";
  }

  // Accepts Google Maps links; returns {url, lat, lng} (lat/lng may be null for short links)
  function parseMapsLink(text) {
    const s = (text || "").trim();
    if (!/^https?:\/\/([a-z0-9-]+\.)*(google\.[a-z.]+|goo\.gl|maps\.app\.goo\.gl)\//i.test(s)) return null;
    let m = s.match(/@(-?\d+\.\d+),(-?\d+\.\d+)/) ||
            s.match(/[?&](?:q|ll|query)=(-?\d+\.\d+),\s*(-?\d+\.\d+)/) ||
            s.match(/!3d(-?\d+\.\d+)!4d(-?\d+\.\d+)/);
    return { url: s, lat: m ? +m[1] : null, lng: m ? +m[2] : null };
  }

  function validPhone(p) {
    const d = (p || "").replace(/[^\d+]/g, "");
    return /^(\+?218|0)?9[1-5]\d{7}$/.test(d);
  }

  // Validation per step; returns list of error keys
  function validate(b, step) {
    const errs = [];
    if (step === 3) {
      if (!b.date || !b.time) errs.push("errDate");
      if (!b.area) errs.push("errArea");
      if (!mapsLink(b)) errs.push("errLoc");
    }
    if (step === 4) {
      if (!b.name.trim()) errs.push("errName");
      if (!validPhone(b.phone)) errs.push("errPhone");
    }
    return errs;
  }

  // "2026-12-14" -> "الاثنين 14 ديسمبر (2026-12-14)"
  function arabicDate(iso) {
    if (!iso) return "—";
    const [y, m, d] = iso.split("-").map(Number);
    try {
      const txt = new Date(y, m - 1, d).toLocaleDateString("ar-LY", { weekday: "long", day: "numeric", month: "long", numberingSystem: "latn" });
      return `${txt} (${iso})`;
    } catch { return iso; }
  }

  // WhatsApp message is always in Arabic, for the owner
  function whatsappMessage(b) {
    const home = P.homeTypes[b.homeType];
    const clean = P.cleaningTypes[b.cleaning];
    const area = C.areas.find(a => a.en === b.area);
    const extras = b.extras.map(id => P.extras.find(e => e.id === id)?.ar).filter(Boolean);
    const lines = [
      "🏠 *حجز جديد — البيت جميل*",
      "",
      `👤 الاسم: ${b.name.trim()}`,
      `📞 الهاتف: ${b.phone.trim()}`,
      "",
      `🏡 نوع البيت: ${home.ar}`,
      `🛏 الغرف: ${b.rooms}  |  🚿 الحمامات: ${b.bathrooms}`,
      `🧽 نوع التنظيف: ${clean.ar}`,
      `🌿 حوش/حديقة: ${b.backyard ? "نعم" : "لا"}`,
      `✨ إضافات: ${extras.length ? extras.join("، ") : "لا يوجد"}`,
      "",
      `📅 التاريخ: ${arabicDate(b.date)}`,
      `⏰ الوقت: ${b.time}`,
      `📍 المنطقة: ${area ? area.ar : b.area}`,
      `🏷 أقرب معلم: ${b.landmark.trim() || "—"}`,
      `🗺 الموقع: ${mapsLink(b)}`
    ];
    if (b.notes.trim()) lines.push("", `📝 ملاحظات: ${b.notes.trim()}`);
    lines.push("", `💰 السعر التقديري: ${estimate(b)} د.ل`);
    return lines.join("\n");
  }

  function whatsappUrl(b) {
    return `https://wa.me/${C.whatsapp}?text=${encodeURIComponent(whatsappMessage(b))}`;
  }

  // Hook for a future backend: saves the booking and lets the server alert the owner.
  async function submitToBackend(b) {
    if (!C.bookingEndpoint) return { skipped: true };
    const payload = { ...b, estimate: estimate(b), mapsLink: mapsLink(b), createdAt: new Date().toISOString() };
    const res = await fetch(C.bookingEndpoint, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload)
    });
    if (!res.ok) throw new Error("Booking API error " + res.status);
    return res.json().catch(() => ({}));
  }

  window.Booking = { createBooking, estimate, mapsLink, parseMapsLink, validate, whatsappMessage, whatsappUrl, submitToBackend };
})();
