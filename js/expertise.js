/* code only Our Expertise uses (23 Dec 2026) */

/* ?order=work (a preview, the review of 16.10): on Our Expertise, How We
   Work comes before Our Areas, so a reader who stops in the long areas
   list has already seen both. Moved in the markup, as the menus are; the
   page then measures again (the areas' scroll track takes its place from
   where it stands). */
function setupExpertiseOrder() {
  const root = document.documentElement;
  const areas = document.querySelector(".ex-areas");
  const work = document.querySelector(".exwork");
  if (!areas || !work) return;
  const apply = () => {
    if (root.dataset.order === "work") areas.before(work);
    else work.before(areas);
    window.dispatchEvent(new Event("resize"));
  };
  if (root.dataset.order === "work") apply();
  new MutationObserver(apply).observe(root, { attributes: true, attributeFilter: ["data-order"] });
}

/* Expertise "Our Areas": eight areas as tabs, one open at a time.

   The markup is a list of in-page links and the eight areas in order, each
   under its own drawing, so without script every area is there to read.
   This turns it into ARIA tabs: the links become the tabs (roles,
   aria-selected, a roving tabindex) and the areas their panels, and only the
   chosen one shows. The marker on the rail follows the open area. A link to
   #area-panel-N (or #area-tab-N) opens that area.

   Every drawing is one unbroken line, so a change of area is a thread: the
   open drawing winds back up along its line while the next one unwinds
   beside it, a moment behind. The first one draws itself as the section
   arrives. With reduced motion the drawings simply swap.

   On a desktop window tall enough to hold the rail and the longest area,
   and without reduced motion, the areas also follow the scroll: the rail
   and the open area pin under the bar (sticky, .is-track in the
   stylesheet) while a short track walks them from the first to the eighth,
   and the page then runs straight on into How We Work. A click, an arrow
   key or a link glides to that area's place on the track, so the tabs and
   the scroll never disagree. Everywhere else - under 1024px, where the tabs
   run across a strip, on short windows and with reduced motion - a click or
   a key only swaps the panel and nothing follows the scroll. */
