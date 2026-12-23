/* code only Home uses (23 Dec 2026) */

function setupAudienceTriptych() {
  const root = document.querySelector("[data-audience-triptych]");
  if (!root) return;
  const cards = Array.from(root.querySelectorAll("[data-audience-card]"));
  if (!cards.length) return;
  const section = root.closest(".audience-intro") || root;
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const audienceThemes = ["founders", "companies", "investors"];
  let sectionTop = 0;
  let sectionHeight = 1;
  let sectionScrollable = 1;
  let activeIndex = null;
  /* A card the reader opened or closed stays that way until the section has
     left the screen; only then does the scroll take the cards back. */
  let chosen = null;

  /* card height slide below 1024px (21 Dec 2026) */
  const stackedQuery = compactQuery;
  const SIZE_MS = reducedMotion ? 0 : 420;
  const sizeTimers = new Map();
  let anchorTimer = 0;
  function holdAnchor(ms) {
    document.documentElement.style.overflowAnchor = "none";
    window.clearTimeout(anchorTimer);
    anchorTimer = window.setTimeout(() => {
      document.documentElement.style.overflowAnchor = "";
    }, ms);
  }

  function sizeCards(list, change) {
    if (!SIZE_MS || !stackedQuery.matches) {
      change();
      return;
    }
    /* measure current height (21 Dec 2026) */
    const from = list.map((card) => card.getBoundingClientRect().height);
    const wasOpen = list.map((card) => card.classList.contains("is-expanded"));
    list.forEach((card) => {
      window.clearTimeout(sizeTimers.get(card));
      card.classList.remove("is-sizing", "is-closing");
      card.style.height = "";
    });
    change();
    const to = list.map((card) => card.getBoundingClientRect().height);
    const moving = list.filter((card, i) => Math.abs(to[i] - from[i]) >= 1);
    if (!moving.length) return;
    holdAnchor(SIZE_MS + 200);
    list.forEach((card, i) => {
      if (!moving.includes(card)) return;
      card.classList.toggle("is-closing", wasOpen[i] && !card.classList.contains("is-expanded"));
      card.style.height = `${from[i]}px`;
    });
    void root.offsetHeight;
    list.forEach((card, i) => {
      if (!moving.includes(card)) return;
      card.classList.add("is-sizing");
      card.style.height = `${to[i]}px`;
      sizeTimers.set(card, window.setTimeout(() => {
        card.classList.remove("is-sizing", "is-closing");
        card.style.height = "";
      }, SIZE_MS + 40));
    });
  }

  function updateBackdrop(progress) {
    if (reducedMotion) {
      setCssVar(section, "--audience-bg-x", "0px");
      setCssVar(section, "--audience-bg-y", "0px");
      setCssVar(section, "--audience-bg-sweep", "0px");
      setCssVar(section, "--audience-title-bg-x", "0px");
      setCssVar(section, "--audience-title-bg-y", "0px");
      setCssVar(section, "--audience-title-bg-sweep", "0px");
      setCssVar(section, "--audience-bg-alpha", "0.180");
      return;
    }

    const eased = progress * progress * (3 - 2 * progress);
    const wave = Math.sin(progress * Math.PI * 2);
    const bgX = (eased - 0.5) * 140;
    const bgY = wave * 26 + (eased - 0.5) * 36;
    const bgSweep = (0.5 - eased) * 96;
    setCssVar(section, "--audience-bg-x", `${bgX.toFixed(1)}px`);
    setCssVar(section, "--audience-bg-y", `${bgY.toFixed(1)}px`);
    setCssVar(section, "--audience-bg-sweep", `${bgSweep.toFixed(1)}px`);
    setCssVar(section, "--audience-title-bg-x", `${(bgX * 0.22).toFixed(1)}px`);
    setCssVar(section, "--audience-title-bg-y", `${(bgY * 0.18).toFixed(1)}px`);
    setCssVar(section, "--audience-title-bg-sweep", `${(bgSweep * 0.28).toFixed(1)}px`);
    setCssVar(section, "--audience-bg-alpha", (0.15 + Math.sin(progress * Math.PI) * 0.07).toFixed(3));
  }

  function setActiveCard(index) {
    if (index === activeIndex) return;
    activeIndex = index;
    root.classList.toggle("has-no-active", index < 0);
    cards.forEach((_, idx) => {
      root.classList.toggle(`is-active-${idx}`, idx === index);
    });
    audienceThemes.forEach((theme, idx) => {
      section.classList.toggle(`is-audience-${theme}`, idx === index);
    });

    /* smooth slide on mobile (21 Dec 2026) */
    sizeCards(cards, () => cards.forEach((card, idx) => {
      const expanded = idx === index;
      card.classList.toggle("is-expanded", expanded);
      card.classList.toggle("is-active", expanded);

      const toggle = card.querySelector("[data-audience-toggle]");
      if (toggle) toggle.setAttribute("aria-expanded", expanded ? "true" : "false");

      /* a folded card's copy and link are invisible, so they leave the Tab
         order and the accessibility tree with it; if the scroll folds the
         card the reader is in, their place moves to its own toggle rather
         than falling back to the top of the page */
      const body = card.querySelector(".preview__body");
      if (body) {
        if (!expanded && toggle && body.contains(document.activeElement)) toggle.focus({ preventScroll: true });
        body.inert = !expanded;
      }

      const label = toggle?.querySelector(".preview__toggle-label");
      if (label) label.textContent = expanded ? "show less" : "read more";
    }));

    scheduleAudienceConnectors();
    window.requestAnimationFrame(scheduleAudienceConnectors);
    window.requestAnimationFrame(markScrolling);
  }

  /* An open card's list keeps to its row and scrolls when the reader's own
     text spacing outgrows the card (the stylesheet). A box that scrolls has
     to be reachable from the keyboard - Chromium lets one take focus,
     Safari and Firefox do not - so while it really scrolls, and only then,
     it joins the Tab order, named after its card. */
  const lists = cards.map((card) => card.querySelector(".preview__list"));
  function markScrolling() {
    lists.forEach((list, idx) => {
      if (!list) return;
      const name = cards[idx].querySelector(".preview__name");
      const scrolls = !compactMode && cards[idx].classList.contains("is-expanded") && list.scrollHeight > list.clientHeight + 1;
      if (scrolls) {
        list.tabIndex = 0;
        if (name && name.id) list.setAttribute("aria-labelledby", name.id);
      } else if (list.hasAttribute("tabindex")) {
        list.removeAttribute("tabindex");
        list.removeAttribute("aria-labelledby");
      }
    });
  }

  if ("ResizeObserver" in window) {
    const watch = new ResizeObserver(() => markScrolling());
    lists.forEach((list) => {
      if (!list) return;
      watch.observe(list);
      Array.from(list.children).forEach((item) => watch.observe(item));
    });
  }

  function measure() {
    if (compactQuery.matches) return;
    const rect = section.getBoundingClientRect();
    sectionTop = (window.scrollY || 0) + rect.top;
    sectionHeight = section.offsetHeight || window.innerHeight;
    sectionScrollable = Math.max(1, sectionHeight - window.innerHeight);
  }

  /* Below 1024px there is no stage: the three cards are read one after
     another and the backdrop holds still; the scroll is not asked anything.
     Each card starts folded to its number, name and line, with a "+" that
     opens it - its copy, list and link - and closes it again, each card on
     its own (the team, 16.11: a cleaner list to browse on a phone). A tap
     anywhere on a folded card opens it too. The fold is the stylesheet's,
     keyed on .is-folding, which only this sets, so without the script the
     three stay open. Growing past 1024px hands the cards back to the
     scroll, which sets every class and attribute again from where the
     reader is - the same state a fresh load at that position would have. */
  let compactMode = null;

  function setFolded(card, open) {
    card.classList.toggle("is-expanded", open);
    const toggle = card.querySelector("[data-audience-toggle]");
    if (toggle) toggle.setAttribute("aria-expanded", open ? "true" : "false");
    const body = card.querySelector(".preview__body");
    if (body) {
      if (!open && toggle && body.contains(document.activeElement)) toggle.focus({ preventScroll: true });
      body.inert = !open;
    }
    const label = toggle?.querySelector(".preview__toggle-label");
    if (label) label.textContent = open ? "show less" : "read more";
  }

  /* A card opens downwards (the team, 10.12): its head - number, name,
     drawing and toggle - keeps its place on screen and the copy unfolds
     under it; closing it keeps the head in place too. Left alone, Chrome's
     scroll anchoring held the cards below still instead, so the second and
     third cards opened upwards, their heads pushed off the top of the
     screen. The correction runs at once and again before the next paint,
     after the browser has made its own adjustment. */
  function foldInPlace(card, open) {
    const top = card.getBoundingClientRect().top;
    const hold = () => {
      const shift = card.getBoundingClientRect().top - top;
      if (Math.abs(shift) > 0.5) window.scrollTo({ top: window.scrollY + shift, behavior: "instant" });
    };
    /* smooth slide on mobile (21 Dec 2026) */
    sizeCards([card], () => setFolded(card, open));
    hold();
    window.requestAnimationFrame(hold);
  }

  function foldAll() {
    activeIndex = null;
    chosen = null;
    root.classList.remove("has-no-active");
    root.classList.add("is-folding");
    cards.forEach((card, idx) => {
      root.classList.remove(`is-active-${idx}`);
      card.classList.remove("is-active");
      setFolded(card, false);
    });
    audienceThemes.forEach((theme) => section.classList.remove(`is-audience-${theme}`));
    ["--audience-bg-x", "--audience-bg-y", "--audience-bg-sweep", "--audience-title-bg-x", "--audience-title-bg-y", "--audience-title-bg-sweep", "--audience-bg-alpha"]
      .forEach((name) => clearCssVar(section, name));
  }

  function syncMode() {
    const compact = compactQuery.matches;
    if (compact === compactMode) return;
    compactMode = compact;
    if (compact) {
      foldAll();
      return;
    }
    root.classList.remove("is-folding");
    activeIndex = null;
    chosen = null;
    measure();
    updateFromScroll();
    scheduleAudienceConnectors();
  }

  function updateFromScroll() {
    if (compactMode) return;
    const scrollY = window.scrollY || 0;
    const vh = window.innerHeight || 1;
    if (chosen !== null) {
      if (scrollY + vh < sectionTop || scrollY > sectionTop + sectionHeight) chosen = null;
      else {
        if (!reducedMotion) updateBackdrop(clamp((scrollY - sectionTop) / sectionScrollable, 0, 1));
        return;
      }
    }

    if (reducedMotion) {
      updateBackdrop(0);
      setActiveCard(0);
      return;
    }

    const revealStart = sectionTop - vh * 0.08;
    updateBackdrop(clamp((scrollY - sectionTop) / sectionScrollable, 0, 1));

    /* Founders opens as the section comes up, with its top still 70% of
       the window down (the review, 16.10: the hero's "Choose your path"
       landed on three empty cards, and a reader had to scroll on before
       anything opened); the hand-over to the next card keeps its place. */
    if (scrollY < sectionTop - vh * 0.7) {
      setActiveCard(-1);
      return;
    }

    const progress = clamp((scrollY - revealStart) / Math.max(1, sectionScrollable * 0.9), 0, 0.999);
    setActiveCard(Math.min(cards.length - 1, Math.floor(progress * cards.length)));
  }

  let raf = 0;
  function scheduleUpdate() {
    if (raf || compactMode) return;
    raf = window.requestAnimationFrame(() => {
      raf = 0;
      updateFromScroll();
    });
  }

  cards.forEach((card) => {
    const toggle = card.querySelector("[data-audience-toggle]");
    if (!toggle) return;
    card.addEventListener("transitionend", () => {
      if (compactMode) return;
      measure();
      scheduleAudienceConnectors();
      markScrolling();
    });
    toggle.addEventListener("click", (e) => {
      e.preventDefault();
      if (compactMode) {
        foldInPlace(card, !card.classList.contains("is-expanded"));
        return;
      }
      /* show less closes the card; read more opens it */
      chosen = card.classList.contains("is-expanded") ? -1 : cards.indexOf(card);
      setActiveCard(chosen);
    });
    /* A folded card opens on a click anywhere on it, not only on its "+"
       (the review, 16.10; on a phone too, 16.11), so the reader moves
       between the three with one click each. An open card ignores clicks on its copy - a stray click
       or a text selection never folds it - and its link and toggle keep
       their own jobs. The toggle stays the keyboard's control. */
    card.addEventListener("click", (e) => {
      if (card.classList.contains("is-expanded")) return;
      if (e.target.closest("a, button")) return;
      const selection = window.getSelection && window.getSelection();
      if (selection && !selection.isCollapsed) return;
      if (compactMode) {
        foldInPlace(card, true);
        return;
      }
      chosen = cards.indexOf(card);
      setActiveCard(chosen);
    });
  });

  syncMode();
  onCompactChange(syncMode);
  measure();
  updateFromScroll();
  window.addEventListener("scroll", scheduleUpdate, { passive: true });
  window.addEventListener("resize", () => {
    measure();
    scheduleUpdate();
  }, { passive: true });
  window.addEventListener("load", () => {
    measure();
    scheduleUpdate();
  }, { once: true });
  if (document.fonts) document.fonts.ready.then(() => {
    measure();
    scheduleUpdate();
  });
}

