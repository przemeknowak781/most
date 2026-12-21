/* ===== EXPERTISE CARDS (added 21 Dec 2026) =====
   Open/close logic + icon reveal. Plain JavaScript, no libraries.
   Load it at the end of the page:  <script src="expertise-cards.js" defer></script> */
(function () {
function startExpertiseCards() {
  let alive = true;
  const listeners = [];
  const observers = [];
  const cleanupFns = [];
  const on = (target, type, fn, options) => {
    target.addEventListener(type, fn, options);
    listeners.push([target, type, fn, options]);
  };
  const RO = (...args) => {
    const o = new ResizeObserver(...args);
    observers.push(o);
    return o;
  };
  let anchorTimer = 0;
  const holdAnchor = (ms) => {
    document.documentElement.style.overflowAnchor = "none";
    window.clearTimeout(anchorTimer);
    anchorTimer = window.setTimeout(() => {
      document.documentElement.style.overflowAnchor = "";
    }, ms);
  };
  function setCssVar(el, name, value) {
    if (!el || el.style.getPropertyValue(name) === value) return;
    el.style.setProperty(name, value);
  }

  function setupExpertiseCatalogue() {
    const list = document.querySelector("[data-hx-catalogue]");
    const panel = list && list.querySelector(".hx-panel");
    if (!list || !panel) return;
    const cards = Array.from(list.querySelectorAll("[data-hx-card]"));
    const n = cards.length;
    const ctas = cards.map((card) => card.querySelector(".home-expertise__cta"));
    const names = cards.map((card) => card.querySelector(".home-expertise__name").textContent);
    const lists = cards.map((card) => card.querySelector(".hx-list"));
    const inlineBoxes = cards.map((card) => card.querySelector(".hx-points"));
    const body = panel.querySelector(".hx-panel__body");
    const linkEl = panel.querySelector(".hx-panel__link");
    const titleEl = panel.querySelector("[data-hx-title]");
    const countEl = panel.querySelector("[data-hx-count]");
    const pointsEl = panel.querySelector("[data-hx-points]");
    const closeBtn = panel.querySelector(".hx-panel__close");
    const stepBtns = Array.from(panel.querySelectorAll("[data-hx-step]"));
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const DUR = reduced ? 0 : 420;
    const FADE = reduced ? 0 : 180;

    let cols = 0;
    let active = -1;
    let token = 0;
    const timers = new Set();
    const later = (fn, ms) => {
      const id = window.setTimeout(() => {
        timers.delete(id);
        if (alive) fn();
      }, ms);
      timers.add(id);
    };
    cleanupFns.push(() => timers.forEach((id) => window.clearTimeout(id)));

    const inlineMode = () => cols === 1;
    const rowOf = (i) => Math.floor(i / Math.max(1, cols));

    function readCols() {
      return getComputedStyle(list).gridTemplateColumns.split(" ").filter(Boolean).length || 1;
    }

    function placeRows() {
      cards.forEach((card, i) => {
        card.style.order = String(i * 2);
        card.classList.toggle("hx-first-row", rowOf(i) === 0);
      });
      if (active >= 0) panel.style.order = String((Math.min(n, (rowOf(active) + 1) * cols) - 1) * 2 + 1);
    }

    function placeLink() {
      if (active < 0 || inlineMode()) return;
      const c = cards[active].getBoundingClientRect();
      const p = panel.getBoundingClientRect();
      setCssVar(panel, "--hx-x", `${(c.left + c.width / 2 - p.left).toFixed(1)}px`);
    }

    function markCards() {
      list.classList.toggle("has-selection", active >= 0);
      cards.forEach((card, i) => {
        const on = i === active;
        card.classList.toggle("is-selected", on);
        ctas[i].setAttribute("aria-expanded", on ? "true" : "false");
      });
    }

    function fill(i) {
      titleEl.textContent = names[i];
      countEl.textContent = String(i + 1).padStart(2, "0");
      const copy = lists[i].cloneNode(true);
      pointsEl.replaceChildren(copy);
      pointsEl.classList.toggle("is-two-col", lists[i].children.length > 4);
      stepBtns.forEach((btn) => {
        const target = (i + Number(btn.dataset.hxStep) + n) % n;
        btn.querySelector("[data-hx-step-name]").textContent = names[target];
      });
    }

    function naturalHeight() {
      const prev = panel.style.height;
      panel.style.height = "auto";
      const h = panel.offsetHeight;
      panel.style.height = prev;
      return h;
    }

    function setPanelShown(shown) {
      panel.setAttribute("aria-hidden", shown ? "false" : "true");
      panel.inert = !shown;
    }

    /* ---- shared panel (cards in columns) ---- */
    function openPanel(i) {
      const t = ++token;
      active = i;
      placeRows();
      markCards();
      fill(i);
      setPanelShown(true);
      panel.classList.add("is-present");
      panel.style.height = "0px";
      placeLink();
      const h = naturalHeight();
      void panel.offsetHeight;
      panel.classList.add("is-open");
      panel.style.height = `${h}px`;
      later(() => {
        if (t === token) panel.style.height = "auto";
      }, DUR);
    }

    function closePanel(after) {
      const t = ++token;
      panel.style.height = `${panel.offsetHeight}px`;
      void panel.offsetHeight;
      panel.classList.remove("is-open");
      panel.style.height = "0px";
      const was = active;
      active = -1;
      markCards();
      later(() => {
        if (t !== token) return;
        panel.classList.remove("is-present");
        setPanelShown(false);
        panel.style.height = "";
        if (after) after(was);
      }, DUR);
    }

    function swapPanel(i) {
      const t = ++token;
      const from = panel.offsetHeight;
      active = i;
      markCards();
      placeLink();
      panel.style.height = `${from}px`;
      body.classList.add("is-swapping");
      later(() => {
        if (t !== token) return;
        fill(i);
        const to = naturalHeight();
        panel.style.height = `${from}px`;
        void panel.offsetHeight;
        panel.style.height = `${to}px`;
        body.classList.remove("is-swapping");
        later(() => {
          if (t === token) panel.style.height = "auto";
        }, DUR);
      }, FADE);
    }

    function selectPanel(i, refocus) {
      if (i === active) {
        closePanel();
        return;
      }
      if (active < 0) openPanel(i);
      else if (rowOf(i) === rowOf(active)) swapPanel(i);
      else {
        closePanel(() => {
          openPanel(i);
          if (refocus) refocus.focus({ preventScroll: true });
        });
      }
    }

    /* ---- inline lists (one column) ---- */
    function setInline(i, open) {
      holdAnchor(DUR + 200);
      const box = inlineBoxes[i];
      const card = cards[i];
      const h = box.scrollHeight;
      box.style.height = open ? "0px" : `${h}px`;
      void box.offsetHeight;
      card.classList.toggle("is-open", open);
      ctas[i].setAttribute("aria-expanded", open ? "true" : "false");
      box.inert = !open;
      box.style.height = open ? `${h}px` : "0px";
      later(() => {
        if (card.classList.contains("is-open") === open && open) box.style.height = "auto";
      }, DUR);
    }

    function selectInline(i) {
      if (active >= 0 && active !== i) setInline(active, false);
      const opening = active !== i;
      setInline(i, opening);
      active = opening ? i : -1;
    }

    /* ---- mode: shared panel or inline lists ---- */
    function reset() {
      token++;
      active = -1;
      markCards();
      panel.classList.remove("is-present", "is-open");
      panel.style.height = "";
      panel.style.order = "";
      setPanelShown(false);
      cards.forEach((card, i) => {
        card.classList.remove("is-open");
        inlineBoxes[i].style.height = "";
      });
    }

    function syncLayout() {
      const next = readCols();
      if (next === cols) {
        placeLink();
        return;
      }
      const wasInline = inlineMode();
      const had = active;
      cols = next;
      const inline = inlineMode();
      ctas.forEach((cta, i) => cta.setAttribute("aria-controls", inline ? inlineBoxes[i].id : panel.id));
      inlineBoxes.forEach((box) => {
        box.inert = true;
      });
      if (inline !== wasInline || had < 0) {
        reset();
        placeRows();
        return;
      }
      placeRows();
      placeLink();
    }

    ctas.forEach((cta, i) => {
      on(cta, "click", () => {
        if (inlineMode()) selectInline(i);
        else selectPanel(i);
      });
    });
    on(closeBtn, "click", () => {
      const was = active;
      if (was < 0) return;
      closePanel();
      ctas[was].focus({ preventScroll: true });
    });
    stepBtns.forEach((btn) => {
      on(btn, "click", () => {
        if (active < 0) return;
        selectPanel((active + Number(btn.dataset.hxStep) + n) % n, btn);
      });
    });
    on(list, "keydown", (e) => {
      if (e.key !== "Escape" || active < 0) return;
      const was = active;
      if (inlineMode()) selectInline(was);
      else closePanel();
      ctas[was].focus({ preventScroll: true });
    });

    syncLayout();
    setPanelShown(false);
    if ("ResizeObserver" in window) RO(() => syncLayout()).observe(list);
    else on(window, "resize", syncLayout);
  }

  /* Icon reveal: when the card list reaches the middle band of the screen,
     each icon gets is-drawing with a 180ms stagger (CSS does a left-to-right
     clip-path reveal). If the list was scrolled past, icons show at once. */
  function setupIconReveal() {
    const BAND_TOP = 0.26;
    const BAND_BOTTOM = 0.72;
    const GROUP_BEAT = 180;
    const group = document.querySelector("[data-hx-catalogue][data-draw-group]");
    if (!group) return;
    const icons = Array.from(group.querySelectorAll(".ex-icon"));
    let done = false;
    let io = null;
    const draw = (instant) => {
      if (done) return;
      done = true;
      icons.forEach((icon, i) => {
        if (instant) {
          icon.classList.add("is-drawn");
          return;
        }
        icon.style.setProperty("--draw-delay", `${i * GROUP_BEAT}ms`);
        icon.classList.add("is-drawing");
      });
      io && io.disconnect();
      window.removeEventListener("scroll", sweep);
    };
    const sweep = () => {
      const r = group.getBoundingClientRect();
      if (r.bottom < window.innerHeight * BAND_TOP) draw(r.bottom <= 0);
    };
    if (!("IntersectionObserver" in window)) {
      draw(true);
      return;
    }
    io = new IntersectionObserver(
      (entries) => entries.forEach((e) => e.isIntersecting && draw(false)),
      { rootMargin: `-${BAND_TOP * 100}% 0px -${(1 - BAND_BOTTOM) * 100}% 0px` }
    );
    observers.push(io);
    io.observe(group);
    on(window, "scroll", sweep, { passive: true });
    sweep();
  }

  setupExpertiseCatalogue();
  setupIconReveal();

  return () => {
    alive = false;
    listeners.forEach(([t, type, fn, o]) => t.removeEventListener(type, fn, o));
    observers.forEach((o) => o.disconnect());
    cleanupFns.forEach((fn) => fn());
    window.clearTimeout(anchorTimer);
    document.documentElement.style.overflowAnchor = "";
  };
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", startExpertiseCards, { once: true });
} else {
  startExpertiseCards();
}
})();
/* ===== END EXPERTISE CARDS (added 21 Dec 2026) ===== */
