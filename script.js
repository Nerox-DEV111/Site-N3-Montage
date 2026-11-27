/* ==========================================================================
   N3 Montage — interactions & animations
   ========================================================================== */

// Adresse qui reçoit les demandes du formulaire (à adapter).
const CONTACT_EMAIL = "contact@n3montage.fr";

const $ = (sel, ctx = document) => ctx.querySelector(sel);
const $$ = (sel, ctx = document) => [...ctx.querySelectorAll(sel)];
const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const finePointer = window.matchMedia("(pointer: fine)").matches;
const fmt = (n) => Math.round(n).toLocaleString("fr-FR");

/* ---------- Loader ---------- */
document.body.classList.add("is-loading");
window.addEventListener("load", () => {
  setTimeout(() => {
    $("#loader").classList.add("is-hidden");
    document.body.classList.remove("is-loading");
  }, reduceMotion ? 0 : 500);
});

$("#year").textContent = new Date().getFullYear();

/* ---------- Navigation ---------- */
const nav = $("#nav");
const burger = $("#burger");
const navLinks = $("#navLinks");
const progress = $("#scrollProgress");
const toTop = $("#toTop");
let lastY = window.scrollY;

function onScroll() {
  const y = window.scrollY;
  const max = document.documentElement.scrollHeight - window.innerHeight;
  progress.style.transform = `scaleX(${max > 0 ? y / max : 0})`;
  nav.classList.toggle("is-scrolled", y > 20);
  const menuOpen = navLinks.classList.contains("is-open");
  nav.classList.toggle("is-hidden", !menuOpen && y > lastY && y > 400);
  toTop.classList.toggle("is-visible", y > 700);
  lastY = y;
  updateTimeline();
}
window.addEventListener("scroll", onScroll, { passive: true });

function closeMenu() {
  navLinks.classList.remove("is-open");
  burger.setAttribute("aria-expanded", "false");
  burger.setAttribute("aria-label", "Ouvrir le menu");
}
burger.addEventListener("click", () => {
  const open = !navLinks.classList.contains("is-open");
  navLinks.classList.toggle("is-open", open);
  burger.setAttribute("aria-expanded", String(open));
  burger.setAttribute("aria-label", open ? "Fermer le menu" : "Ouvrir le menu");
});
$$("a", navLinks).forEach((a) => a.addEventListener("click", closeMenu));
document.addEventListener("keydown", (e) => e.key === "Escape" && closeMenu());

// Lien actif selon la section visible
const sectionObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      $$(".nav__links a:not(.btn)").forEach((a) =>
        a.classList.toggle("is-active", a.getAttribute("href") === `#${entry.target.id}`)
      );
    });
  },
  { rootMargin: "-45% 0px -50% 0px" }
);
$$("main section[id]").forEach((s) => sectionObserver.observe(s));

/* ---------- Apparition au scroll (avec effet cascade) ---------- */
const revealObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      const el = entry.target;
      const siblings = $$(":scope > .reveal", el.parentElement);
      const delay = reduceMotion ? 0 : Math.max(0, siblings.indexOf(el)) * 90;
      setTimeout(() => el.classList.add("is-visible"), delay);
      revealObserver.unobserve(el);
    });
  },
  { threshold: 0.15, rootMargin: "0px 0px -40px 0px" }
);
$$(".reveal").forEach((el) => revealObserver.observe(el));

/* ---------- Compteurs animés ---------- */
function animateCount(el) {
  const target = Number(el.dataset.count);
  const suffix = el.dataset.suffix || "";
  if (reduceMotion) { el.textContent = fmt(target) + suffix; return; }
  const duration = 1800;
  const start = performance.now();
  const tick = (now) => {
    const t = Math.min((now - start) / duration, 1);
    const eased = 1 - Math.pow(1 - t, 4);
    el.textContent = fmt(target * eased) + suffix;
    if (t < 1) requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
}
const countObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      animateCount(entry.target);
      countObserver.unobserve(entry.target);
    });
  },
  { threshold: 0.6 }
);
$$("[data-count]").forEach((el) => countObserver.observe(el));

/* ---------- Texte tapé dans le hero ---------- */
(function typing() {
  const el = $("#typed");
  const words = ["gamers", "streamers", "créateurs", "pros"];
  if (reduceMotion) return;
  let w = 0, i = words[0].length, deleting = true;
  const loop = () => {
    const word = words[w];
    i += deleting ? -1 : 1;
    el.textContent = word.slice(0, i);
    let wait = deleting ? 55 : 95;
    if (!deleting && i === word.length) { deleting = true; wait = 1900; }
    else if (deleting && i === 0) { deleting = false; w = (w + 1) % words.length; wait = 300; }
    setTimeout(loop, wait);
  };
  setTimeout(loop, 2200);
})();

