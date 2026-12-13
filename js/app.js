/* Al-Bayt Jameel — UI wiring: language, wizard, map, slider, animations. */
{
  const C = window.SITE_CONFIG;
  const P = C.pricing;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

  const store = {
    get(k) { try { return localStorage.getItem(k); } catch { return null; } },
    set(k, v) { try { localStorage.setItem(k, v); } catch { /* storage unavailable */ } }
  };

  let lang = store.get("albayt-lang") === "en" ? "en" : "ar";
  const t = k => (window.I18N[lang][k] ?? window.I18N.ar[k] ?? k);
  const nm = o => (lang === "ar" ? o.ar : o.en);

  const b = window.Booking.createBooking();
  let step = 1;
  const STEPS = 4;

  /* ---------------- Language ---------------- */
  function applyLang() {
    const root = document.documentElement;
    root.lang = lang;
    root.dir = lang === "ar" ? "rtl" : "ltr";
    document.title = lang === "ar" ? "البيت جميل لتنظيف المنازل" : "Al-Bayt Jameel Home Cleaning";
    $$("[data-i18n]").forEach(el => {
      const v = t(el.dataset.i18n);
      if (el.hasAttribute("data-html")) el.innerHTML = v; // trusted, from i18n.js only
      else el.textContent = v;
    });
    $$("[data-i18n-ph]").forEach(el => { el.placeholder = t(el.dataset.i18nPh); });
    renderAll();
  }

  $("#langBtn").addEventListener("click", () => {
    lang = lang === "ar" ? "en" : "ar";
    store.set("albayt-lang", lang);
    applyLang();
  });

  /* ---------------- Contact links from config ---------------- */
  $$("[data-tel]").forEach(a => { a.href = "tel:" + C.phoneTel; });
  $$("[data-wa]").forEach(a => { a.href = "https://wa.me/" + C.whatsapp; });
  $$("[data-phone]").forEach(el => { el.textContent = C.phoneDisplay; });
  $$("[data-gh]").forEach(a => { a.href = C.github; });
  $("#year").textContent = new Date().getFullYear();

  /* ---------------- Wizard rendering ---------------- */
  function cardHTML({ key, value, pressed, icon, title, sub, from }) {
    return `<button type="button" class="card" data-key="${key}" data-value="${value}" aria-pressed="${pressed}">
      ${icon ? `<svg><use href="#${icon}"/></svg>` : ""}
      <span>${esc(title)}</span>${sub ? `<small>${esc(sub)}</small>` : ""}${from ? `<span class="from">${esc(from)}</span>` : ""}
    </button>`;
  }

  function renderHomeTypes() {
    $("#homeTypes").innerHTML = Object.entries(P.homeTypes).map(([id, h]) => cardHTML({
      key: "homeType", value: id, pressed: b.homeType === id, icon: "i-" + h.icon, title: nm(h),
      from: `${h.base}+ ${t("currency")}`
    })).join("");
  }

  function renderCleanTypes() {
    const icons = { regular: "i-wipe", deep: "i-bubbles" };
    $("#cleanTypes").innerHTML = Object.entries(P.cleaningTypes).map(([id, c]) => cardHTML({
      key: "cleaning", value: id, pressed: b.cleaning === id, icon: icons[id] || "i-broom", title: nm(c),
      sub: t(id + "Desc")
    })).join("");
    $("#yardCards").innerHTML =
      cardHTML({ key: "backyard", value: "1", pressed: b.backyard, icon: "i-tree", title: `${t("yes")} (+${P.backyard})` }) +
      cardHTML({ key: "backyard", value: "0", pressed: !b.backyard, title: t("no") });
    $("#extras").innerHTML = P.extras.map(e =>
      `<button type="button" class="chip" data-extra="${e.id}" aria-pressed="${b.extras.includes(e.id)}">
        ${esc(nm(e))} <em>+${e.price}</em></button>`).join("");
  }

  function isoLocal(d) {
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
  }

  function renderDates() {
    const loc = lang === "ar" ? "ar-LY" : "en-GB";
    const today = new Date();
    let html = "";
    for (let i = 0; i < C.daysAhead; i++) {
      const d = new Date(today.getFullYear(), today.getMonth(), today.getDate() + i);
      const iso = isoLocal(d);
      const top = i === 0 ? t("today") : i === 1 ? t("tomorrow") : d.toLocaleDateString(loc, { weekday: "short" });
      const mon = d.toLocaleDateString(loc, { month: "short" });
      html += `<button type="button" class="date" data-date="${iso}" aria-pressed="${b.date === iso}">
        <small>${esc(top)}</small><b>${d.getDate()}</b><small>${esc(mon)}</small></button>`;
    }
    $("#dates").innerHTML = html;
    $("#times").innerHTML = C.timeSlots.map(s =>
      `<button type="button" class="chip" data-time="${s}" aria-pressed="${b.time === s}">${s}</button>`).join("");
  }

  function renderAreas() {
    const sel = $("#area");
    sel.innerHTML = `<option value="">${esc(t("chooseArea"))}</option>` +
      C.areas.map(a => `<option value="${esc(a.en)}"${b.area === a.en ? " selected" : ""}>${esc(nm(a))}</option>`).join("");
  }

  function renderSummary() {
    const h = P.homeTypes[b.homeType];
    const c = P.cleaningTypes[b.cleaning];
    const area = C.areas.find(a => a.en === b.area);
    const extras = b.extras.map(id => nm(P.extras.find(e => e.id === id))).join("، ") || t("none");
    const link = window.Booking.mapsLink(b);
    const rooms = `${b.rooms} ${b.rooms === 1 ? t("room1") : t("roomN")} · ${b.bathrooms} 🚿`;
    const rows = [
      [t("sumHome"), `${nm(h)} — ${rooms}`],
      [t("sumClean"), nm(c)],
      [t("sumYard"), b.backyard ? t("yes") : t("no")],
      [t("sumExtras"), extras],
      [t("sumWhen"), b.date && b.time ? `${b.date} · ${b.time}` : "—"],
      [t("sumWhere"), area ? nm(area) : "—"],
      [t("sumLandmark"), b.landmark.trim() || "—"]
    ];
    $("#summary").innerHTML = rows.map(([k, v]) => `<dt>${esc(k)}</dt><dd>${esc(v)}</dd>`).join("") +
      `<dt>${esc(t("sumMap"))}</dt><dd>${link ? `<a href="${esc(link)}" target="_blank" rel="noopener">📍 Google Maps</a>` : "—"}</dd>`;
  }

  function renderStepper() {
    for (const f of ["rooms", "bathrooms"]) {
      $(`#${f}Out`).textContent = b[f];
      const [minus, plus] = $$(`.stepper[data-field="${f}"] button`);
      minus.disabled = b[f] <= P[f].min;
      plus.disabled = b[f] >= P[f].max;
    }
  }

  function renderProgress() {
    $("#stepLabel").textContent = `${t("step")} ${step} ${t("of")} ${STEPS}`;
    $("#stepName").textContent = t("st" + step);
    $("#progressFill").style.width = (step / STEPS * 100) + "%";
    $$("#dots li").forEach((li, i) => li.classList.toggle("on", i < step));
    $$(".step").forEach(s => { s.hidden = +s.dataset.step !== step; });
    $("#backBtn").hidden = step === 1;
    $("#nextBtn").hidden = step === STEPS;
    $("#waBtn").hidden = step !== STEPS;
  }

  let lastPrice = null;
  function renderPrice() {
    const p = window.Booking.estimate(b);
    const el = $("#price");
    if (p !== lastPrice) {
      el.textContent = p;
      const box = el.parentElement;
      box.classList.remove("bump"); void box.offsetWidth; box.classList.add("bump");
      lastPrice = p;
    }
    $("#waBtn").href = window.Booking.whatsappUrl(b);
  }

  function renderAll() {
    renderHomeTypes(); renderCleanTypes(); renderDates(); renderAreas();
    renderStepper(); renderProgress(); renderSummary(); renderPrice();
    $("#errors").textContent = "";
  }

  /* ---------------- Wizard events ---------------- */
  $("#wizard").addEventListener("click", e => {
    const card = e.target.closest(".card");
    if (card) {
      const { key, value } = card.dataset;
      b[key] = key === "backyard" ? value === "1" : value;
      key === "homeType" ? renderHomeTypes() : renderCleanTypes();
      return update();
    }
    const ex = e.target.closest("[data-extra]");
    if (ex) {
      const id = ex.dataset.extra;
      b.extras = b.extras.includes(id) ? b.extras.filter(x => x !== id) : [...b.extras, id];
      ex.setAttribute("aria-pressed", b.extras.includes(id));
      return update();
    }
    const d = e.target.closest("[data-date]");
    if (d) {
      b.date = d.dataset.date;
      $$("#dates .date").forEach(x => x.setAttribute("aria-pressed", x === d));
      return update();
    }
    const tm = e.target.closest("[data-time]");
    if (tm) {
      b.time = tm.dataset.time;
      $$("#times .chip").forEach(x => x.setAttribute("aria-pressed", x === tm));
      return update();
    }
    const st = e.target.closest(".stepper button");
    if (st) {
      const f = st.parentElement.dataset.field;
      b[f] = Math.min(P[f].max, Math.max(P[f].min, b[f] + +st.dataset.d));
      renderStepper();
      const out = $(`#${f}Out`); out.classList.remove("bump"); void out.offsetWidth; out.classList.add("bump");
      return update();
    }
  });

  function update() { renderPrice(); renderSummary(); $("#errors").textContent = ""; }

  const bind = (id, key) => $(id).addEventListener("input", e => { b[key] = e.target.value; update(); });
  bind("#landmark", "landmark"); bind("#name", "name"); bind("#phone", "phone"); bind("#notes", "notes");
  $("#area").addEventListener("change", e => { b.area = e.target.value; update(); });

  function showErrors(errs) {
    const el = $("#errors");
    el.textContent = errs.map(t).join(" · ");
    el.classList.remove("shake"); void el.offsetWidth; el.classList.add("shake");
  }

  function goTo(n) {
    step = n;
    renderProgress();
    $("#errors").textContent = "";
    $("#wizard").scrollIntoView({ behavior: "smooth", block: "start" });
    if (step === 3) initMap();
    if (step === 4) renderSummary();
  }

  $("#nextBtn").addEventListener("click", () => {
    const errs = window.Booking.validate(b, step);
    if (errs.length) return showErrors(errs);
    goTo(step + 1);
  });
  $("#backBtn").addEventListener("click", () => goTo(step - 1));

  $("#waBtn").addEventListener("click", e => {
    const errs = window.Booking.validate(b, 4);
    if (errs.length) { e.preventDefault(); return showErrors(errs); }
    e.currentTarget.href = window.Booking.whatsappUrl(b);
    // Future backend: saves the booking and alerts the owner (no-op while bookingEndpoint is null)
    window.Booking.submitToBackend(b).catch(err => console.warn(err));
    $("#errors").textContent = "";
    $("#locStatus").textContent = "";
    setTimeout(() => { const el = $("#errors"); el.style.color = "var(--green-2)"; el.textContent = t("sent"); }, 300);
  });

  /* ---------------- Map & location ---------------- */
  let map = null, marker = null, tilesOk = false;

  function status(key, err) {
    const el = $("#locStatus");
    el.textContent = key ? t(key) : "";
    el.classList.toggle("err", !!err);
  }

  function setPin(lat, lng, fromLink) {
    b.lat = lat; b.lng = lng;
    if (!fromLink) { b.mapLink = ""; $("#mapLink").value = ""; }
    if (map && window.L) {
      const icon = L.divIcon({ className: "pin-icon", html: '<svg><use href="#i-pin"/></svg>', iconSize: [44, 44], iconAnchor: [22, 42] });
      if (marker) marker.setLatLng([lat, lng]);
      else marker = L.marker([lat, lng], { icon, draggable: true }).addTo(map)
        .on("dragend", ev => { const p = ev.target.getLatLng(); setPin(p.lat, p.lng); });
      map.setView([lat, lng], Math.max(map.getZoom(), 16));
    }
    const hint = $("#mapHint");
    hint.textContent = t("pinSet"); hint.classList.add("ok");
    status(fromLink ? "linkOk" : "pinSet");
    update();
  }

  function initMap() {
    if (map) { setTimeout(() => map.invalidateSize(), 50); return; }
    if (!window.L) { status("mapOffline", true); return; }
    map = L.map("map", { zoomControl: true, attributionControl: true }).setView(C.mapCenter, 12);
    const tiles = L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
      maxZoom: 19, attribution: "© OpenStreetMap"
    }).addTo(map);
    let tileErrors = 0;
    tiles.on("tileload", () => { tilesOk = true; });
    tiles.on("tileerror", () => {
      if (++tileErrors === 4 && !tilesOk) status("mapOffline", true);
    });
    map.on("click", ev => setPin(ev.latlng.lat, ev.latlng.lng));
    if (b.lat != null) setPin(b.lat, b.lng, !!b.mapLink);
  }

  $("#locBtn").addEventListener("click", () => {
    if (!navigator.geolocation) return status("locDenied", true);
    status("locating");
    navigator.geolocation.getCurrentPosition(
      pos => setPin(pos.coords.latitude, pos.coords.longitude),
      () => status("locDenied", true),
      { enableHighAccuracy: true, timeout: 10000, maximumAge: 60000 }
    );
  });

  $("#mapLink").addEventListener("input", e => {
    const v = e.target.value.trim();
    if (!v) { b.mapLink = ""; status(""); return update(); }
    const parsed = window.Booking.parseMapsLink(v);
    if (!parsed) { b.mapLink = ""; status("linkBad", true); return update(); }
    b.mapLink = parsed.url;
    if (parsed.lat != null) setPin(parsed.lat, parsed.lng, true);
    else { b.lat = b.lng = null; if (marker && map) { map.removeLayer(marker); marker = null; } status("linkOk"); update(); }
  });

  /* ---------------- Before / after slider ---------------- */
  const baFrame = $("#baFrame");
  $("#baRange").addEventListener("input", e => baFrame.style.setProperty("--pos", e.target.value + "%"));

  /* ---------------- Scroll animations ---------------- */
  const revealObs = new IntersectionObserver(entries => {
    entries.forEach(en => { if (en.isIntersecting) { en.target.classList.add("in"); revealObs.unobserve(en.target); } });
  }, { threshold: .15 });
  $$(".reveal").forEach(el => revealObs.observe(el));

  // Hide the floating WhatsApp button while the booking price bar is on screen
  const fab = $(".fab");
  const fabObs = new IntersectionObserver(([en]) => fab.classList.toggle("hide", en.isIntersecting), { threshold: .05 });
  fabObs.observe($("#book"));

  applyLang();
}