/* Three routes on a desktop (the team, 3.12): the cards stood as tall as
   the screen, and the shorter copy of 25.11 left a gap between the
   paragraph and the list. The cards now take the height the longest of the
   three needs when open - measured on a hidden copy of each at the open
   card's width, again when the window or the fonts change - never more
   than the screen allows, and the list follows the paragraph. */
function setupRouteCardHeight() {
  const grid = document.querySelector("[data-audience-triptych]");
  if (!grid) return;
  const cards = Array.from(grid.querySelectorAll("[data-audience-card]"));
  if (!cards.length) return;
  const desktop = window.matchMedia("(min-width: 1024px)");
  const measure = () => {
    if (!desktop.matches) {
      grid.style.removeProperty("--route-card-h");
      return;
    }
    const open = grid.querySelector("[data-audience-card].is-expanded");
    const width = open ? open.getBoundingClientRect().width : 0;
    if (!width) return;
    /* the three copies go in together and are read in one layout */
    const copies = cards.map((card) => {
      const copy = card.cloneNode(true);
      copy.classList.add("is-expanded");
      copy.removeAttribute("data-audience-card");
      copy.querySelectorAll("[id]").forEach((el) => el.removeAttribute("id"));
      copy.setAttribute("aria-hidden", "true");
      copy.inert = true;
      Object.assign(copy.style, {
        position: "absolute",
        top: "0",
        left: "0",
        width: `${width}px`,
        height: "auto",
        maxHeight: "none",
        visibility: "hidden",
        transition: "none",
      });
      return copy;
    });
    copies.forEach((copy) => grid.appendChild(copy));
    const tallest = Math.max(0, ...copies.map((copy) => copy.getBoundingClientRect().height));
    copies.forEach((copy) => copy.remove());
    if (tallest) grid.style.setProperty("--route-card-h", `${Math.ceil(tallest)}px`);
  };
  let timer = 0;
  const later = () => {
    clearTimeout(timer);
    timer = setTimeout(measure, 160);
  };
  /* until the section is reached no card is open: measure once one opens,
     after the columns have finished moving (720ms). Only the cards and the
     grid are watched, and nothing is read until the columns have settled -
     reading the open card's width on every class change made each scroll
     step through the section wait for a fresh layout (3.12). */
  let measured = 0;
  const onOpen = () => {
    if (!grid.querySelector("[data-audience-card].is-expanded")) return;
    clearTimeout(timer);
    timer = setTimeout(() => {
      const open = grid.querySelector("[data-audience-card].is-expanded");
      const width = open ? Math.round(open.getBoundingClientRect().width) : 0;
      if (!width || width === measured) return;
      measure();
      measured = width;
    }, 780);
  };
  const watch = new MutationObserver(onOpen);
  [grid, ...cards].forEach((el) => watch.observe(el, { attributes: true, attributeFilter: ["class"] }));
  measure();
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(measure);
  window.addEventListener("resize", () => {
    measured = 0;
    later();
  });
  desktop.addEventListener("change", measure);
}