/* ---------- Particules du hero ---------- */
(function particles() {
  const canvas = $("#particles");
  const ctx = canvas.getContext("2d");
  const hero = $(".hero");
  const colors = ["0,229,255", "139,92,246", "255,45,149"];
  let w, h, dpr, points = [], running = true;
  const mouse = { x: -9999, y: -9999 };

  function resize() {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    w = canvas.clientWidth;
    h = canvas.clientHeight;
    canvas.width = w * dpr;
    canvas.height = h * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const count = Math.min(90, Math.floor((w * h) / 16000));
    points = Array.from({ length: count }, () => ({
      x: Math.random() * w,
      y: Math.random() * h,
      vx: (Math.random() - 0.5) * 0.35,
      vy: (Math.random() - 0.5) * 0.35,
      r: Math.random() * 1.6 + 0.6,
      c: colors[Math.floor(Math.random() * colors.length)],
    }));
  }

  function draw() {
    ctx.clearRect(0, 0, w, h);
    for (let i = 0; i < points.length; i++) {
      const p = points[i];
      if (!reduceMotion) {
        const dx = p.x - mouse.x, dy = p.y - mouse.y;
        const dist = Math.hypot(dx, dy);
        if (dist < 120) { p.x += (dx / dist) * 1.4; p.y += (dy / dist) * 1.4; }
        p.x += p.vx; p.y += p.vy;
        if (p.x < 0 || p.x > w) p.vx *= -1;
        if (p.y < 0 || p.y > h) p.vy *= -1;
      }
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(${p.c},0.8)`;
      ctx.fill();
      for (let j = i + 1; j < points.length; j++) {
        const q = points[j];
        const d = Math.hypot(p.x - q.x, p.y - q.y);
        if (d < 130) {
          ctx.strokeStyle = `rgba(${p.c},${0.16 * (1 - d / 130)})`;
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.moveTo(p.x, p.y);
          ctx.lineTo(q.x, q.y);
          ctx.stroke();
        }
      }
    }
    if (running && !reduceMotion) requestAnimationFrame(draw);
  }

  resize();
  draw();
  window.addEventListener("resize", resize);
  hero.addEventListener("mousemove", (e) => {
    const r = canvas.getBoundingClientRect();
    mouse.x = e.clientX - r.left;
    mouse.y = e.clientY - r.top;
  });
  hero.addEventListener("mouseleave", () => { mouse.x = mouse.y = -9999; });

  // Pause quand le hero n'est plus visible (économie de batterie)
  new IntersectionObserver(([entry]) => {
    const was = running;
    running = entry.isIntersecting;
    if (running && !was && !reduceMotion) requestAnimationFrame(draw);
  }).observe(hero);
})();

/* ---------- Effets pointeur (glow, tilt, boutons magnétiques) ---------- */
if (finePointer && !reduceMotion) {
  const glow = $("#cursorGlow");
  window.addEventListener("mousemove", (e) => {
    glow.classList.add("is-active");
    glow.style.transform = `translate(${e.clientX}px, ${e.clientY}px)`;
  });
  document.addEventListener("mouseleave", () => glow.classList.remove("is-active"));

  // PC du hero qui suit la souris
  const visual = $("#heroVisual");
  $(".hero").addEventListener("mousemove", (e) => {
    const x = e.clientX / window.innerWidth - 0.5;
    const y = e.clientY / window.innerHeight - 0.5;
    visual.style.transform = `perspective(900px) rotateY(${x * 14}deg) rotateX(${-y * 10}deg)`;
  });
  $(".hero").addEventListener("mouseleave", () => { visual.style.transform = ""; });

  // Cartes 3D + halo qui suit la souris
  $$(".tilt").forEach((card) => {
    card.addEventListener("mousemove", (e) => {
      const r = card.getBoundingClientRect();
      const px = (e.clientX - r.left) / r.width;
      const py = (e.clientY - r.top) / r.height;
      card.classList.add("is-tilting");
      card.style.setProperty("--mx", `${px * 100}%`);
      card.style.setProperty("--my", `${py * 100}%`);
      card.style.transform = `perspective(800px) rotateX(${(0.5 - py) * 10}deg) rotateY(${(px - 0.5) * 10}deg) translateY(-4px)`;
    });
    card.addEventListener("mouseleave", () => {
      card.classList.remove("is-tilting");
      card.style.transform = "";
    });
  });

  // Boutons magnétiques
  $$(".magnetic").forEach((btn) => {
    btn.addEventListener("mousemove", (e) => {
      const r = btn.getBoundingClientRect();
      const x = e.clientX - r.left - r.width / 2;
      const y = e.clientY - r.top - r.height / 2;
      btn.style.transform = `translate(${x * 0.18}px, ${y * 0.3}px)`;
    });
    btn.addEventListener("mouseleave", () => { btn.style.transform = ""; });
  });
}

/* ---------- Puce FPS qui varie ---------- */
if (!reduceMotion) {
  const fps = $("#fpsChip");
  setInterval(() => { fps.textContent = 232 + Math.floor(Math.random() * 17); }, 900);
}

/* ---------- Configurateur ---------- */
(function configurator() {
  const range = $("#budget");
  const out = $("#budgetOut");
  const specs = $("#resSpecs");

  const CPU = ["6 cœurs / 12 threads", "8 cœurs / 16 threads", "12 cœurs / 24 threads", "16 cœurs / 32 threads"];
  const GPU = ["8 Go · milieu de gamme", "12 Go · haut milieu de gamme", "16 Go · haut de gamme", "24 Go · très haut de gamme"];
  const RAM = ["16 Go DDR5", "32 Go DDR5", "64 Go DDR5", "96 Go DDR5"];
  const SSD = ["NVMe 1 To", "NVMe Gen4 2 To", "NVMe Gen4 4 To", "NVMe Gen5 2 To + 4 To"];
  const COOL = ["Ventirad tour silencieux", "AIO 240 mm", "AIO 360 mm", "Watercooling custom"];
  const PSU = ["650 W 80+ Bronze", "750 W 80+ Gold", "850 W 80+ Gold", "1000 W 80+ Platinum"];
  const BONUS = {
    esport: ["Écran conseillé", "240 Hz et plus"],
    aaa: ["Résolution cible", "1440p / 4K Ultra"],
    stream: ["Bonus", "Encodage matériel + 2ᵉ SSD captures"],
    crea: ["Bonus", "Stockage rapide pour vos projets"],
  };
  const clamp = (v) => Math.max(0, Math.min(3, v));

  function update() {
    const budget = Number(range.value);
    const usage = $('input[name="usage"]:checked').value;
    const level = (budget - 700) / (4000 - 700); // 0 → 1
    const base = Math.min(3, Math.floor(level * 4));

    range.style.setProperty("--p", `${level * 100}%`);
    out.textContent = `${fmt(budget)} €`;

    const tier = budget < 1150 ? "Essentiel" : budget < 2300 ? "Performance" : "Ultime";
    $("#resTier").textContent = tier;
    $("#resPrice").textContent = `≈ ${fmt(budget)} €`;

    const cpu = clamp(base + (usage === "stream" || usage === "crea" ? 1 : 0) - (usage === "aaa" && base > 0 ? 1 : 0));
    const gpu = clamp(base + (usage === "aaa" ? 1 : 0) - (usage === "crea" && base > 1 ? 1 : 0));
    const ram = clamp(Math.floor(level * 3) + (usage === "crea" || usage === "stream" ? 1 : 0));
    const rows = [
      ["Processeur", CPU[cpu]],
      ["Carte graphique", GPU[gpu]],
      ["Mémoire", RAM[ram]],
      ["Stockage", SSD[clamp(base + (usage === "crea" ? 1 : 0))]],
      ["Refroidissement", COOL[base]],
      ["Alimentation", PSU[gpu]],
      BONUS[usage],
    ];
    specs.innerHTML = rows
      .map(([k, v], i) => `<li style="--i:${i}"><span>${k}</span><span>${v}</span></li>`)
      .join("");

    const game = 28 + level * 62 + (usage === "aaa" || usage === "esport" ? 10 : 0);
    const crea = 22 + level * 60 + (usage === "crea" || usage === "stream" ? 16 : 0);
    const evo = 38 + level * 58;
    $("#barGame").style.width = `${Math.min(100, game)}%`;
    $("#barCrea").style.width = `${Math.min(100, crea)}%`;
    $("#barEvo").style.width = `${Math.min(100, evo)}%`;

    const label = $(`input[name="usage"]:checked`).nextElementSibling.textContent.replace(/^\S+\s/, "");
    $("#resCta").dataset.prefill =
      `Bonjour, je souhaite un devis pour une config ${tier} (${label}) avec un budget d'environ ${fmt(budget)} €.`;
    $("#resCta").dataset.plan = tier;
  }

  // Ne re-déclenche l'animation des lignes que lors d'un changement d'usage
  $$('input[name="usage"]').forEach((r) => r.addEventListener("change", update));
  let raf;
  range.addEventListener("input", () => {
    cancelAnimationFrame(raf);
    raf = requestAnimationFrame(update);
  });
  update();
})();

/* ---------- Pré-remplissage du formulaire depuis les offres ---------- */
$$("[data-plan]").forEach((btn) => {
  btn.addEventListener("click", () => {
    const select = $("#project");
    select.value = `Config ${btn.dataset.plan}`;
    if (btn.dataset.prefill) {
      $("#message").value = btn.dataset.prefill;
      $("#budgetField").value = `${fmt(Number($("#budget").value))} €`;
    }
  });
});

/* ---------- Timeline : ligne qui se remplit au scroll ---------- */
const timeline = $("#timeline");
const timelineFill = $("#timelineFill");
function updateTimeline() {
  const r = timeline.getBoundingClientRect();
  const vh = window.innerHeight;
  const p = Math.min(1, Math.max(0, (vh * 0.75 - r.top) / (r.height + vh * 0.25)));
  timelineFill.style.transform = `scaleX(${p})`;
}

/* ---------- Slider des avis ---------- */
(function slider() {
  const root = $("#slider");
  const track = $("#sliderTrack");
  const slides = $$(".review", track);
  const dotsWrap = $("#sliderDots");
  let index = 0, timer;

  const perView = () => (window.innerWidth <= 640 ? 1 : window.innerWidth <= 1080 ? 2 : 3);
  const maxIndex = () => Math.max(0, slides.length - perView());

  function buildDots() {
    dotsWrap.innerHTML = "";
    for (let i = 0; i <= maxIndex(); i++) {
      const b = document.createElement("button");
      b.setAttribute("aria-label", `Aller à l'avis ${i + 1}`);
      b.addEventListener("click", () => { go(i); restart(); });
      dotsWrap.appendChild(b);
    }
  }
  function go(i) {
    const max = maxIndex();
    index = i > max ? 0 : i < 0 ? max : i;
    const gap = parseFloat(getComputedStyle(track).gap) || 0;
    const step = slides[0].getBoundingClientRect().width + gap;
    track.style.transform = `translateX(${-index * step}px)`;
    $$("button", dotsWrap).forEach((d, k) => d.classList.toggle("is-active", k === index));
  }
  function restart() {
    clearInterval(timer);
    if (!reduceMotion) timer = setInterval(() => go(index + 1), 5000);
  }

  $("#prevBtn").addEventListener("click", () => { go(index - 1); restart(); });
  $("#nextBtn").addEventListener("click", () => { go(index + 1); restart(); });
  root.addEventListener("mouseenter", () => clearInterval(timer));
  root.addEventListener("mouseleave", restart);

  // Swipe tactile
  let startX = null;
  track.addEventListener("touchstart", (e) => { startX = e.touches[0].clientX; }, { passive: true });
  track.addEventListener("touchend", (e) => {
    if (startX === null) return;
    const dx = e.changedTouches[0].clientX - startX;
    if (Math.abs(dx) > 40) { go(index + (dx < 0 ? 1 : -1)); restart(); }
    startX = null;
  });

  window.addEventListener("resize", () => { buildDots(); go(Math.min(index, maxIndex())); });
  buildDots();
  go(0);
  restart();
})();

/* ---------- FAQ : un seul élément ouvert à la fois ---------- */
$$(".faq__item").forEach((item) => {
  item.addEventListener("toggle", () => {
    if (!item.open) return;
    $$(".faq__item").forEach((other) => other !== item && (other.open = false));
  });
});

/* ---------- Formulaire de contact ---------- */
(function contactForm() {
  const form = $("#contactForm");
  const note = $("#formNote");
  $("#contactEmail").href = `mailto:${CONTACT_EMAIL}`;
  $("#contactEmail").textContent = CONTACT_EMAIL;

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    let valid = true;
    ["name", "email", "message"].forEach((id) => {
      const input = $(`#${id}`);
      const field = input.closest(".field");
      const ok = input.value.trim() !== "" && input.checkValidity();
      field.classList.remove("is-invalid");
      if (!ok) {
        void field.offsetWidth; // relance l'animation
        field.classList.add("is-invalid");
        valid = false;
      }
    });

    if (!valid) {
      note.textContent = "Merci de remplir correctement les champs en rouge.";
      note.className = "form__note is-error";
      return;
    }

    const data = new FormData(form);
    const subject = `Demande de devis — ${data.get("project")}`;
    const body =
      `Nom : ${data.get("name")}\nE-mail : ${data.get("email")}\nProjet : ${data.get("project")}\n` +
      `Budget : ${data.get("budget") || "non précisé"}\n\n${data.get("message")}`;
    window.location.href = `mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;

    note.textContent = "Merci ! Votre messagerie s'ouvre pour envoyer la demande. Réponse sous 24 h.";
    note.className = "form__note is-success";
    form.reset();
  });

  $$("input, textarea", form).forEach((el) =>
    el.addEventListener("input", () => el.closest(".field").classList.remove("is-invalid"))
  );
})();

onScroll();
