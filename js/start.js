/* starts every feature in order, page features only where their file is loaded (23 Dec 2026) */

setupParallax();
setupAuroraFilm();
updateScroll();
setupSectionReveal();
if (typeof setupFoundersWork === "function") setupFoundersWork();
if (typeof setupCompaniesWork === "function") setupCompaniesWork();
setupMobileMenu();
setupPlaceholderLinks();
setupHeroTrail();
setupSceneClearance();
if (typeof setupAudienceTriptych === "function") setupAudienceTriptych();
if (typeof setupRouteCardHeight === "function") setupRouteCardHeight();
if (typeof setupAudienceConnectors === "function") setupAudienceConnectors();
if (typeof setupMemberReadmore === "function") setupMemberReadmore();
setupPreviewSwitches();
setupCapitalM();
if (typeof setupExpertiseOrder === "function") setupExpertiseOrder();
if (typeof setupCompaniesExpertise === "function") setupCompaniesExpertise();
if (typeof setupPortraitProposal === "function") setupPortraitProposal();
setupCopyReview();

/* load the Investors file (23 Dec 2026) */
if (document.body.classList.contains("page--investors")) {
  const script = document.createElement("script");
  script.src = "js/investors.js";
  document.head.append(script);
}

window.addEventListener("load", () => {
  scheduleTrailOverlay(true);
  const settle = () => {
    trailSettled = true;
    scheduleTrailOverlay(true);
  };
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(settle, settle);
  else settle();
}, { once: true });
if (typeof setupExpertiseAreas === "function") setupExpertiseAreas();

/* Scroll-in reveals, plus one-at-a-time icon drawing.

   Two separate triggers on purpose. Rows slide in as soon as they touch the
   viewport so nothing is ever blank, but an icon only starts drawing once its
   row reaches the middle band of the screen - the point where a reader is
   actually looking at it. Tying the drawing to the layout reveal instead made
   icons draw while their row was still a sliver at the bottom edge, so by the
   time you got there the stroke was already finished.

   Scroll snapping can also jump a whole section in a single frame, and an
   element that never intersects never fires an observer - so a scroll sweep
   backs the reveal up. */