function setupExpertiseAreas() {
  const section = document.querySelector(".ex-areas");
  const nav = section ? section.querySelector(".ex-areas__nav") : null;
  const list = nav ? nav.querySelector(".ex-areas__tabs") : null;
  const tabs = list ? Array.from(list.querySelectorAll(".ex-areas__tab")) : [];
  const panels = section ? Array.from(section.querySelectorAll(".ex-areas__panel")) : [];
  const body = section ? section.querySelector(".ex-areas__body") : null;
  const head = section ? section.querySelector(".ex-areas__head") : null;
  if (!list || !body || !head || !tabs.length || tabs.length !== panels.length) return;

  const dot = nav.querySelector(".ex-areas__dot");
  /* Under 1024px the strip's line is a ridge (styles.css --ex-strip-ridge:
     a 1076 x 30 profile stretched over the tab list, in a 30px band). These
     are its heights in px, one every 2 units, so the marker can stand on it
     over any tab. */
  const STRIP_RIDGE = "12.1,12.4,12.8,13.2,13.3,13.4,13.5,13.6,13.7,13.7,13.7,13.7,13.7,14,14.2,14.4,14.1,13.6,13.1,12.6,12.2,11.8,11.4,11,10.9,11.1,11.3,11.4,11.5,11.5,11.2,10.4,10,10.9,10.9,10.5,10.3,10.8,11,10.6,10.4,11.1,11.8,12.5,13.2,13.5,15.4,16,16,16.1,16.1,16.2,16.2,16.2,16.2,16.2,16.2,16.2,16.2,16.2,16,15.7,15.3,15,14.6,14.8,15,18,17.8,17.5,17.1,18.6,19.1,19.1,19.5,19.8,20.2,20.6,21.5,21.7,22.5,24.3,25,25.6,26.3,27,26.9,26.7,26.6,26.5,26.4,25.9,25.2,25.1,25.1,25,24.9,24.5,23.8,23.1,21.5,21.6,22.3,22.4,22.4,22.4,21.9,21.5,19.7,19.4,19.9,19.8,18.7,15.9,13.7,11.9,11.7,12.2,11.2,10.8,11.2,11,10.9,11,11,10.9,10.7,10.8,11.4,12.1,13.3,14.6,15.4,16.2,17.5,18.6,19,20.8,20.9,19,17.8,17.4,16.9,17.7,18.5,19.6,19.2,18.6,16.2,16.2,14.8,14,13.9,12.3,12.5,13.3,13.1,12.7,12.8,13.5,13.9,14.2,15,15.4,14.2,14.1,14.7,15.3,15.6,15.5,15.4,15.3,15.4,15.8,16.3,16.8,16.3,16,16.2,16.2,14.9,14.4,14.2,12.7,12.2,11.6,11.1,10.8,10.7,10.3,9.2,9.3,9.8,9.9,9.6,9.6,9.8,9.1,7.6,6.7,5.5,5.8,6.2,6.4,8,8.5,9,9.4,9.8,10.2,10.4,10.6,12.2,12.6,13,13.4,13.8,14.1,14.5,14.9,15.2,16,16.8,17.6,19.7,19.8,19.8,19.9,19.9,20,20.2,20.3,20.8,21.2,21.7,21.9,21.8,20.8,19.9,19.1,18.4,18,17.1,16.5,16.4,16.4,17.1,18.1,19.1,19.9,20.7,21.4,21.6,21.3,21.4,21.6,21.4,21.5,21.6,21.9,22.6,23.2,23.3,23.5,23.6,23.3,23.2,23.8,23.3,22.7,22.9,23.1,23.4,23.4,22.6,22.2,23.1,23.4,23.4,23.7,22.6,16.8,15.8,15.8,15.1,14.4,14.5,14.7,14.8,15.2,16.1,17.5,18.8,20.1,19.8,19.4,19.1,18.8,18.6,18.3,17.9,17,17.4,17.8,18.3,18.7,19,19.3,19.3,18,17.5,17.1,16.5,15.9,15.5,15.1,14.8,14.4,13.9,13.3,12.7,11.9,10.3,10.1,10.1,10,10.2,10.5,10.7,11.2,11.7,11.9,12.2,13.3,13.7,14.1,14.4,14,12.7,11.3,10.9,10.6,11.6,11.6,11.2,11.1,11.1,9.6,10,10.4,10.7,10.6,9.6,9.8,10.6,11.4,10.4,10.4,11.2,10.9,10.1,9.3,9.6,10.6,10.9,11.3,12.2,12.1,12.9,13.4,13.7,13.7,13.7,13.7,12.2,12.3,11.2,11.5,11.8,11.6,11.3,10.9,10.6,11.8,13.1,12.8,12.5,12.1,11.8,11.2,10.4,7.7,5.6,3.9,3.9,3.9,3.8,4,4.3,4.5,4.7,5.5,6.4,6.9,5.9,4.8,4.2,4.1,3.7,3,3,3.3,3.7,4,4.5,4.9,5.4,7.1,8,8.5,10.3,10.4,10.3,10.1,10,9.5,8.6,7.9,8.8,8.7,8.6,8.4,8.3,8.4,8.5,8.7,8.8,9,10.2,11.2,11.2,10.6,9.8,8.6,7.5,6.3,7.5,6.7,6.5,9.1,10,10.6,11.9,13,13,13.4,15.6,16.2,16.1,17,18.2,17.8,16.5,15.3,14.2,13.4,13.1,14.1,14.6,14.5,15.4,16.4,17.6,19.1,21.1,22.5,23.6,24,24.2,24.3,24.5,24.7,24.5,23.3,22.2,21.5,21.1,19.5,18,17.8,16.8,15,14.4,14.4,15.4,16.3,17.3,17.6,17.4,17.4,18,17.9,17.7,17.5,16.9,15.8,15.5,13.9,15.1,16.3,17.5,14.9,14.4,15,15.6,16.1,16.7,16.6,16.1,15.4,14.8,14.1,13.6,14.6,13.4,13.4,13.3,12.5,11.1,10.2,10.3,10.2,10,10.9,12,12.5,12.2,12.3,12.4".split(",").map(Number);
  const ridgeAt = (f) => {
    const x = clamp(f, 0, 1) * (STRIP_RIDGE.length - 1);
    const i = Math.min(Math.floor(x), STRIP_RIDGE.length - 2);
    return STRIP_RIDGE[i] + (STRIP_RIDGE[i + 1] - STRIP_RIDGE[i]) * (x - i);
  };
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  /* the track wants a desktop window with some height and motion; whether
     the stage really fits under the bar is measured (layout) */
  const trackQuery = window.matchMedia("(min-width: 1024px) and (min-height: 691px) and (prefers-reduced-motion: no-preference)");
  const last = tabs.length - 1;
  let index = -1;

  /* ---------- the widget ---------- */
  const titleId = section.getAttribute("aria-labelledby");
  list.setAttribute("role", "tablist");
  if (titleId) list.setAttribute("aria-labelledby", titleId);
  tabs.forEach((tab, i) => {
    const panel = panels[i];
    tab.parentElement.setAttribute("role", "presentation");
    tab.setAttribute("role", "tab");
    tab.setAttribute("aria-controls", panel.id);
    panel.setAttribute("role", "tabpanel");
    panel.setAttribute("aria-labelledby", tab.id);
    panel.tabIndex = 0;
  });

  const orient = () => list.setAttribute("aria-orientation", compactQuery.matches ? "horizontal" : "vertical");

  /* The marker sits on the rail beside the open tab: level with its middle
     on the vertical rail, over its middle on the strip. Every tab's spot is
     measured from layout at once (fonts, wrapping and resizes just change
     the answer), so a change of area only writes. */
  let spots = [];
  const measureSpots = () => {
    const box = nav.getBoundingClientRect();
    const strip = list.getBoundingClientRect();
    const across = compactQuery.matches;
    spots = tabs.map((tab) => {
      const r = tab.getBoundingClientRect();
      if (!across) return { y: Math.round(r.top - box.top + nav.scrollTop + r.height / 2) };
      const mid = r.left + r.width / 2;
      /* on the strip, the ridge's height over the tab's middle */
      return { x: Math.round(mid - box.left + nav.scrollLeft), ride: ridgeAt(strip.width ? (mid - strip.left) / strip.width : 0) };
    });
  };

  const place = (instant) => {
    const spot = spots[index];
    if (!dot || !spot) return;
    if (instant) dot.style.transition = "none";
    if ("x" in spot) {
      setCssVar(dot, "--dot-x", `${spot.x}px`);
      setCssVar(dot, "--dot-ride", `${spot.ride.toFixed(1)}px`);
    } else {
      setCssVar(dot, "--dot-y", `${spot.y}px`);
    }
    if (instant) {
      void dot.offsetWidth;
      dot.style.transition = "";
    }
  };

  /* On the strip the open tab is kept in view without moving the page:
     only the strip scrolls. */
  const bringIntoStrip = (tab) => {
    if (!compactQuery.matches) return;
    const box = nav.getBoundingClientRect();
    const r = tab.getBoundingClientRect();
    const pad = 24;
    let dx = 0;
    if (r.left < box.left + pad) dx = r.left - box.left - pad;
    else if (r.right > box.right - pad) dx = r.right - box.right + pad;
    if (dx) nav.scrollBy({ left: dx, behavior: reduceMotion.matches ? "auto" : "smooth" });
  };

  /* ---------- the drawings: one thread each ----------
     A line is wound by its dash offset (its length: nothing shows) and
     unwound to 0. Script measures each line into --len (the dash), and only
     a line that is drawn or on the move is shown (.is-live). A change starts
     every line from wherever it stands, so a quick run of changes turns the
     lines back smoothly and never leaves one half drawn. */
  const WIND_MS = 700;
  const UNWIND_MS = 1250;
  const LAG_MS = 180;
  const FIRST_MS = 1600;
  const WIND_EASE = "cubic-bezier(0.45, 0.05, 0.6, 1)";
  const UNWIND_EASE = "cubic-bezier(0.3, 0.06, 0.38, 0.94)";
  let seen = false;

  const threads = panels.map((panel) => {
    const art = panel.previousElementSibling;
    const path = art && art.classList.contains("ex-areas__art") ? art.querySelector("path") : null;
    if (!path) return null;
    let len = 0;
    try {
      len = Math.ceil(path.getTotalLength());
    } catch {}
    if (len) setCssVar(art, "--len", String(len));
    path.style.strokeDashoffset = `${len}px`;
    return { art, path, len, at: len, anim: null };
  });

  const offsetOf = (t) => {
    if (!t.anim) return t.at;
    const v = parseFloat(getComputedStyle(t.path).strokeDashoffset);
    return Number.isFinite(v) ? v : t.at;
  };

  const wind = (t, drawn, ms = 0, delay = 0, ease = UNWIND_EASE) => {
    if (!t) return;
    const to = drawn ? 0 : t.len;
    const from = offsetOf(t);
    if (t.anim) {
      t.anim.cancel();
      t.anim = null;
    }
    t.at = to;
    t.path.style.strokeDashoffset = `${to}px`;
    const move = ms > 0 && t.len > 0 && typeof t.path.animate === "function" && Math.abs(from - to) >= 1;
    t.art.classList.toggle("is-live", drawn || move);
    if (!move) return;
    const anim = t.path.animate([{ strokeDashoffset: `${from}px` }, { strokeDashoffset: `${to}px` }], {
      duration: ms * Math.max(0.3, Math.abs(to - from) / t.len),
      delay,
      easing: ease,
      fill: "backwards",
    });
    t.anim = anim;
    anim.onfinish = () => {
      if (t.anim !== anim) return;
      t.anim = null;
      if (!drawn) t.art.classList.remove("is-live");
    };
  };

  /* The open line winds up while the next unwinds beside it, a moment
     behind. A line still winding from an earlier change is put away at
     once, so a quick run of changes never shows more than the two. */
  const swap = (from, to, instant) => {
    const still = instant || reduceMotion.matches;
    threads.forEach((t, n) => {
      if (t && n !== from && n !== to && (t.anim || t.at === 0)) wind(t, false);
    });
    const out = from >= 0 && from !== to ? threads[from] : null;
    if (out) wind(out, false, still ? 0 : WIND_MS, 0, WIND_EASE);
    const next = threads[to];
    if (!seen) wind(next, false);
    else wind(next, true, still ? 0 : UNWIND_MS, out && out.anim ? LAG_MS : 0, UNWIND_EASE);
  };

  /* ---------- the track ----------
     s is how far the page has scrolled past the point where the stage pins.
     The first area holds for EDGE of a step once pinned, each of the six in
     between for a step, and the eighth for EDGE of a step before the stage
     lets go; a step is STEP of the window's height. */
  const STEP = 0.2;
  const EDGE = 0.25;
  let track = false;
  const geo = { offset: 0, step: 1, edge: 0, length: 0, slack: [] };

  const travelled = () => -section.getBoundingClientRect().top - geo.offset;
  const areaAt = (s) => clamp(Math.floor((s - geo.edge) / geo.step) + 1, 0, last);
  const spotOf = (i) => (i <= 0 ? 0 : i >= last ? geo.length : geo.edge + (i - 0.5) * geo.step);

  /* The spacer after the stage is the track plus the difference between
     the open area and the tallest, so the section keeps one height. */
  const setSpacer = () => {
    if (track) setCssVar(section, "--ex-track", `${(geo.length + (geo.slack[index] || 0)).toFixed(2)}px`);
    else clearCssVar(section, "--ex-track");
  };

  const select = (i, { instant = false } = {}) => {
    if (i === index) return;
    const from = index;
    index = i;
    tabs.forEach((tab, n) => {
      const on = n === i;
      tab.setAttribute("aria-selected", String(on));
      tab.tabIndex = on ? 0 : -1;
      panels[n].hidden = !on;
    });
    setSpacer();
    swap(from, i, instant || from < 0);
    place(instant);
  };

  /* Reads, then writes: the track's rules go on, the stage is measured with
     every area laid out, and if the tallest does not fit between the pin
     line and the foot of the window the section stays plain tabs. Where
     there is room to spare the stage pins in the middle of the space under
     the bar rather than tight under it. */
  const bar = document.querySelector(".top-nav");
  const layout = () => {
    track = false;
    clearCssVar(section, "--ex-pin");
    section.classList.toggle("is-track", trackQuery.matches);
    if (trackQuery.matches) {
      /* the layout viewport: on a tablet on its side it holds still while
         the browser's bars slide away, where innerHeight does not */
      const vh = document.documentElement.clientHeight || window.innerHeight;
      const floor = parseFloat(getComputedStyle(body).top) || 0;
      const rail = nav.getBoundingClientRect().height;
      /* the panels stand under the drawings' row (read off a drawing: the
         open panel may be mid fade-in, moved by its transform) */
      const art = threads[index] ? threads[index].art : null;
      const row = art ? art.getBoundingClientRect().height + (parseFloat(getComputedStyle(art).marginBottom) || 0) : panels[index].offsetTop;
      const heights = panels.map((panel) => Math.max(rail, row + panel.getBoundingClientRect().height));
      const tallest = Math.max(...heights);
      if (floor + tallest + 8 <= vh) {
        const under = bar ? bar.getBoundingClientRect().bottom : 0;
        const pin = Math.round(Math.max(floor, under + (vh - under - tallest) / 2));
        setCssVar(section, "--ex-pin", `${pin}px`);
        track = true;
        geo.step = clamp(Math.round(vh * STEP), 160, 300);
        geo.edge = Math.round(geo.step * EDGE);
        geo.length = 2 * geo.edge + (last - 1) * geo.step;
        geo.slack = heights.map((h) => tallest - h);
        geo.offset = head.offsetTop + head.offsetHeight + (parseFloat(getComputedStyle(head).marginBottom) || 0) - pin;
      } else {
        section.classList.remove("is-track");
      }
    }
    setSpacer();
    measureSpots();
    place(true);
  };

  /* A click, a key or a link glides to the area's place on the track; the
     area is chosen at once and held while the page travels, so the ones in
     between do not flash past. The hold ends when the page arrives, when
     the scroll stops short, or as soon as the reader scrolls themselves. */
  let hold = -1;
  let holdTimer = 0;
  let frame = 0;

  /* The scroll never moves focus on its own - except where it would lose
     it: an area the reader is in (its panel, or anything in it) hides as
     the page walks on, and focus would fall back to the top of the page.
     It moves to the area that takes over instead, and a focused tab hands
     on to the newly chosen one, so the roving tabindex stays in step. */
  const sync = () => {
    frame = 0;
    if (!track) return;
    const s = travelled();
    if (hold >= 0) {
      if (Math.abs(s - spotOf(hold)) > 2) return;
      hold = -1;
      clearTimeout(holdTimer);
    }
    const to = areaAt(s);
    if (to === index) return;
    const active = document.activeElement;
    const inPanel = index >= 0 && panels[index].contains(active);
    const onTab = tabs.includes(active);
    select(to);
    if (inPanel) panels[to].focus({ preventScroll: true });
    else if (onTab) tabs[to].focus({ preventScroll: true });
  };

  const schedule = () => {
    if (!frame) frame = requestAnimationFrame(sync);
  };

  const letGo = () => {
    if (hold < 0) return;
    hold = -1;
    clearTimeout(holdTimer);
    schedule();
  };

  const goTo = (i, { instant = false, force = false } = {}) => {
    if (!track) {
      select(i);
      return;
    }
    const s = travelled();
    select(i);
    if (!force && areaAt(s) === i) return;
    hold = i;
    clearTimeout(holdTimer);
    holdTimer = setTimeout(letGo, 400);
    window.scrollTo({ top: Math.round(window.scrollY + spotOf(i) - s), behavior: instant || reduceMotion.matches ? "instant" : "smooth" });
  };

  window.addEventListener(
    "scroll",
    () => {
      if (hold >= 0) {
        clearTimeout(holdTimer);
        holdTimer = setTimeout(letGo, 240);
      }
      schedule();
    },
    { passive: true }
  );

  /* the reader's own scrolling ends a glide (and a deep link's landing) */
  const SCROLL_KEYS = new Set(["ArrowUp", "ArrowDown", "PageUp", "PageDown", "Home", "End", " "]);
  let landing = -1;
  const own = (e) => {
    if (e.type === "keydown" && (e.defaultPrevented || !SCROLL_KEYS.has(e.key))) return;
    landing = -1;
    letGo();
  };
  window.addEventListener("wheel", own, { passive: true });
  window.addEventListener("touchstart", own, { passive: true });
  window.addEventListener("keydown", own);

  tabs.forEach((tab, i) => {
    tab.addEventListener("click", (e) => {
      /* a modified click still opens the link as a link would */
      if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      e.preventDefault();
      goTo(i);
      bringIntoStrip(tab);
    });
    tab.addEventListener("keydown", (e) => {
      let next;
      switch (e.key) {
        case "ArrowDown":
        case "ArrowRight":
          next = (i + 1) % tabs.length;
          break;
        case "ArrowUp":
        case "ArrowLeft":
          next = (i - 1 + tabs.length) % tabs.length;
          break;
        case "Home":
          next = 0;
          break;
        case "End":
          next = last;
          break;
        case " ":
          /* a link does not answer Space; a tab does */
          e.preventDefault();
          goTo(i);
          return;
        default:
          return;
      }
      e.preventDefault();
      goTo(next);
      tabs[next].focus({ preventScroll: true });
      bringIntoStrip(tabs[next]);
    });
  });

  /* On the track, a tab or a panel reached with the keyboard is shown
     where the page stands: if focusing it scrolled the page to another
     area's place, the page is put back on its own. Focus moves the scroll;
     the scroll moves focus only where it would otherwise lose it (sync). */
  section.addEventListener("focusin", (e) => {
    if (!track || hold >= 0) return;
    let i = tabs.indexOf(e.target);
    if (i < 0) i = panels.indexOf(e.target);
    if (i < 0) return;
    let keyboard = true;
    try {
      keyboard = e.target.matches(":focus-visible");
    } catch {}
    if (keyboard && areaAt(travelled()) !== i) goTo(i, { instant: true });
  });

  /* ---------- deep links ---------- */
  const fromHash = () => {
    let id = "";
    try {
      id = decodeURIComponent(location.hash.slice(1));
    } catch {}
    if (!id) return -1;
    return panels.findIndex((panel, n) => panel.id === id || tabs[n].id === id);
  };

  /* On the track the page lands on the area's place (the browser's own jump
     lands on the stage), again after fonts and images have settled, until
     the reader scrolls. */
  const land = () => {
    if (landing >= 0 && track) goTo(landing, { instant: true, force: true });
  };

  const start = fromHash();
  orient();
  select(start >= 0 ? start : 0, { instant: true });
  section.classList.add("is-tabs");
  layout();
  if (start >= 0) {
    landing = start;
    land();
    bringIntoStrip(tabs[start]);
  } else if (track) {
    select(areaAt(travelled()), { instant: true });
  }

  window.addEventListener("hashchange", () => {
    const n = fromHash();
    if (n < 0) return;
    goTo(n, { force: true });
    bringIntoStrip(tabs[n]);
  });

  /* ---------- the first drawing ---------- */
  const arrive = () => {
    if (seen) return;
    seen = true;
    wind(threads[index], true, reduceMotion.matches ? 0 : FIRST_MS, 0, UNWIND_EASE);
  };
  const firstArt = threads[index] ? threads[index].art : null;
  if (firstArt && "IntersectionObserver" in window && !reduceMotion.matches) {
    const io = new IntersectionObserver(
      (entries) => {
        if (!entries.some((entry) => entry.isIntersecting)) return;
        io.disconnect();
        arrive();
      },
      { threshold: 0.6 }
    );
    io.observe(firstArt);
  } else {
    arrive();
  }

  /* The trail over the seam draws as the section arrives. The shared reveal
     waits for 18% of a section to show, which on the track (a section three
     screens tall) came long after the seam: it draws as the section's top
     comes in instead, as it did when the section was one screen. */
  if (section.classList.contains("has-trail") && "IntersectionObserver" in window) {
    const seam = new IntersectionObserver(
      (entries) => {
        if (!entries.some((entry) => entry.isIntersecting)) return;
        seam.disconnect();
        section.classList.add("is-visible");
      },
      { rootMargin: "0px 0px -18% 0px" }
    );
    seam.observe(section);
  }

  /* ---------- layout changes ---------- */
  let relayoutFrame = 0;
  const relayout = () => {
    if (relayoutFrame) return;
    relayoutFrame = requestAnimationFrame(() => {
      relayoutFrame = 0;
      layout();
      if (!track) hold = -1;
      land();
      schedule();
    });
  };
  window.addEventListener("resize", relayout);
  const onTrackChange = () => relayout();
  if (trackQuery.addEventListener) trackQuery.addEventListener("change", onTrackChange);
  else if (trackQuery.addListener) trackQuery.addListener(onTrackChange);
  onCompactChange(() => {
    orient();
    relayout();
    bringIntoStrip(tabs[index]);
  });
  if (typeof ResizeObserver === "function") new ResizeObserver(relayout).observe(list);
  /* the fonts come in with a stylesheet that loads late, after fonts.ready
     may already have answered */
  if (document.fonts) {
    document.fonts.ready.then(relayout);
    if (document.fonts.addEventListener) document.fonts.addEventListener("loadingdone", relayout);
  }
  window.addEventListener("load", () => {
    relayout();
    /* past the load the page is the reader's */
    setTimeout(() => {
      landing = -1;
    }, 600);
  });
}
