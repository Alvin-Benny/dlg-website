// Development Legacy Group — site behaviour

// Formspree endpoint that delivers form submissions to DLG's inbox,
// e.g. "https://formspree.io/f/abcdwxyz". Leave empty until the form is set up.
const FORM_ENDPOINT = "https://formspree.io/f/xvkrzowe";

// Public enquiries address shown in the footer. Leave empty to hide it.
const CONTACT_EMAIL = "enquiry@developmentlegacygroup.com";

(function () {
  document.documentElement.classList.remove("no-js");

  const header = document.querySelector(".site-header");
  const toggle = document.querySelector(".nav-toggle");
  const nav = document.getElementById("site-nav");

  // Header background once the page scrolls
  const onScroll = () => header.classList.toggle("is-scrolled", window.scrollY > 40);
  onScroll();
  window.addEventListener("scroll", onScroll, { passive: true });

  // Mobile menu
  const setMenu = (open) => {
    toggle.setAttribute("aria-expanded", String(open));
    toggle.setAttribute("aria-label", open ? "Close menu" : "Open menu");
    nav.classList.toggle("is-open", open);
    document.body.style.overflow = open ? "hidden" : "";
  };
  toggle.addEventListener("click", () => setMenu(toggle.getAttribute("aria-expanded") !== "true"));
  nav.querySelectorAll("a").forEach((a) => a.addEventListener("click", () => setMenu(false)));
  document.addEventListener("keydown", (e) => { if (e.key === "Escape") setMenu(false); });

  // Skip the menu fade while resizing so it doesn't flash across the breakpoint
  let resizeTimer;
  window.addEventListener("resize", () => {
    document.documentElement.classList.add("is-resizing");
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(() => document.documentElement.classList.remove("is-resizing"), 200);
  });

  // Reveal on scroll
  const items = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          io.unobserve(entry.target);
        }
      });
    }, { rootMargin: "0px 0px -8% 0px", threshold: 0.08 });
    items.forEach((el) => io.observe(el));
  } else {
    items.forEach((el) => el.classList.add("is-visible"));
  }

  // Footer year and email
  document.getElementById("year").textContent = new Date().getFullYear();
  document.querySelectorAll(".js-email").forEach((a) => {
    if (!CONTACT_EMAIL) {
      a.closest("p").remove();
      return;
    }
    a.href = "mailto:" + CONTACT_EMAIL;
    a.textContent = CONTACT_EMAIL;
  });

  // Contact form: validates, then posts to Formspree, which emails DLG.
  const form = document.getElementById("contact-form");
  const status = form.querySelector(".form-status");
  const submitBtn = form.querySelector("button[type=submit]");

  const setStatus = (text, isError) => {
    status.textContent = text;
    status.classList.toggle("is-error", isError);
  };

  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    let valid = true;
    form.querySelectorAll("[required]").forEach((input) => {
      const ok = input.value.trim() !== "" && input.checkValidity();
      input.closest(".field").classList.toggle("is-invalid", !ok);
      if (!ok) valid = false;
    });

    if (!valid) {
      setStatus("Please complete your name, a valid email and a message.", true);
      return;
    }

    if (!FORM_ENDPOINT) {
      setStatus("Our enquiry form isn't available just yet. Please check back soon.", true);
      return;
    }

    const data = new FormData(form);
    data.append("_subject", `Website enquiry: ${data.get("enquiry")}`);

    submitBtn.disabled = true;
    setStatus("Sending…", false);

    try {
      const res = await fetch(FORM_ENDPOINT, {
        method: "POST",
        body: data,
        headers: { Accept: "application/json" },
      });
      if (!res.ok) throw new Error(res.statusText);
      form.reset();
      setStatus("Thank you — your enquiry has been sent. We'll be in touch shortly.", false);
    } catch (err) {
      setStatus("Sorry, something went wrong sending your enquiry. Please try again shortly.", true);
    } finally {
      submitBtn.disabled = false;
    }
  });
})();
