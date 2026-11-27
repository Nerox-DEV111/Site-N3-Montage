/* ==========================================================================
   N3 Montage — scripts communs à toutes les pages
   ========================================================================== */

// Adresse qui reçoit les demandes du formulaire de contact (à adapter).
const CONTACT_EMAIL = "contact@n3montage.fr";

const $ = (sel, ctx = document) => ctx.querySelector(sel);
const $$ = (sel, ctx = document) => [...ctx.querySelectorAll(sel)];
const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const fmt = (n) => Math.round(n).toLocaleString("fr-FR");

/* ---------- Année du pied de page et adresse e-mail ---------- */
$$("[data-year]").forEach((el) => (el.textContent = new Date().getFullYear()));
$$("[data-email]").forEach((a) => {
  a.href = `mailto:${CONTACT_EMAIL}`;
  a.textContent = CONTACT_EMAIL;
});

/* ---------- En-tête : état au scroll + menu mobile ---------- */
const header = $(".header");
const nav = $(".nav");
const burger = $(".burger");
const toTop = $(".to-top");

function onScroll() {
  const y = window.scrollY;
  header.classList.toggle("is-scrolled", y > 24);
  toTop && toTop.classList.toggle("is-visible", y > 800);
}
window.addEventListener("scroll", onScroll, { passive: true });
onScroll();

function setMenu(open) {
  nav.classList.toggle("is-open", open);
  burger.setAttribute("aria-expanded", String(open));
  burger.setAttribute("aria-label", open ? "Fermer le menu" : "Ouvrir le menu");
}
burger.addEventListener("click", () => setMenu(!nav.classList.contains("is-open")));
document.addEventListener("keydown", (e) => e.key === "Escape" && setMenu(false));
window.addEventListener("resize", () => window.innerWidth > 960 && setMenu(false));

/* ---------- Transition douce entre les pages ---------- */
document.addEventListener("click", (e) => {
  const link = e.target.closest("a");
  if (!link || reduceMotion) return;
  if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
  if (link.target === "_blank" || link.hasAttribute("download")) return;
  const url = new URL(link.href, location.href);
  if (url.origin !== location.origin || url.protocol === "mailto:") return;
  if (url.pathname === location.pathname) return; // ancre sur la même page
  e.preventDefault();
  document.body.classList.add("is-leaving");
  setTimeout(() => (location.href = link.href), 220);
});
// Retour arrière depuis le cache du navigateur
window.addEventListener("pageshow", (e) => e.persisted && document.body.classList.remove("is-leaving"));

/* ---------- Apparition au scroll (avec cascade) ---------- */
const revealObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      const el = entry.target;
      const group = $$(":scope > .reveal", el.parentElement);
      const delay = reduceMotion ? 0 : Math.max(0, group.indexOf(el)) * 90;
      setTimeout(() => el.classList.add("is-visible"), delay);
      revealObserver.unobserve(el);
    });
  },
  { threshold: 0.12, rootMargin: "0px 0px -60px 0px" }
);
$$(".reveal, .steps, .tl-item").forEach((el) => revealObserver.observe(el));

/* ---------- Compteurs ---------- */
function animateCount(el) {
  const target = Number(el.dataset.count);
  const suffix = el.dataset.suffix || "";
  if (reduceMotion) return void (el.textContent = fmt(target) + suffix);
  const start = performance.now();
  const duration = 1600;
  const tick = (now) => {
    const t = Math.min((now - start) / duration, 1);
    el.textContent = fmt(target * (1 - Math.pow(1 - t, 4))) + suffix;
    if (t < 1) requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
}
const countObserver = new IntersectionObserver(
  (entries) =>
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      animateCount(entry.target);
      countObserver.unobserve(entry.target);
    }),
  { threshold: 0.5 }
);
$$("[data-count]").forEach((el) => countObserver.observe(el));

