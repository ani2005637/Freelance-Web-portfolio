/* ==========================================================================
   ANIRUDH — Portfolio Interactivity
   - Live accent theme switcher synced with 3D engine
   - Astra AI 4-product interactive suite switcher
   - 3D perspective card tilt + cursor spotlight
   - Project filter bar, scroll reveal, copy email & project brief builder
   ========================================================================== */

(function () {
  "use strict";

  const EMAIL = "freelancer05075@gmail.com";

  // --- Toast Helper ---
  const toastEl = document.getElementById("toast");
  const toastText = document.getElementById("toastText");
  let toastTimer = null;

  function showToast(message) {
    if (!toastEl || !toastText) return;
    toastText.textContent = message;
    toastEl.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove("show"), 2600);
  }

  // --- Copy helper with fallback ---
  async function copyText(text, successMsg) {
    try {
      await navigator.clipboard.writeText(text);
      showToast(successMsg);
    } catch {
      const ta = document.createElement("textarea");
      ta.value = text;
      ta.style.position = "fixed";
      ta.style.opacity = "0";
      document.body.appendChild(ta);
      ta.select();
      document.execCommand("copy");
      ta.remove();
      showToast(successMsg);
    }
  }

  // --- Initialize 3D Engine ---
  if (window.Anirudh3D) {
    window.Anirudh3D.init();
  }

  // --- Sticky Header & Scroll Spy ---
  const navShell = document.getElementById("navShell");
  const navLinks = Array.from(document.querySelectorAll(".nav-links a"));
  const sections = navLinks
    .map((a) => document.querySelector(a.getAttribute("href")))
    .filter(Boolean);

  function updateNavOnScroll() {
    if (navShell) {
      navShell.classList.toggle("scrolled", window.scrollY > 36);
    }
    const y = window.scrollY + 180;
    let activeId = "";
    for (const sec of sections) {
      if (sec.offsetTop <= y) activeId = sec.id;
    }
    navLinks.forEach((a) => {
      a.classList.toggle("active", a.getAttribute("href") === `#${activeId}`);
    });
  }
  window.addEventListener("scroll", updateNavOnScroll, { passive: true });
  updateNavOnScroll();

  // --- Mobile Navigation Drawer ---
  const navToggle = document.getElementById("navToggle");
  const mobileMenu = document.getElementById("mobileMenu");
  if (navToggle && mobileMenu) {
    navToggle.addEventListener("click", () => {
      const open = mobileMenu.classList.toggle("open");
      navToggle.setAttribute("aria-expanded", String(open));
    });
    mobileMenu.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", () => {
        mobileMenu.classList.remove("open");
        navToggle.setAttribute("aria-expanded", "false");
      });
    });
  }

  // --- Hero 3D Geometry Switcher ---
  const shapeButtons = document.querySelectorAll(".shape-btn");
  shapeButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      const shape = btn.dataset.shape;
      shapeButtons.forEach((b) => b.classList.toggle("active", b === btn));
      if (window.Anirudh3D && window.Anirudh3D.hero) {
        window.Anirudh3D.hero.setShape(shape);
      }
      if (window.Anirudh3D && window.Anirudh3D.lab) {
        window.Anirudh3D.lab.setShape(shape);
      }
    });
  });

  // --- Project Filter Pills ---
  const filterButtons = document.querySelectorAll(".filter-btn");
  const projectCards = document.querySelectorAll(".project-card");
  filterButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      const filter = btn.dataset.filter;
      filterButtons.forEach((b) => b.classList.toggle("active", b === btn));
      projectCards.forEach((card) => {
        const cats = (card.dataset.category || "").split(/\s+/);
        const match = filter === "all" || cats.includes(filter);
        card.classList.toggle("hidden-project", !match);
      });
    });
  });

  // --- Astra AI Suite Interactive Tab Switcher ---
  const ASTRA_PRODUCTS = {
    flow: {
      name: "Astra Flow AI",
      badge: "Content Automation",
      url: "https://astraflow.theastraai.com",
      urlLabel: "astraflow.theastraai.com",
      desc: "AI-powered social media content generation and publishing workspace built to streamline brand scheduling and multi-channel creative output.",
    },
    quant: {
      name: "Astra Quant AI",
      badge: "Algorithmic Trading",
      url: "https://astraquantai.theastraai.com",
      urlLabel: "astraquantai.theastraai.com",
      desc: "Algorithmic Forex and crypto trading platform presenting automated strategy execution and structured real-time market workflows.",
    },
    ads: {
      name: "Astra Ads AI",
      badge: "Campaign Automation",
      url: "https://astraads.theastraai.com",
      urlLabel: "astraads.theastraai.com",
      desc: "Unified Meta and Google ad campaign automation platform designed to launch, track, and optimize paid acquisition efficiently.",
    },
    crm: {
      name: "Astra CRM",
      badge: "Sales Pipeline",
      url: "https://astracrm.theastraai.com",
      urlLabel: "astracrm.theastraai.com",
      desc: "Intelligent CRM featuring lead scoring, automated follow-ups, and clean visual pipeline management for growing teams.",
    },
  };

  const suiteTabs = document.querySelectorAll(".suite-tab");
  const suiteTitle = document.getElementById("suiteTitle");
  const suiteBadge = document.getElementById("suiteBadge");
  const suiteDesc = document.getElementById("suiteDesc");
  const suiteLink = document.getElementById("suiteLink");
  const suiteBrowserUrl = document.getElementById("suiteBrowserUrl");

  suiteTabs.forEach((tab) => {
    tab.addEventListener("click", () => {
      const key = tab.dataset.product;
      const data = ASTRA_PRODUCTS[key];
      if (!data) return;
      suiteTabs.forEach((t) => t.classList.toggle("active", t === tab));
      if (suiteTitle) suiteTitle.textContent = data.name;
      if (suiteBadge) suiteBadge.textContent = data.badge;
      if (suiteDesc) suiteDesc.textContent = data.desc;
      if (suiteLink) {
        suiteLink.href = data.url;
        suiteLink.querySelector("span").textContent = `Open ${data.name}`;
      }
      if (suiteBrowserUrl) suiteBrowserUrl.textContent = data.urlLabel;
    });
  });

  // --- Interactive 3D & UI/UX Studio Lab ---
  const swatchBtns = document.querySelectorAll(".swatch-btn");
  swatchBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      const theme = btn.dataset.theme;
      swatchBtns.forEach((b) => b.classList.toggle("active", b === btn));
      if (theme === "teal") {
        document.documentElement.removeAttribute("data-theme");
      } else {
        document.documentElement.setAttribute("data-theme", theme);
      }
      if (window.Anirudh3D) {
        window.Anirudh3D.setTheme(theme);
      }
    });
  });

  let tiltMax = 8;
  const tiltSlider = document.getElementById("tiltSlider");
  const tiltValue = document.getElementById("tiltValue");
  if (tiltSlider && tiltValue) {
    tiltSlider.addEventListener("input", () => {
      tiltMax = Number(tiltSlider.value);
      tiltValue.textContent = `${tiltMax}°`;
      document.documentElement.style.setProperty("--tilt-max", `${tiltMax}deg`);
    });
  }

  const modeButtons = document.querySelectorAll(".mode-toggle");
  const labModeLabel = document.getElementById("labModeLabel");
  modeButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      const isWire = btn.dataset.mode === "wire";
      modeButtons.forEach((b) => b.classList.toggle("active", b === btn));
      if (window.Anirudh3D && window.Anirudh3D.lab) {
        window.Anirudh3D.lab.setWireframe(isWire);
      }
      if (labModeLabel) {
        labModeLabel.textContent = isWire ? "MODE: WIREFRAME MESH" : "MODE: FRESNEL SHADED";
      }
    });
  });

  // --- Cursor Spotlight + 3D Perspective Card Tilt ---
  const finePointer = window.matchMedia("(pointer: fine)").matches;
  const glassCards = document.querySelectorAll(".glass-card");

  if (finePointer) {
    glassCards.forEach((card) => {
      const isTilt = card.classList.contains("tilt-card");
      card.addEventListener("pointermove", (e) => {
        const rect = card.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;
        card.style.setProperty("--mx", `${x}px`);
        card.style.setProperty("--my", `${y}px`);

        if (isTilt && tiltMax > 0) {
          const rx = ((y / rect.height) - 0.5) * -tiltMax;
          const ry = ((x / rect.width) - 0.5) * tiltMax;
          card.style.transform = `perspective(1000px) rotateX(${rx.toFixed(2)}deg) rotateY(${ry.toFixed(2)}deg) translateY(-2px)`;
        }
      });
      card.addEventListener("pointerleave", () => {
        if (isTilt) {
          card.style.transform = "";
        }
      });
    });
  }

  // --- Scroll Reveal Observer ---
  const revealEls = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window) {
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("in-view");
            io.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -40px 0px" }
    );
    revealEls.forEach((el) => io.observe(el));
  } else {
    revealEls.forEach((el) => el.classList.add("in-view"));
  }

  // --- Copy Email Triggers ---
  document.querySelectorAll("[data-copy-email]").forEach((btn) => {
    btn.addEventListener("click", () => {
      copyText(EMAIL, `Copied ${EMAIL}`);
    });
  });

  // --- Project Inquiry Form (Others toggle + Direct Email Delivery) ---
  const FORMSUBMIT_ENDPOINT = `https://formsubmit.co/ajax/${EMAIL}`;
  const chipToggles = document.querySelectorAll(".chip-toggle");
  const selectedServices = new Set(["Business Website"]);
  const otherServiceField = document.getElementById("otherServiceField");
  const otherServiceInput = document.getElementById("otherServiceInput");
  const formStatus = document.getElementById("formStatus");
  const submitBriefBtn = document.getElementById("submitBriefBtn");
  const submitBriefLabel = document.getElementById("submitBriefLabel");
  const formHoney = document.getElementById("formHoney");

  function syncOtherField() {
    const show = selectedServices.has("Others");
    if (otherServiceField) {
      otherServiceField.hidden = !show;
    }
    if (otherServiceInput) {
      otherServiceInput.required = show;
      if (show) {
        setTimeout(() => otherServiceInput.focus(), 60);
      }
    }
  }

  function setFormStatus(type, htmlMessage) {
    if (!formStatus) return;
    formStatus.className = `form-status ${type}`;
    formStatus.innerHTML = htmlMessage;
    formStatus.hidden = false;
  }

  function clearFormStatus() {
    if (!formStatus) return;
    formStatus.hidden = true;
    formStatus.className = "form-status";
    formStatus.innerHTML = "";
  }

  chipToggles.forEach((chip) => {
    chip.addEventListener("click", () => {
      const val = chip.dataset.service;
      if (chip.classList.toggle("selected")) {
        selectedServices.add(val);
      } else {
        selectedServices.delete(val);
      }
      if (val === "Others") {
        syncOtherField();
      }
    });
  });

  function getServicesSummary() {
    const list = [];
    selectedServices.forEach((item) => {
      if (item === "Others") {
        const custom = (otherServiceInput?.value || "").trim();
        list.push(custom ? `Others: ${custom}` : "Others");
      } else {
        list.push(item);
      }
    });
    return list.join(", ") || "General Web Project";
  }

  function buildBriefText() {
    const name = (document.getElementById("clientName")?.value || "").trim() || "Client";
    const email = (document.getElementById("clientEmail")?.value || "").trim() || "(not provided)";
    const timeline = document.getElementById("projectTimeline")?.value || "Flexible";
    const message = (document.getElementById("projectDetails")?.value || "").trim();
    const otherText = (otherServiceInput?.value || "").trim();
    const services = getServicesSummary();

    return {
      name,
      email,
      timeline,
      services,
      otherText,
      message: message || "(Please share goals, reference sites, or scope.)",
      subject: `Freelance Project Inquiry — ${services} (${name})`,
      body: [
        `Hi Anirudh,`,
        ``,
        `I'd like to discuss a project with you.`,
        ``,
        `Name: ${name}`,
        `Reply Email: ${email}`,
        `Service Needed: ${services}`,
        `Timeline: ${timeline}`,
        ``,
        `Project Details:`,
        message || "(Please share goals, reference sites, or scope.)",
      ].join("\n"),
    };
  }

  const inquiryForm = document.getElementById("inquiryForm");
  if (inquiryForm) {
    inquiryForm.addEventListener("submit", async (e) => {
      e.preventDefault();
      clearFormStatus();

      // Anti-spam check
      if (formHoney && formHoney.value) return;

      // Validate custom "Others" input if selected
      if (selectedServices.has("Others") && !(otherServiceInput?.value || "").trim()) {
        otherServiceInput?.focus();
        setFormStatus("error", "Please tell me what you need in the <strong>Others</strong> field before sending.");
        return;
      }

      const brief = buildBriefText();
      const mailtoUrl = `mailto:${EMAIL}?subject=${encodeURIComponent(brief.subject)}&body=${encodeURIComponent(brief.body)}`;

      if (submitBriefBtn) submitBriefBtn.disabled = true;
      if (submitBriefLabel) submitBriefLabel.textContent = "Sending...";

      try {
        const res = await fetch(FORMSUBMIT_ENDPOINT, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Accept: "application/json",
          },
          body: JSON.stringify({
            _subject: brief.subject,
            _replyto: brief.email,
            _template: "table",
            _captcha: "false",
            Name: brief.name,
            Email: brief.email,
            "Service Needed": brief.services,
            ...(brief.otherText ? { "Other Request": brief.otherText } : {}),
            "Target Timeline": brief.timeline,
            "Project Details": brief.message,
          }),
        });

        const data = await res.json().catch(() => ({}));
        if (!res.ok || data.success === "false" || data.success === false) {
          throw new Error(data.message || "Unable to send right now.");
        }

        setFormStatus(
          "success",
          `<strong>Project brief sent!</strong> Thanks, ${brief.name.replace(/[<>&]/g, "")} — your request has been delivered to <strong>${EMAIL}</strong>. I’ll reply soon.`
        );
        showToast("Project brief sent to Anirudh!");
        inquiryForm.reset();
        selectedServices.clear();
        selectedServices.add("Business Website");
        chipToggles.forEach((chip) => {
          chip.classList.toggle("selected", chip.dataset.service === "Business Website");
        });
        syncOtherField();
      } catch (err) {
        const rawMsg = (err && err.message) ? err.message : "";
        const isActivationHint = /activat/i.test(rawMsg);
        if (isActivationHint) {
          setFormStatus(
            "error",
            `One-time setup needed: please check <strong>${EMAIL}</strong> and click the <strong>Activate Form</strong> link from FormSubmit. Meanwhile, <a href="${mailtoUrl}">open in your email app</a> or click <strong>Copy Brief Text</strong>.`
          );
        } else {
          setFormStatus(
            "error",
            `Direct send couldn’t connect right now. You can <a href="${mailtoUrl}">open your email app with this brief</a> or click <strong>Copy Brief Text</strong> to send to ${EMAIL}.`
          );
        }
        showToast("Use the email link or Copy Brief fallback");
      } finally {
        if (submitBriefBtn) submitBriefBtn.disabled = false;
        if (submitBriefLabel) submitBriefLabel.textContent = "Send Project Brief";
      }
    });
  }

  const copyBriefBtn = document.getElementById("copyBriefBtn");
  if (copyBriefBtn) {
    copyBriefBtn.addEventListener("click", () => {
      const brief = buildBriefText();
      const full = `To: ${EMAIL}\nSubject: ${brief.subject}\n\n${brief.body}`;
      copyText(full, "Project brief copied — paste into Gmail anytime!");
    });
  }

  // --- Footer Year ---
  const yearEl = document.getElementById("year");
  if (yearEl) yearEl.textContent = String(new Date().getFullYear());
})();