function setupAudienceConnectors() {
  const section = document.querySelector(".audience-intro");
  if (!section) return;
  const connectors = Array.from(section.querySelectorAll(".audience-col__connector"));
  if (!connectors.length) return;

  // The top edge of the section is the Home route: a smooth curve through
  // these points (Catmull-Rom, the same path the CSS mask and stroke draw),
  // so the connector dots land on the line and not on a notch.
  const trailPoints = [
    [0, 94], [221, 98], [432, 96], [589, 72], [746, 51],
    [917, 28], [1058, 24], [1164, 12], [1200, 10],
  ];
  const trailSegments = [];
  for (let i = 0; i < trailPoints.length - 1; i++) {
    const a = trailPoints[i - 1] || trailPoints[i];
    const b = trailPoints[i];
    const c = trailPoints[i + 1];
    const e = trailPoints[i + 2] || c;
    trailSegments.push([
      b[0], b[1],
      b[0] + (c[0] - a[0]) / 6, b[1] + (c[1] - a[1]) / 6,
      c[0] - (e[0] - b[0]) / 6, c[1] - (e[1] - b[1]) / 6,
      c[0], c[1],
    ]);
  }
  /* smooth until the section's size is known; then the route carries the
     ridge's rock (drawn into the section's edge through two custom
     properties: the cut and the line), and the dots ride the same points */
  let trailSamples = grainRoute(trailSegments, 1, 1, [], 0, 0);
  let trailRockKey = "";
  const drawRouteRock = (width, depth) => {
    const sx = width / 1200;
    const sy = depth / 160;
    const key = `${Math.round(sx * 50)}:${Math.round(sy * 50)}`;
    if (!width || !depth || key === trailRockKey) return;
    trailRockKey = key;
    trailSamples = grainRoute(trailSegments, sx, sy, [], 1300);
    const d = routeD(trailSamples);
    const svg = (body) => `url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 1200 160' preserveAspectRatio='none'>${body}</svg>`)}")`;
    section.style.setProperty("--audience-edge-top", svg(`<path d='${d} L1200 160 L0 160 Z' fill='#fff'/>`));
    section.style.setProperty("--audience-edge-top-line", svg(`<path d='${d}' stroke='#FFA86E' stroke-opacity='.95' stroke-width='1.1' fill='none' stroke-linecap='round' stroke-linejoin='round' vector-effect='non-scaling-stroke'/>`));
  };

  function cssClamp(min, preferred, max) {
    return Math.min(Math.max(preferred, min), max);
  }

  function readPx(value, fallback) {
    const parsed = parseFloat(value);
    return Number.isFinite(parsed) ? parsed : fallback;
  }

  function trailYAt(x) {
    const clampedX = clamp(x, 0, 1200);
    for (let i = 1; i < trailSamples.length; i++) {
      const [prevX, prevY] = trailSamples[i - 1];
      const [nextX, nextY] = trailSamples[i];
      if (clampedX <= nextX) {
        const t = (clampedX - prevX) / Math.max(0.001, nextX - prevX);
        return prevY + (nextY - prevY) * t;
      }
    }
    return trailSamples[trailSamples.length - 1][1];
  }

  let cachedPseudo = null;
  let cachedPseudoWidth = -1;
  function getPseudoMetrics() {
    const vw = window.innerWidth;
    if (cachedPseudo && cachedPseudoWidth === vw) return cachedPseudo;
    const pseudo = getComputedStyle(section, "::after");
    cachedPseudo = {
      cutOffset: readPx(pseudo.top, cssClamp(-180, vw * -0.1, -118)),
      cutDepth: readPx(pseudo.height, cssClamp(130, vw * 0.11, 190)),
    };
    cachedPseudoWidth = vw;
    return cachedPseudo;
  }

  /* below 1024px the connectors are short leaders between stacked cards,
     drawn by the stylesheet alone; there is no edge for them to reach */
  function update() {
    const sectionRect = section.getBoundingClientRect();
    if (!sectionRect.width) return;

    const { cutOffset, cutDepth } = getPseudoMetrics();
    drawRouteRock(sectionRect.width, cutDepth);
    if (compactQuery.matches) return;

    // Phase 1: read all connector rects
    const reads = connectors.map((connector) => connector.getBoundingClientRect());
    // Phase 2: compute + write
    connectors.forEach((connector, i) => {
      const rect = reads[i];
      const centerX = rect.left + rect.width / 2 - sectionRect.left;
      const pathX = (centerX / sectionRect.width) * 1200;
      const pathY = trailYAt(pathX);
      const lineY = sectionRect.top + cutOffset + cutDepth * (pathY / 160);
      setCssVar(connector, "--connector-top", `${(lineY - rect.top).toFixed(1)}px`);
    });
  }

  let raf = 0;
  scheduleAudienceConnectors = () => {
    if (raf) return;
    raf = window.requestAnimationFrame(() => {
      raf = 0;
      update();
    });
  };

  scheduleAudienceConnectors();
  window.addEventListener("resize", () => {
    cachedPseudoWidth = -1; // invalidate pseudo cache on viewport change
    scheduleAudienceConnectors();
  }, { passive: true });
  window.addEventListener("load", scheduleAudienceConnectors, { once: true });
  if (document.fonts) document.fonts.ready.then(scheduleAudienceConnectors);
}