/* ---------- Léger effet de profondeur sur le visuel du hero ---------- */
const heroVisual = $(".hero__visual");
if (heroVisual && !reduceMotion && window.matchMedia("(pointer: fine)").matches) {
  const hero = $(".hero");
  hero.addEventListener("mousemove", (e) => {
    const x = e.clientX / window.innerWidth - 0.5;
    const y = e.clientY / window.innerHeight - 0.5;
    heroVisual.style.transform = `perspective(1000px) rotateY(${x * 8}deg) rotateX(${-y * 6}deg) translate3d(${x * 10}px, ${y * 10}px, 0)`;
  });
  hero.addEventListener("mouseleave", () => (heroVisual.style.transform = ""));
}

/* ---------- FAQ (accordéon animé) ---------- */
$$(".faq__q").forEach((btn) => {
  const panel = document.getElementById(btn.getAttribute("aria-controls"));
  btn.addEventListener("click", () => {
    const open = btn.getAttribute("aria-expanded") === "true";
    // Ferme les autres questions
    $$(".faq__q[aria-expanded='true']").forEach((other) => {
      if (other === btn) return;
      other.setAttribute("aria-expanded", "false");
      const p = document.getElementById(other.getAttribute("aria-controls"));
      p.style.height = `${p.scrollHeight}px`;
      requestAnimationFrame(() => (p.style.height = "0px"));
    });
    btn.setAttribute("aria-expanded", String(!open));
    if (open) {
      panel.style.height = `${panel.scrollHeight}px`;
      requestAnimationFrame(() => (panel.style.height = "0px"));
    } else {
      panel.style.height = `${panel.scrollHeight}px`;
      panel.addEventListener("transitionend", function done() {
        if (btn.getAttribute("aria-expanded") === "true") panel.style.height = "auto";
        panel.removeEventListener("transitionend", done);
      });
    }
  });
});

/* ---------- Configurateur (page Configurations) ---------- */
(function configurator() {
  const range = $("#budget");
  if (!range) return;
  const out = $("#budgetOut");

  const CPU = ["6 cœurs / 12 threads", "8 cœurs / 16 threads", "12 cœurs / 24 threads", "16 cœurs / 32 threads"];
  const GPU = ["8 Go, milieu de gamme", "12 Go, haut milieu de gamme", "16 Go, haut de gamme", "24 Go, très haut de gamme"];
  const RAM = ["16 Go DDR5", "32 Go DDR5", "64 Go DDR5", "96 Go DDR5"];
  const SSD = ["NVMe 1 To", "NVMe Gen4 2 To", "NVMe Gen4 4 To", "NVMe Gen5 2 To + 4 To"];
  const COOL = ["Ventirad tour silencieux", "Watercooling AIO 240 mm", "Watercooling AIO 360 mm", "Watercooling custom"];
  const PSU = ["650 W 80+ Bronze", "750 W 80+ Gold", "850 W 80+ Gold", "1000 W 80+ Platinum"];
  const LABELS = { esport: "Gaming compétitif", aaa: "Gaming AAA / 4K", stream: "Streaming", crea: "Création / montage" };
  const clamp = (v) => Math.max(0, Math.min(3, v));

  function update() {
    const budget = Number(range.value);
    const usage = $('input[name="usage"]:checked').value;
    const level = (budget - Number(range.min)) / (Number(range.max) - Number(range.min));
    const base = Math.min(3, Math.floor(level * 4));
    const tier = budget < 1150 ? "Essentiel" : budget < 2300 ? "Performance" : "Ultime";

    range.style.setProperty("--p", `${level * 100}%`);
    out.textContent = `${fmt(budget)} €`;
    $("#resTier").textContent = tier;
    $("#resPrice").textContent = `≈ ${fmt(budget)} €`;

    const heavyCpu = usage === "stream" || usage === "crea";
    const cpu = clamp(base + (heavyCpu ? 1 : 0) - (usage === "aaa" && base > 0 ? 1 : 0));
    const gpu = clamp(base + (usage === "aaa" ? 1 : 0) - (usage === "crea" && base > 1 ? 1 : 0));
    const rows = [
      ["Processeur", CPU[cpu]],
      ["Carte graphique", GPU[gpu]],
      ["Mémoire", RAM[clamp(Math.floor(level * 3) + (heavyCpu ? 1 : 0))]],
      ["Stockage", SSD[clamp(base + (usage === "crea" ? 1 : 0))]],
      ["Refroidissement", COOL[base]],
      ["Alimentation", PSU[gpu]],
    ];
    $("#resSpecs").innerHTML = rows
      .map(([k, v], i) => `<li style="--i:${i}"><span>${k}</span><span>${v}</span></li>`)
      .join("");

    const scores = {
      Game: 30 + level * 60 + (usage === "aaa" || usage === "esport" ? 8 : 0),
      Crea: 24 + level * 60 + (heavyCpu ? 14 : 0),
      Evo: 40 + level * 56,
    };
    Object.entries(scores).forEach(([k, v]) => {
      const val = Math.round(Math.min(100, v));
      $(`#bar${k}`).style.width = `${val}%`;
      $(`#val${k}`).textContent = val;
    });

    const params = new URLSearchParams({ offre: tier, usage: LABELS[usage], budget: `${fmt(budget)} €` });
    $("#resCta").href = `contact.html?${params}`;
  }

  $$('input[name="usage"]').forEach((r) => r.addEventListener("change", update));
  let raf;
  range.addEventListener("input", () => {
    cancelAnimationFrame(raf);
    raf = requestAnimationFrame(update);
  });
  update();
})();