(() => {
  const pending = new Set(document.querySelectorAll(".io-reveal"));
  /* A group (data-draw-group) draws as one: Our Expertise's row on Home,
     six drawings side by side, reaches the band all at once, and the
     queue below would have snapped five of them finished to draw the
     last. Its drawings follow each other a beat apart instead. */
  const groups = Array.from(document.querySelectorAll("[data-draw-group]"));
  const allIcons = Array.from(document.querySelectorAll(".ex-icon, .js-draw"));
  const icons = allIcons.filter((svg) => !svg.closest("[data-draw-group]"));
  if (!pending.size && !allIcons.length) return;

  /* ---------- icon drawing: one at a time, inside the reading band ---------- */
  const DRAW_MS = 2600;
  const DRAW_GAP = 140;
  const BAND_TOP = 0.26;
  const BAND_BOTTOM = 0.72;

  // A non-scaling stroke is dashed in screen pixels, not in the path's own
  // units, so its length has to be measured on screen - otherwise a path
  // drawn larger than its viewBox (the audience trail at 1920) stops short
  // of its end. Re-measured on resize for the same reason.
  const lengthOf = (path) => {
    let len = 4000;
    try {
      len = path.getTotalLength();
      if (getComputedStyle(path).vectorEffect === "non-scaling-stroke") {
        const m = path.getScreenCTM();
        if (m) len *= Math.hypot(m.a, m.b);
      }
      len = Math.ceil(len);
    } catch {}
    return len;
  };
  /* every path is read first and every length written after: read, write,
     read made each read wait for a style pass over the page (3.12) */
  const measureAll = () => {
    const paths = allIcons.flatMap((svg) => Array.from(svg.querySelectorAll("path")));
    const lengths = paths.map(lengthOf);
    paths.forEach((path, i) => path.style.setProperty("--len", lengths[i]));
  };
  measureAll();
  let measureTimer = 0;
  window.addEventListener("resize", () => {
    window.clearTimeout(measureTimer);
    measureTimer = window.setTimeout(measureAll, 160);
  });

  // One drawing at a time, and it is always the row you are looking at: a row
  // arriving in the band takes over and the previous stroke snaps to finished.
  // Queueing instead made every row wait out a 2.6s draw, so at reading speed
  // most icons were skipped entirely rather than drawn.
  let current = null;
  let timer = 0;

  // Dropping the class does not cancel a stroke already in flight, so the
  // outgoing icon is pinned finished inline - that is what actually stops it.
  const finish = (svg) => {
    svg.querySelectorAll("path").forEach((path) => {
      path.style.transition = "none";
      path.style.strokeDashoffset = "0";
    });
    svg.classList.remove("is-drawing");
    svg.classList.add("is-drawn");
  };

  const startDraw = (svg) => {
    if (current && current !== svg) finish(current);
    clearTimeout(timer);
    current = svg;
    svg.classList.add("is-drawing");
    timer = setTimeout(() => {
      current = null;
    }, DRAW_MS);
  };

  // the icons the band has not started yet
  const undrawn = new Set(icons);
  let drawIo = null;
  const claim = (svg) => {
    undrawn.delete(svg);
    if (drawIo) drawIo.unobserve(svg);
    teardown();
  };

  if (icons.length) {
    if ("IntersectionObserver" in window) {
      drawIo = new IntersectionObserver(
        (entries) =>
          entries.forEach((entry) => {
            if (!entry.isIntersecting) return;
            claim(entry.target);
            startDraw(entry.target);
          }),
        { rootMargin: `-${BAND_TOP * 100}% 0px -${(1 - BAND_BOTTOM) * 100}% 0px` }
      );
      icons.forEach((svg) => drawIo.observe(svg));
    } else {
      icons.forEach((svg) => svg.classList.add("is-drawn"));
      undrawn.clear();
    }
  }

  const GROUP_BEAT = 180;
  const undrawnGroups = new Set(groups);
  let groupIo = null;
  const drawGroup = (group, done) => {
    undrawnGroups.delete(group);
    if (groupIo) groupIo.unobserve(group);
    group.querySelectorAll(".ex-icon, .js-draw").forEach((svg, i) => {
      if (done) {
        finish(svg);
        return;
      }
      svg.style.setProperty("--draw-delay", `${i * GROUP_BEAT}ms`);
      svg.classList.add("is-drawing");
    });
    teardown();
  };
  if (groups.length) {
    if ("IntersectionObserver" in window) {
      groupIo = new IntersectionObserver(
        (entries) => entries.forEach((entry) => entry.isIntersecting && drawGroup(entry.target, false)),
        { rootMargin: `-${BAND_TOP * 100}% 0px -${(1 - BAND_BOTTOM) * 100}% 0px` }
      );
      groups.forEach((group) => groupIo.observe(group));
    } else {
      groups.forEach((group) => group.querySelectorAll(".ex-icon, .js-draw").forEach(finish));
      undrawnGroups.clear();
    }
  }

  /* A jump - the End key, an anchor, a fling, a restored scroll position -
     can carry an icon from below the band to above it between two frames,
     and the observer only sees where an icon is, never what it passed: it
     stayed blank until the reader scrolled back through the band. The
     scroll sweep settles those. One already above the screen is shown
     drawn, as one read and passed; one left on screen above the band draws
     now, since that is where the reader is looking. An icon in or below the
     band is still the observer's; one that is not laid out (a parked
     drawing) waits. */
  const sweepIcons = () => {
    const bandTop = window.innerHeight * BAND_TOP;
    undrawnGroups.forEach((group) => {
      const r = group.getBoundingClientRect();
      if ((!r.width && !r.height) || r.bottom >= bandTop) return;
      drawGroup(group, r.bottom <= 0);
    });
    undrawn.forEach((svg) => {
      const r = svg.getBoundingClientRect();
      if ((!r.width && !r.height) || r.bottom >= bandTop) return;
      claim(svg);
      if (r.bottom <= 0) finish(svg);
      else startDraw(svg);
    });
  };

  /* ---------- layout reveals ---------- */
  const reveal = (el) => {
    el.classList.add("is-in");
    pending.delete(el);
    if (io) io.unobserve(el);
    teardown();
  };

  let io = null;
  const sweep = () => {
    pending.forEach((el) => {
      if (el.getBoundingClientRect().top < window.innerHeight * 0.94) reveal(el);
    });
  };

  let queued = false;
  const onScroll = () => {
    if (queued) return;
    queued = true;
    requestAnimationFrame(() => {
      queued = false;
      sweep();
      sweepIcons();
    });
  };

  // the sweep stays until every reveal has run and every icon is claimed
  function teardown() {
    if (pending.size || undrawn.size || undrawnGroups.size) return;
    io?.disconnect();
    window.removeEventListener("scroll", onScroll);
    window.removeEventListener("resize", onScroll);
  }

  if (pending.size && "IntersectionObserver" in window) {
    io = new IntersectionObserver(
      (entries) => entries.forEach((e) => e.isIntersecting && reveal(e.target)),
      { threshold: 0.16, rootMargin: "0px 0px -6% 0px" }
    );
    pending.forEach((el) => io.observe(el));
  }
  if (pending.size || undrawn.size || undrawnGroups.size) {
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll, { passive: true });
    sweep();
    sweepIcons();
  }
})();

if (typeof contactForm === "function") contactForm();

/* ---------- MOBILE & TABLET (<=1023px) — PAGES ---------- */

/* Copy review legend below 1024px (from the contact page agent). It runs
   on every page and does nothing unless the page is in review mode
   (?copy=draft or #copy-draft). setupCopyReview builds the legend open,
   which covers a quarter to a third of a phone screen and the hero
   heading on a tablet, so below 1024px this folds it (to a 44px round
   button, see contact.css) as soon as it appears - by clicking the legend's own toggle, so the class,
   aria-expanded and the sign stay in step. Crossing 1024px either way
   re-applies the default (folded below, open above, so a window grown to
   desktop gets the desktop's open legend back) until the reader uses the
   toggle; from then on their choice stands. */
(function copyLegendCompact() {
  const asked = new URLSearchParams(window.location.search).get("copy") === "draft"
    || window.location.hash === "#copy-draft";
  if (!asked || !window.matchMedia || !document.body) return;
  const foldQuery = window.matchMedia("(max-width: 1023px)");
  let legend = null;
  let chosen = false;
  let ours = false;

  const apply = () => {
    if (!legend || chosen) return;
    const toggle = legend.querySelector(".copy-legend__toggle");
    if (!toggle || legend.classList.contains("is-collapsed") === foldQuery.matches) return;
    ours = true;
    toggle.click();
    ours = false;
  };

  const adopt = (el) => {
    legend = el;
    legend.addEventListener("click", (event) => {
      if (!ours && event.target.closest(".copy-legend__toggle")) chosen = true;
    });
    apply();
    if (foldQuery.addEventListener) foldQuery.addEventListener("change", apply);
    else if (foldQuery.addListener) foldQuery.addListener(apply);
  };

  const found = document.querySelector(".copy-legend");
  if (found) return adopt(found);
  const watch = new MutationObserver(() => {
    const el = document.querySelector("body > .copy-legend");
    if (!el) return;
    watch.disconnect();
    adopt(el);
  });
  watch.observe(document.body, { childList: true });
})();