/* ---------- Formulaire de contact ---------- */
(function contactForm() {
  const form = $("#contactForm");
  if (!form) return;
  const status = $("#formStatus");

  // Pré-remplissage depuis les pages Configurations / Services
  const params = new URLSearchParams(location.search);
  const offre = params.get("offre");
  const service = params.get("service");
  const select = $("#type");
  if (offre) select.value = `Configuration ${offre}`;
  const serviceOption = service && [...select.options].find((o) => o.dataset.service === service);
  if (serviceOption) select.value = serviceOption.value;
  if (offre && params.get("budget")) {
    $("#message").value =
      `Bonjour,\n\nJe souhaite un devis pour une configuration ${offre}` +
      (params.get("usage") ? ` orientée « ${params.get("usage")} »` : "") +
      ` avec un budget d'environ ${params.get("budget")}.\n\n`;
  }

  const rules = {
    name: (v) => v.trim().length > 1,
    email: (v) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.trim()),
    message: (v) => v.trim().length > 9,
  };

  function validateField(input) {
    const ok = rules[input.name](input.value);
    input.closest(".field").classList.toggle("is-invalid", !ok);
    input.setAttribute("aria-invalid", String(!ok));
    return ok;
  }

  Object.keys(rules).forEach((name) => {
    const input = form.elements[name];
    input.addEventListener("blur", () => input.value && validateField(input));
    input.addEventListener("input", () => input.closest(".field").classList.contains("is-invalid") && validateField(input));
  });

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const results = Object.keys(rules).map((name) => validateField(form.elements[name]));
    const consent = form.elements.consent;
    consent.closest(".check").classList.toggle("is-invalid", !consent.checked);
    const valid = results.every(Boolean) && consent.checked;

    if (!valid) {
      status.className = "form__status is-error";
      status.textContent = "Merci de vérifier les champs signalés avant d'envoyer votre demande.";
      const firstInvalid = $(".is-invalid input, .is-invalid textarea", form);
      firstInvalid && firstInvalid.focus();
      return;
    }

    const d = new FormData(form);
    const subject = `Demande de devis : ${d.get("type")}`;
    const body = [
      `Nom : ${d.get("name")}`,
      `E-mail : ${d.get("email")}`,
      `Téléphone : ${d.get("phone") || "non renseigné"}`,
      `Type de demande : ${d.get("type")}`,
      `Budget : ${d.get("budget")}`,
      "",
      d.get("message"),
    ].join("\n");
    window.location.href = `mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;

    status.className = "form__status is-success";
    status.textContent = "Merci ! Votre messagerie va s'ouvrir avec votre demande pré-remplie. Nous vous répondons sous 24 h ouvrées.";
    form.reset();
  });
})();
