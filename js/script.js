const root = document.documentElement;

function setCssVar(el, name, value) {
  if (!el || el.style.getPropertyValue(name) === value) return;
  el.style.setProperty(name, value);
}

function clamp(value, min, max) {
  return Math.max(min, Math.min(max, value));
}

function clearCssVar(el, name) {
  if (!el || el.style.getPropertyValue(name) === "") return;
  el.style.removeProperty(name);
}

/* Below 1024px the site is read on phones and tablets, and nothing on it
   follows the scroll position: no parallax, no pinned stage, no card that
   changes as you pass it. The reader scrolls and the page simply moves.
   Everything that is scroll-driven on desktop asks this query, stands down
   while it matches, and puts its desktop state back when the window grows
   past it again (a rotated tablet, a resized browser). The layout for those
   components is in the stylesheet's MOTION & INTERACTIVE COMPONENTS
   section. */
const compactQuery = window.matchMedia("(max-width: 1023px)");

function onCompactChange(fn) {
  if (compactQuery.addEventListener) compactQuery.addEventListener("change", fn);
  else if (compactQuery.addListener) compactQuery.addListener(fn);
}

// All coords use the GORA SVG viewBox (2000 x 850). Trail SVG is positioned/sized
// to match the gora image rect at runtime, so trail path, dots, leaders, and climbers
// all live in the same coordinate space and stay aligned across viewport changes.
const TRAIL = {
  viewBox: { width: 2000, height: 850 },
  pathOffsetY: -120,
  start: { x: 0, y: 642, slope: -0.03 },
  end: { x: 2000, y: 264, slope: -0.16 },
  curve: [
    { x: 144, y: 638, slope: -0.02 },
    { x: 268, y: 631, slope: -0.08 },
    { x: 400, y: 623, slope: -0.04, checkpoint: { main: "20+", sub: "legal experts" } },
    { x: 574, y: 604, slope: -0.22 },
    { x: 712, y: 574, slope: -0.34 },
    { x: 850, y: 548, slope: -0.12, checkpoint: { main: "100+", sub: "clients served annually" } },
    { x: 956, y: 512, slope: -0.30 },
    { x: 1053, y: 501, slope: 0.02 },
    { x: 1124, y: 481, slope: -0.16 },
    { x: 1210, y: 438, slope: -0.48 },
    { x: 1280, y: 397, slope: -0.30, checkpoint: { main: "15+", sub: "years of experience" } },
    { x: 1392, y: 374, slope: -0.04 },
    { x: 1526, y: 361, slope: -0.16 },
    { x: 1633, y: 326, slope: -0.42 },
    { x: 1700, y: 302, slope: -0.22, checkpoint: { main: "Global", sub: "international reach" } },
    { x: 1858, y: 278, slope: -0.08 },
  ],
  heroLeaderEndY: 868,
  climbers: {
    x: 1278,
    y: 210,
    width: 220,
    viewBox: { width: 1024, height: 864 },
    anchor: { x: 132, y: 864 },
    sunOffset: { x: 210, y: 40 },
  },
};

/* ============ THE RIDGE TEXTURE ============
   Every line that runs across the site has the rock of the How We Work
   ridge: the gora ridge less its 30-unit smoothing, plus a third of its
   hills, in ridge units, one value every 2 units (styles.css draws the same
   rock into its fixed ridge lines). A smooth route drawn by script takes the
   rock at the size How We Work shows it (0.72px per ridge unit, its size at
   1440), whatever the route's own scale on screen, so the steps look alike
   on a phone and on a wide screen - and passes exactly through the points
   where its markers stand. */
const RIDGE_TEXTURE = "14.7,13,11.2,9.4,8,6.9,6,6,6.2,6.4,6.6,7.6,8.2,7.9,7.6,6.9,4.3,2.3,2.6,3.2,6,7.2,7.6,7.7,6.7,6.1,6.2,6.3,5.8,4.7,3.6,2.6,1.7,1.3,1,1,0.9,0,-1.3,-2.3,-3,-2.5,-2.1,-1.7,-2.3,-3.2,-4,-5.1,-6.1,-6.9,-7.7,-8.5,-9,-9.1,-9.2,-9.3,-8.5,-7.3,-6.1,-5.1,-4.3,-4.1,-3.9,-2.6,-1.1,-0.9,-0.9,-1.8,-2.7,-3.3,-3.7,-4.1,-4,-3.9,-3.9,-4.6,-5.3,-6.1,-7,-7.9,-8.8,-9.8,-10.8,-11.4,-12.1,-12.6,-13.1,-12.4,-11.4,-10.5,-9.7,-8.8,-8.2,-7.6,-6.9,-6.3,-5.7,-5.1,-4.5,-3.9,-3.6,-3.4,-3.2,-2.9,-3.2,-3.9,-4.6,-4.1,-3.3,-2.5,-1.7,-1,-0.3,0.5,1.2,1.6,1.3,1.1,0.9,0.4,-0.3,-1,-1.8,-2.8,-3.9,-4.9,-5.9,-6.9,-8,-8,-7.7,-7.4,-7.1,-6.8,-6.9,-7.1,-7.4,-7.7,-7.9,-8.2,-8.1,-7.7,-7.4,-7.2,-6.9,-6.7,-6.5,-6.3,-6.2,-6.1,-5.7,-5.4,-5,-4.6,-4.3,-3.8,-3.3,-2.8,-2.2,-2,-2.4,-2.9,-3.4,-3.9,-3.7,-3.2,-2.7,-2.3,-1.8,-1.3,-1,-0.8,-0.7,-0.6,-0.4,-0.3,-0.2,-0.2,-0.2,-0.2,-0.2,-0.2,-0.1,0.2,0.5,0.8,1.2,0.7,0.1,-0.6,-1.3,-2,-2.6,-3.1,-3.6,-4.2,-4.7,-5.3,-5.5,-5.3,-5,-4.8,-4.5,-4.4,-4.4,-4.4,-4.4,-5.2,-6.3,-7.4,-6.4,-5.3,-5.4,-5.9,-6.5,-6.5,-6,-5.5,-5.4,-6.1,-6.8,-6.2,-5.3,-4.2,-3.3,-2.3,-1.4,-1.1,-0.8,3.7,3.8,3.8,3.9,3.9,3.9,4,4,4,4,4,4,3.9,3.9,3.9,3.8,3.8,3.8,3.8,3.6,3.1,2.6,2.2,1.7,1.1,0.7,1,1.2,1.5,7,6.8,6.4,5.8,5.2,6.1,8.7,8.8,8.9,9.1,9.5,10,10.4,11,11.5,12.7,13.6,13.5,14.4,18,18.8,19.7,20.4,21.4,22.4,23.2,23.3,23,22.7,22.5,22.3,22.2,22.2,21.5,20.5,19.8,19.7,19.7,19.6,19.5,19.5,19.4,18.5,17.5,16.5,15.5,12.7,12.9,14.1,14.7,14.8,14.9,15,14.8,14.2,13.7,12.7,10.1,9.1,9.9,10.7,10.7,9.3,3.6,3.1,2.5,-3.4,-4.6,-4.8,-4.1,-4.4,-5.7,-6.4,-5.8,-5.5,-5.8,-6.1,-5.9,-5.8,-5.7,-5.7,-6,-6.3,-6.4,-5.6,-4.8,-4,-2.3,-0.6,1.1,2.2,3.3,4.4,6.2,8,8.6,9.5,12.6,12.8,12.6,9.3,7.5,6.6,6.1,5.4,5.1,7.9,8.2,9.6,10.2,9.6,8.9,5.8,3.5,4,3.3,-0.5,0,-0.2,-1.8,-3.3,-2.8,-1.8,-1.3,-1.9,-2.5,-2.7,-1.7,-0.8,-0.2,0,0.8,1.9,3,1.7,-0.1,0.1,1,1.8,2.6,3,3,2.8,2.8,2.6,2.5,2.7,3.4,4,4.7,5.4,5.1,3.7,4,4.2,4.5,3.8,2,1,0.8,0.6,-1.9,-2.7,-3.4,-4.1,-4.8,-5.4,-5.6,-5.6,-5.8,-7.2,-8.7,-8.5,-7.8,-7.2,-7.1,-7.6,-7.8,-7.6,-7.4,-7.6,-9.4,-11.4,-13.1,-13.1,-15.3,-14.8,-14.4,-14,-13.6,-11,-10.3,-9.6,-9,-8.5,-7.9,-7.4,-6.9,-6.4,-6.3,-6.2,-3.3,-2.8,-2.2,-1.8,-1.3,-0.8,-0.4,0.1,0.6,1.1,1.5,1.9,2.4,3.7,4.8,5.5,7.4,10.5,10.5,10.5,10.5,10.6,10.7,10.8,10.9,11,11.2,11.5,12,12.6,13.2,13.8,14.1,14.4,13.8,12.3,11.1,9.9,8.8,7.9,7.2,6.6,5.2,3.9,3.9,3.8,3.7,4.2,5.5,6.9,8.3,9.5,10.5,11.4,12.4,13.4,13.4,13,12.7,13,13.3,13,13,13.1,13.2,13.3,14.1,15,15.9,16.4,16.5,16.7,17,16.9,16.4,15.9,16.7,17.6,16.6,15.5,15.4,15.7,16.1,16.4,16.8,16.9,15.8,14.9,14.5,15.7,16.8,16.7,16.7,17.1,17.6,15,5.3,2.6,2.5,2.7,2.3,0.5,0.1,0.3,0.4,0.6,0.9,1.4,2.1,3.8,5.6,7.4,9.3,11.1,10.6,10,9.6,9.1,8.9,8.5,8.1,7.8,7.5,6.4,5.2,5.7,6.3,7,7.5,8.1,8.6,9.1,9.5,10,9.3,7.4,6.8,6.2,5.6,4.7,4.1,3.2,2.9,2.3,1.8,1.5,0.9,0.3,-0.2,-1.1,-2,-2.9,-4.2,-6.3,-7.2,-7.1,-7.1,-7.1,-7.2,-6.8,-6.4,-6,-5.5,-4.9,-4.2,-3.7,-3.5,-3.2,-1.3,-0.8,-0.2,0.4,0.9,0.9,0.4,-0.2,-4.4,-4.6,-3.7,-6.8,-5.5,-4.1,-3.9,-4.4,-4.8,-4.8,-4.9,-5.5,-7.9,-7.4,-6.6,-6.2,-5.7,-5.4,-6.6,-7.9,-7.7,-6.5,-5.3,-4.2,-5.4,-7,-6.1,-5,-4.8,-5.6,-6.7,-7.8,-8.9,-7.3,-6,-5.4,-5,-4.5,-2.9,-2.9,-2.9,-1.7,-0.7,-0.4,0,0.1,0,0,0,-1,-2.8,-2.6,-4.7,-4.3,-3.9,-3.5,-3.6,-4,-4.5,-5,-5.5,-5.5,-3.3,-0.8,-1,-1.5,-2,-2.4,-2.9,-3.2,-4,-5.2,-6.1,-10.8,-12.6,-17.9,-17.8,-17.9,-18,-17.9,-18.1,-17.7,-17.3,-17.1,-16.7,-16.5,-16,-14.7,-13.4,-12.1,-12.5,-13.9,-15.3,-16.9,-17.2,-17.3,-17.6,-18.4,-19.2,-19.6,-19.1,-18.7,-18.2,-17.8,-17.3,-16.6,-16,-15.5,-14.9,-12.2,-10.4,-9.8,-9.2,-5.9,-5.8,-5.7,-5.9,-6.1,-6.3,-6.5,-7.1,-8.3,-9.5,-10.5,-8.9,-8.8,-8.9,-9.2,-9.4,-9.6,-9.8,-9.8,-9.6,-9.4,-9.2,-9,-8.8,-8.5,-6.9,-5.4,-4.1,-4.4,-5.3,-6.2,-7.4,-9.1,-10.6,-12.2,-13.8,-12.4,-12.1,-13.4,-14.3,-10.9,-8.1,-7.1,-6.2,-5.3,-3.2,-1.5,-1.6,-1.6,-0.9,2,4.5,4.2,4,3.7,7.4,7.9,7.6,5.8,4.1,2.4,0.7,-0.4,-1.5,-2.2,-0.9,0.4,0.8,0.6,1.1,2.5,3.9,5.3,7.3,9.2,11.8,14.2,15.8,17.4,18.2,18.3,18.5,18.7,18.9,19.2,19.5,19.8,18.2,16.6,15.1,14,13.3,12.8,11.1,8,6.9,6.6,6.2,3.5,1.2,0.5,-0.3,0.7,2,3.3,4.6,5.9,6.4,6.1,5.9,6,6.8,7.3,7,6.7,6.5,6.2,5.2,3.3,2.9,2.6,-0.7,0.9,2.5,4.2,5.9,6,-0.2,0.6,1.4,2.2,2.9,3.7,4.5,5.3,4.8,4.2,3.5,2.6,1.8,1,0.1,-0.7,0.7,1.1,-0.9,-1,-1,-1,-2.7,-4.7,-6.5,-6.7,-6.6,-6.5,-7,-7.1,-5.8,-4.2,-2.8,-2.4,-2.8,-2.9,-2.6,-2.4,-2.7,-3.2,-3.8,-4.3,-8.9,-10.9,-10.8,-10.6,-10.6,-10.4,-10.3,-10,-9.5,-8.9,-8.4,-7.8,-7.3,-6.8,-6.3,-5.8,-5.3,-5.1,-5.8,-6.4,-7.1,-7.7,-7.9,-7.5,-7.1,-6.7,-6.3,-6,-5.6,-6.1,-7.7,-9.2,-10.8,-11.2,-11.5,-11.8,-12.2,-12.6,-13,-13.4,-13.8,-14.2,-13.7,-13.2,-12.8,-12.3,-11.9,-11.5,-11.2,-10.9,-10.6,-10.3,-10.1,-10.2,-10.5,-10.8,-11,-11.3,-11.7,-11.9,-9.7,-7.7,-5.6,-3.4,-2,-2.4,-2.8,-3.1,-3.5,-2.5,-0.2,2,4.5,5.4,5.1,4.8,4.6,4.4,4.8,5.4,6.1,6.9,7.6,8.5".split(",").map(Number);
const RIDGE_PX = 0.72;

function ridgeTexture(u) {
  /* mirrored past the ends, so a line of any length finds rock */
  const last = RIDGE_TEXTURE.length - 1;
  const span = last * 2;
  let v = ((u % (2 * span)) + 2 * span) % (2 * span);
  if (v > span) v = 2 * span - v;
  const x = v / 2;
  const i = Math.min(Math.floor(x), last - 1);
  return RIDGE_TEXTURE[i] + (RIDGE_TEXTURE[i + 1] - RIDGE_TEXTURE[i]) * (x - i);
}

/* segments: cubic pieces [x0, y0, c1x, c1y, c2x, c2y, x1, y1] in the route's
   own units; sx, sy: screen px per unit. The rock fades to nothing within
   18px of each fixed x, so the line meets its markers exactly. */
function grainRoute(segments, sx, sy, fixedXs, offset = 0, amp = 0.8) {
  const k = RIDGE_PX / sy;
  const pts = [];
  segments.forEach(([x0, y0, c1x, c1y, c2x, c2y, x1, y1], si) => {
    const steps = Math.max(2, Math.ceil((Math.abs(x1 - x0) * sx) / 3));
    for (let n = si ? 1 : 0; n <= steps; n++) {
      const t = n / steps;
      const u = 1 - t;
      const x = u * u * u * x0 + 3 * u * u * t * c1x + 3 * u * t * t * c2x + t * t * t * x1;
      let y = u * u * u * y0 + 3 * u * u * t * c1y + 3 * u * t * t * c2y + t * t * t * y1;
      let w = 1;
      for (const fx of fixedXs) {
        const q = (Math.abs(x - fx) * sx) / 18;
        if (q < 1) w = Math.min(w, q * q * (3 - 2 * q));
      }
      y += amp * k * ridgeTexture(offset + (x * sx) / RIDGE_PX) * w;
      pts.push([x, y]);
    }
  });
  return pts;
}

function routeD(pts) {
  return `M${pts.map(([x, y]) => `${x.toFixed(1)} ${y.toFixed(1)}`).join(" ")}`;
}

function trailSegments(trail) {
  const anchors = [
    trail.start,
    ...trail.curve,
    trail.end,
  ].map((point) => getTrailPoint(point));
  const segments = [];
  for (let i = 0; i < anchors.length - 1; i++) {
    const a = anchors[i];
    const b = anchors[i + 1];
    const t = (b.x - a.x) / 3;
    segments.push([a.x, a.y, a.x + t, a.y + a.slope * t, b.x - t, b.y - b.slope * t, b.x, b.y]);
  }
  return segments;
}

/* Without a scale this is the smooth route; with one (the trail's size on
   screen, known once it sits on the ridge image) it carries the rock. */
function buildTrailPath(trail, sx = 0, sy = sx) {
  const segments = trailSegments(trail);
  if (sx > 0) {
    const fixed = trail.curve.filter((p) => p.checkpoint).map((p) => p.x);
    return routeD(grainRoute(segments, sx, sy, fixed, 400));
  }
  let d = `M${segments[0][0]} ${segments[0][1]}`;
  segments.forEach(([, , c1x, c1y, c2x, c2y, x1, y1]) => {
    d += ` C ${c1x.toFixed(1)} ${c1y.toFixed(1)}, ${c2x.toFixed(1)} ${c2y.toFixed(1)}, ${x1} ${y1}`;
  });
  return d;
}

function clearChildren(el) {
  while (el.firstChild) el.removeChild(el.firstChild);
}

let trailDots = [];
let trailLabels = [];
let trailOverlayRaf = 0;
let trailOverlaySettleTimer = 0;
/* the hero's layout has settled once the window has loaded (the ridge
   image) and the webfonts are in (the copy above it); see .is-placed */
let trailSettled = false;

function getTrailPoint(point) {
  return {
    ...point,
    y: point.y + TRAIL.pathOffsetY,
  };
}

function scheduleTrailOverlay(settle = false) {
  if (!trailOverlayRaf) {
    trailOverlayRaf = window.requestAnimationFrame(() => {
      trailOverlayRaf = 0;
      positionTrailOverlay();
      if (settle) window.requestAnimationFrame(positionTrailOverlay);
    });
  }

  if (settle) {
    window.clearTimeout(trailOverlaySettleTimer);
    trailOverlaySettleTimer = window.setTimeout(positionTrailOverlay, 140);
  }
}

function setupHeroTrail() {
  const pathEls = document.querySelectorAll(".hero-trail__path");
  const trailSvg = document.querySelector(".hero-trail");
  const heroLeaders = document.querySelector(".hero-trail__leaders");
  const ridgeLeaders = document.querySelector(".ridge-edge__leaders");
  const pointsHost = document.querySelector(".hero-trail-points");
  const labelsHost = document.querySelector(".hero-trail-labels");
  if (!pathEls.length || !trailSvg || !heroLeaders || !ridgeLeaders || !pointsHost || !labelsHost) return;

  const trailPath = buildTrailPath(TRAIL);
  pathEls.forEach((pathEl) => pathEl.setAttribute("d", trailPath));

  const checkpoints = TRAIL.curve.filter((p) => p.checkpoint);

  const SVG_NS = "http://www.w3.org/2000/svg";
  clearChildren(heroLeaders);
  clearChildren(ridgeLeaders);
  clearChildren(pointsHost);
  clearChildren(labelsHost);

  trailDots = [];
  trailLabels = [];

  if ("ResizeObserver" in window && !setupHeroTrail._observer) {
    // Only observe ridgesImg — it drives all dependent sizing. Removed
    // redundant observers on trailSvg/labelsHost/ridges which all resize
    // in lockstep with it (was causing 3-4x scheduleTrailOverlay calls).
    setupHeroTrail._observer = new ResizeObserver(() => scheduleTrailOverlay(true));
    const ridgesImg = document.querySelector(".hero-ridges__img");
    /* The ridge hangs from the hero's foot, so a hero that grows or shrinks
       moves it without resizing it - late fonts rewrapping the copy, or the
       stats taking a line more after a rotation. Below 1024px nothing else
       re-seats the trail (it no longer follows the scroll), so the hero is
       watched as well. */
    const heroBox = ridgesImg && ridgesImg.closest(".hero");
    if (heroBox) setupHeroTrail._observer.observe(heroBox);
    if (ridgesImg) {
      setupHeroTrail._observer.observe(ridgesImg);
      ridgesImg.addEventListener("load", () => scheduleTrailOverlay(true));
      if (ridgesImg.complete) scheduleTrailOverlay(true);
    }
  }

  checkpoints.forEach((cp, i) => {
    const trailCp = getTrailPoint(cp);
    const heroLine = document.createElementNS(SVG_NS, "line");
    heroLine.setAttribute("class", "hero-trail__leader");
    heroLine.setAttribute("x1", String(trailCp.x));
    heroLine.setAttribute("y1", String(trailCp.y));
    heroLine.setAttribute("x2", String(trailCp.x));
    heroLine.setAttribute("y2", String(TRAIL.heroLeaderEndY));
    heroLeaders.appendChild(heroLine);

    const dot = document.createElement("span");
    dot.className = "hero-trail-point";
    dot.style.animationDelay = `${-i * 0.8}s`;
    pointsHost.appendChild(dot);
    trailDots.push({ el: dot, cp: trailCp });

    const label = document.createElement("div");
    label.className = "hero-trail-label";
    if (i === checkpoints.length - 1) label.classList.add("hero-trail-label--last");
    const strong = document.createElement("strong");
    strong.textContent = cp.checkpoint.main;
    const sub = document.createElement("span");
    sub.textContent = cp.checkpoint.sub;
    label.append(strong, sub);
    labelsHost.appendChild(label);
    trailLabels.push({ el: label, cp });
  });

  positionTrailOverlay();
}

function syncTrailContainersToRidge() {
  const ridgesImg = document.querySelector(".hero-ridges__img");
  const trailSvg = document.querySelector(".hero-trail");
  const pointsHost = document.querySelector(".hero-trail-points");
  if (!ridgesImg || !trailSvg) return;

  const heroRect = trailSvg.parentElement.getBoundingClientRect();
  const imgRect = ridgesImg.getBoundingClientRect();
  if (imgRect.width === 0 || imgRect.height === 0) return;

  const left = imgRect.left - heroRect.left;
  const top = imgRect.top - heroRect.top;

  const box = { left: `${left}px`, top: `${top}px`, right: "auto", bottom: "auto", width: `${imgRect.width}px`, height: `${imgRect.height}px` };
  for (const el of [trailSvg, pointsHost]) {
    if (!el) continue;
    for (const prop in box) if (el.style[prop] !== box[prop]) el.style[prop] = box[prop];
  }
}

/* Parked elements (display: none in the stylesheet) are left alone. The
   answer is read once per element and layout: a resize can cross a
   breakpoint that parks or brings back an element (the climbers on a
   phone turned on its side), so the resize handler starts it afresh. */
let parkedCache = new WeakMap();
function shownOrNull(el) {
  if (!el) return null;
  if (!parkedCache.has(el)) parkedCache.set(el, getComputedStyle(el).display === "none");
  return parkedCache.get(el) ? null : el;
}

let trailRockScale = 0;

function positionTrailOverlay() {
  syncTrailContainersToRidge();

  const trailSvg = document.querySelector(".hero-trail");
  const pointsHost = document.querySelector(".hero-trail-points");
  const labelsHost = document.querySelector(".hero-trail-labels");
  if (!trailSvg || !pointsHost || !labelsHost) return;

  /* the rock is drawn at its size on screen, so a new size redraws it */
  const trailBox = trailSvg.getBoundingClientRect();
  if (trailBox.width && trailBox.height) {
    const sx = trailBox.width / TRAIL.viewBox.width;
    if (!trailRockScale || Math.abs(sx / trailRockScale - 1) > 0.06) {
      trailRockScale = sx;
      const d = buildTrailPath(TRAIL, sx, trailBox.height / TRAIL.viewBox.height);
      document.querySelectorAll(".hero-trail__path").forEach((pathEl) => pathEl.setAttribute("d", d));
    }
  }

  const ctm = trailSvg.getScreenCTM();
  if (!ctm) return;

  // ---- READ PHASE: gather all geometry first to avoid layout thrashing ----
  const pointsRect = pointsHost.getBoundingClientRect();
  const labelsRect = labelsHost.getBoundingClientRect();
  const pt = trailSvg.createSVGPoint();

  const dotPositions = trailDots.map(({ el, cp }) => {
    pt.x = cp.x;
    pt.y = cp.y;
    const screen = pt.matrixTransform(ctm);
    return { el, left: screen.x - pointsRect.left, top: screen.y - pointsRect.top };
  });
  const labelPositions = trailLabels.map(({ el, cp }) => {
    pt.x = cp.x;
    pt.y = cp.y;
    const screen = pt.matrixTransform(ctm);
    return { el, left: screen.x - labelsRect.left };
  });

  // The leaders used to stop at a constant in trail space. That constant is
  // measured from the ridge image, so lowering the ridge carried the leader
  // ends down with it and off the bottom of the hero. Resolving the stats'
  // own top back into trail coordinates keeps them meeting whatever the
  // ridge does.
  let leaderWrite = null;
  const statsEl = document.querySelector(".hero-stats");
  if (statsEl) {
    const inv = ctm.inverse();
    const sp = trailSvg.createSVGPoint();
    sp.x = 0;
    sp.y = statsEl.getBoundingClientRect().top - 14;
    const localY = sp.matrixTransform(inv).y;
    if (Number.isFinite(localY)) {
      leaderWrite = [...document.querySelectorAll(".hero-trail__leader")].map((el) => ({
        el,
        // never let a leader invert if the stats sit above its checkpoint
        y2: Math.max(localY, parseFloat(el.getAttribute("y1")) + 8),
      }));
    }
  }

  let climberWrite = null;
  let sunWrite = null;
  const climbers = shownOrNull(document.querySelector(".hero-climbers"));
  const climbersSun = shownOrNull(document.querySelector(".hero-climbers-sun"));
  if (TRAIL.climbers && (climbers || climbersSun)) {
    const ridgesImg = document.querySelector(".hero-ridges__img");
    if (ridgesImg) {
      const imgRect = ridgesImg.getBoundingClientRect();
      if (imgRect.width !== 0 && imgRect.height !== 0) {
        const climberViewBox = TRAIL.climbers.viewBox;
        const climberScale = ((TRAIL.climbers.width / TRAIL.viewBox.width) * imgRect.width) / climberViewBox.width;
        const widthPx = climberViewBox.width * climberScale;
        const anchor = TRAIL.climbers.anchor;
        const screen = {
          x: imgRect.left + (TRAIL.climbers.x / TRAIL.viewBox.width) * imgRect.width,
          y: imgRect.top + (TRAIL.climbers.y / TRAIL.viewBox.height) * imgRect.height,
        };
        if (climbers) {
          const climbersHostRect = climbers.parentElement.getBoundingClientRect();
          climberWrite = {
            el: climbers,
            width: widthPx,
            left: screen.x - climbersHostRect.left - anchor.x * climberScale,
            top: screen.y - climbersHostRect.top - anchor.y * climberScale,
          };
        }
        if (climbersSun) {
          const sunScreen = {
            x: imgRect.left + ((TRAIL.climbers.x + TRAIL.climbers.sunOffset.x) / TRAIL.viewBox.width) * imgRect.width,
            y: imgRect.top + ((TRAIL.climbers.y + TRAIL.climbers.sunOffset.y) / TRAIL.viewBox.height) * imgRect.height,
          };
          const sunHostRect = climbersSun.parentElement.getBoundingClientRect();
          sunWrite = {
            el: climbersSun,
            width: widthPx * 5.6,
            left: sunScreen.x - sunHostRect.left,
            top: sunScreen.y - sunHostRect.top,
          };
        }
      }
    }
  }

  // ---- WRITE PHASE: batch all style mutations after reads are done ----
  if (leaderWrite) {
    for (const l of leaderWrite) l.el.setAttribute("y2", String(l.y2));
  }
  for (const p of dotPositions) {
    p.el.style.left = `${p.left}px`;
    p.el.style.top = `${p.top}px`;
  }
  for (const p of labelPositions) {
    p.el.style.left = `${p.left}px`;
  }
  /* .is-placed: the stylesheet keeps the climbers and their glow hidden
     until their place has settled (trailSettled), so no move of theirs is
     ever painted - from their default spot, or as the ridge image and the
     webfonts arrive; each counted as a layout shift on every load (0.25 on
     a desktop) */
  if (climberWrite) {
    climberWrite.el.style.width = `${climberWrite.width}px`;
    climberWrite.el.style.left = `${climberWrite.left}px`;
    climberWrite.el.style.top = `${climberWrite.top}px`;
    if (trailSettled) climberWrite.el.classList.add("is-placed");
  }
  if (sunWrite) {
    sunWrite.el.style.width = `${sunWrite.width}px`;
    sunWrite.el.style.left = `${sunWrite.left}px`;
    sunWrite.el.style.top = `${sunWrite.top}px`;
    if (trailSettled) sunWrite.el.classList.add("is-placed");
  }
}

const topNav = document.querySelector(".top-nav");
const heroEl = document.querySelector(".hero");
const ridgeEdgeEl = document.querySelector(".ridge-edge");

const scrollProgressEl = document.querySelector(".scroll-progress");

/* Every read first, then every write - and each value is written on the one
   element whose subtree uses it. A custom property set on <html> is
   inherited by the whole document, so writing these there on every frame
   restyled every element twice a frame.

   Below 1024px the scene holds still: the hero photo, its ridge and glow,
   the copy fade, the ridge-edge band and the horizon photos all read these
   properties, so instead of writing them the script drops them and every
   rule falls back to its resting value - the page as it stands at the top.
   The layout reads that only the parallax needs are skipped too. */
function updateScroll() {
  const scrollY = window.scrollY || 0;
  const scrollHeight = Math.max(document.documentElement.scrollHeight, document.body.scrollHeight);
  const vh = window.innerHeight || 1;
  const still = compactQuery.matches;
  const heroHeight = heroEl && !still ? heroEl.offsetHeight || vh : 0;
  const edgeRect = ridgeEdgeEl && !still ? ridgeEdgeEl.getBoundingClientRect() : null;

  const scrollProgress = Math.min(1, scrollY / Math.max(1, scrollHeight - vh));
  if (scrollProgressEl) setCssVar(scrollProgressEl, "--scroll-progress", scrollProgress.toFixed(4));
  if (still) {
    clearCssVar(heroEl, "--scroll-y");
    clearCssVar(heroEl, "--hero-progress");
    clearCssVar(ridgeEdgeEl, "--ridge-progress");
  } else {
    if (heroEl) {
      setCssVar(heroEl, "--scroll-y", `${scrollY}px`);
      setCssVar(heroEl, "--hero-progress", Math.min(1, Math.max(0, scrollY / heroHeight)).toFixed(4));
    }
    if (edgeRect) {
      const ridgeProgress = Math.min(1, Math.max(0, (vh - edgeRect.top) / (edgeRect.height + vh)));
      setCssVar(ridgeEdgeEl, "--ridge-progress", ridgeProgress.toFixed(4));
    }
  }

  if (topNav) topNav.classList.toggle("is-scrolled", scrollY > 12);
  if (!still && window.updateParallax) window.updateParallax();
}

function setupSectionReveal() {
  const targets = document.querySelectorAll(".basecamp, .route-stage, .member, .member-trail, .has-trail, [data-reveal]");
  if (!targets.length) return;

  if (!("IntersectionObserver" in window)) {
    targets.forEach((el) => el.classList.add("is-visible"));
    return;
  }

  /* On desktop a section shows once 18% of it is on screen. A ratio cannot
     pass the share of the element the screen can hold, so on a phone -
     a section in landscape can be six screens tall - it never fired and
     the section's content stayed invisible. Below 1024px it shows as it
     arrives instead: once its top is past the lower eighth of the screen,
     whatever its height. The observer is rebuilt for whatever is still
     hidden when the window crosses 1024px. */
  const pending = new Set(targets);
  let observer = null;

  function watch() {
    if (observer) observer.disconnect();
    observer = null;
    if (!pending.size) return;
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          entry.target.classList.add("is-visible");
          pending.delete(entry.target);
          io.unobserve(entry.target);
        });
      },
      compactQuery.matches ? { threshold: 0, rootMargin: "0px 0px -12% 0px" } : { threshold: 0.18 }
    );
    pending.forEach((el) => io.observe(el));
    observer = io;
  }

  watch();
  onCompactChange(watch);
}

/* Below 1024px the header folds into one button that opens a full-screen
   modal dialog. While it is open it behaves as a modal must: everything
   behind it is inert (out of the tab order and the accessibility tree), the
   page does not scroll underneath, Tab cycles inside it, Esc closes it, and
   focus goes to the close button - which sits exactly where the menu button
   was - and comes back to the menu button afterwards. The scroll lock is
   overflow on the root rather than a fixed body, so closing never has to
   put the reader back where they were: they never left. */
function setupMobileMenu() {
  const menu = document.getElementById("mobile-menu");
  const openButton = document.querySelector(".top-nav .icon-button");
  const closeButton = menu && menu.querySelector(".close-button");

  if (!menu || !openButton || !closeButton) return;

  const root = document.documentElement;
  const desktop = window.matchMedia("(min-width: 1024px)");
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  let inerted = [];
  let hideTimer = 0;

  const isOpen = () => menu.classList.contains("is-open");
  const focusables = () =>
    Array.from(menu.querySelectorAll("a[href], button:not([disabled])")).filter((el) => el.getClientRects().length);

  function onKeydown(event) {
    if (event.key === "Escape") {
      event.preventDefault();
      close();
      return;
    }
    if (event.key !== "Tab") return;
    /* inert already keeps focus off the page; this keeps it off the browser
       chrome too, so Tab and Shift+Tab simply go round the menu */
    const items = focusables();
    if (!items.length) return;
    const first = items[0];
    const last = items[items.length - 1];
    const inside = menu.contains(document.activeElement);
    if (event.shiftKey && (document.activeElement === first || !inside)) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && (document.activeElement === last || !inside)) {
      event.preventDefault();
      first.focus();
    }
  }

  function open() {
    if (isOpen()) return;
    window.clearTimeout(hideTimer);
    menu.hidden = false;
    menu.inert = false;
    inerted = Array.from(document.body.children).filter(
      (el) => el !== menu && !el.inert && !/^(SCRIPT|STYLE|TEMPLATE)$/.test(el.tagName)
    );
    inerted.forEach((el) => (el.inert = true));
    root.classList.add("menu-open");
    document.body.classList.add("menu-open");
    openButton.setAttribute("aria-expanded", "true");
    /* commit the closed styles first, or the fade-in has nothing to run from */
    menu.getBoundingClientRect();
    menu.classList.add("is-open");
    closeButton.focus({ preventScroll: true });
    document.addEventListener("keydown", onKeydown);
  }

  function finishClose() {
    if (!isOpen()) menu.hidden = true;
  }

  function close(restoreFocus = true) {
    if (!isOpen()) return;
    menu.classList.remove("is-open");
    /* still fading out: not reachable, not tappable */
    menu.inert = true;
    inerted.forEach((el) => (el.inert = false));
    inerted = [];
    root.classList.remove("menu-open");
    document.body.classList.remove("menu-open");
    openButton.setAttribute("aria-expanded", "false");
    document.removeEventListener("keydown", onKeydown);
    if (restoreFocus) openButton.focus({ preventScroll: true });
    window.clearTimeout(hideTimer);
    /* the fade only exists below 1024px: past it (a tablet rotated with the
       menu open) the sheet has no compact styles left and must go at once */
    if (reducedMotion.matches || !compactQuery.matches) finishClose();
    else hideTimer = window.setTimeout(finishClose, 320);
  }

  openButton.addEventListener("click", open);
  closeButton.addEventListener("click", () => close());
  menu.addEventListener("transitionend", (event) => {
    if (event.target === menu && event.propertyName === "opacity") finishClose();
  });
  /* a link to another page or an anchor on this one: either way the menu
     has done its job. A placeholder (href="#", the LinkedIn profile until
     its address is confirmed) goes nowhere, so the menu stays open. */
  menu.querySelectorAll('a[href]:not([href="#"])').forEach((link) => link.addEventListener("click", () => close()));

  /* the dialog only exists below 1024px; growing the window past that (a
     rotated tablet, a resized browser) puts the desktop header back. Focus
     inside the menu would be left on an element that is about to be
     hidden and fall to <body>, and the next Tab would skip the header, so
     it moves to the same link in the desktop header (the wordmark when
     there is none). The header is only reachable once close() has lifted
     its inert. */
  const onBreakpoint = (event) => {
    if (!event.matches || !isOpen()) return;
    const active = document.activeElement;
    const hadFocus = active && menu.contains(active);
    close(false);
    if (!hadFocus) return;
    const header = document.querySelector(".top-nav");
    if (!header) return;
    const href = active.getAttribute("href");
    const twin =
      (href && Array.from(header.querySelectorAll("a[href]")).find((a) => a.getAttribute("href") === href && a.getClientRects().length)) ||
      header.querySelector(".wordmark");
    if (twin) twin.focus({ preventScroll: true });
  };
  if (desktop.addEventListener) desktop.addEventListener("change", onBreakpoint);
  else if (desktop.addListener) desktop.addListener(onBreakpoint);
}

/* LinkedIn, Privacy Policy and Terms still point at "#" until the client
   confirms their addresses. Following one scrolls the reader back to the top
   of the page - on a phone, a whole long page - so below 1024px a
   placeholder simply stays put. The real fix is the address in the markup. */
function setupPlaceholderLinks() {
  document.addEventListener("click", (event) => {
    const link = event.target.closest && event.target.closest('a[href="#"]');
    if (link && compactQuery.matches) event.preventDefault();
  });
}

let ticking = false;

/* The hero trail tracks a ridge that moves with parallax, so it only needs
   re-measuring while the hero is on screen; coming back re-seats it. Below
   1024px the ridge does not move with the scroll, so the trail is only
   re-seated when the layout changes (resize, rotation, fonts, load). */
let heroInView = true;
if (heroEl && "IntersectionObserver" in window) {
  new IntersectionObserver((entries) => {
    heroInView = entries[entries.length - 1].isIntersecting;
    if (heroInView) scheduleTrailOverlay(true);
  }).observe(heroEl);
}

window.addEventListener(
  "scroll",
  () => {
    if (ticking) return;

    window.requestAnimationFrame(() => {
      updateScroll();
      if (heroInView && !compactQuery.matches) scheduleTrailOverlay();
      ticking = false;
    });
    ticking = true;
  },
  { passive: true }
);

let resizeRaf = 0;
window.addEventListener("resize", () => {
  if (resizeRaf) return;
  resizeRaf = window.requestAnimationFrame(() => {
    resizeRaf = 0;
    parkedCache = new WeakMap();
    updateScroll();
    scheduleTrailOverlay(true);
  });
}, { passive: true });

if (window.visualViewport) {
  window.visualViewport.addEventListener("resize", () => scheduleTrailOverlay(true), { passive: true });
}

window.addEventListener("orientationchange", () => scheduleTrailOverlay(true), { passive: true });

if (document.fonts) {
  document.fonts.ready.then(() => scheduleTrailOverlay(true));
}

let scheduleAudienceConnectors = () => {};

/* The audience heroes pin their ridge to --scene-cross, worked out for the
   copy as set. Wider text spacing or larger text (a reader's own settings)
   makes the copy taller, so its foot is measured here - layout boxes, not
   the reveal's transforms - and handed to the stylesheet, which keeps the
   crossing clear of it (FOUNDERS SCENE). Below 1024px the hero is sized by
   its copy anyway, so there is nothing to hand over. */
function setupSceneClearance() {
  const page = document.querySelector(".page--founders, .page--horizon");
  const hero = page ? page.querySelector(".hero") : null;
  const copy = hero ? hero.querySelector(".hero-content") : null;
  if (!copy || !("ResizeObserver" in window)) return;
  const measure = () => {
    if (compactQuery.matches || copy.offsetParent !== hero) {
      clearCssVar(page, "--scene-copy-foot");
      return;
    }
    setCssVar(page, "--scene-copy-foot", `${Math.ceil(copy.offsetTop + copy.offsetHeight)}px`);
  };
  new ResizeObserver(measure).observe(copy);
  onCompactChange(measure);
  measure();
}

/* Alternatives for the client to look at, off by default (client, 6.10):
   ?titles=smaller the titles a size smaller, ?hero=low Home's mountain
   photograph lower behind the headline, ?scroll=peek|cue
   a cue to scroll on Our Team's hero, ?founders=fins Founders'
   hero on the fins in its sky (10.11) rather than the stairs (24.11),
   ?investors=flutes|towers Investors' hero
   on the fluted glass (29.10) or glass towers (16.11) rather than the
   angular mass and truss in mist (1.12), ?ground=mauve Companies' land in Figma's mauve rather than the
   closing band's grey (10.11), ?hww=flutes|columns How We Work on
   Investors on the fluted glass (29.10) or a glass facade's mullions
   rather than the hero's architecture in mist (1.12), ?footer=up the closing band's photograph lower
   behind the walkers' ridge, ?rail=dots small dots on
   the audience pages' Our Expertise rail (a phone's list), ?order=work Our
   Expertise's How We Work above Our Areas, ?clients=left|right Who We
   Work With's head on the left (as it was) or on the right and ?m=outfit|raleway a straight
   capital M in the headings, as the logo's - each as a data attribute
   on <html> the stylesheet answers. #titles-smaller and the like do the
   same where a preview host drops the query. Without one the page is as
   it ships. (Set aside: the titles in capitals and the ridges drawn
   straight, 7.10; Who we are on a light ground and Our Expertise's larger
   drawings, tiles and light grounds, 25.10, the homepage staying dark; the
   Investors tints and the Companies colours, 29.10, when both pages took
   their lit reliefs; the audience pages built as the rest of the site,
   their colour as light on the navy land, 5.11; on 10.11 the truss in
   Founders' sky, the architecture behind What We Help You Achieve, the
   list on the rail in place of the audience pages' charts on a laptop,
   and the concrete fins behind Companies' How We Work; on 16.11 the
   audience pages' closing band with drawn ranges or a plain sky; on 24.11
   the one arc of louvres behind all three audience heroes and Companies'
   How We Work on the hero's photograph mirrored; on 1.12 Companies' other
   heroes (the team's arc, the generated fins, the grid facade, the glass
   roof's lattice, the stepped slabs) and the pencil sketches of 24.11 on
   Companies and Investors. Shipped: the
   routes' dots in the menu in each route's colour, 5.11; the fins looming
   in Founders' sky, 10.11; Our Expertise's words under its title and
   Home's hero figures in rows on a phone, 16.11.)
   ?preview (or either of them) brings up a panel that switches them in
   place; while it is up, the links to the site's pages carry the choice
   and the panel, so the whole site can be walked in an alternative. */
const PREVIEW_SWITCHES = {
  titles: ["smaller"],
  hero: ["low"],
  scroll: ["peek", "cue"],
  founders: ["fins"],
  investors: ["mist", "flutes", "towers"],
  ground: ["mauve"],
  hww: ["mist", "flutes", "columns"],
  footer: ["up"],
  rail: ["dots"],
  order: ["work"],
  clients: ["left", "right"],
  m: ["outfit", "raleway"],
};

/* The panel's words, in Polish as the client reviews in it. Each switch
   names the pages it changes ("all" for every page) and its section; the
   panel lists only the current page's switches, in the order its sections
   come down the page, then the ones for every page. Choices: the shipped
   one first. */
const PREVIEW_PAGES = {
  index: "Strona główna",
  "about-us": "About Us",
  expertise: "Our Expertise",
  "our-team": "Our Team",
  contact: "Contact",
  "for-founders": "Founders",
  "for-companies": "Companies",
  "for-investors": "Investors",
};
const PREVIEW_PANEL = [
  ["hero", ["index"], "Hero: zdjęcie gór (od 1024 px)", [["", "obecne"], ["low", "niżej, więcej granatu za napisem"]]],
  ["clients", ["index"], "Who We Work With: tekst", [["", "na środku"], ["left", "po lewej (jak było)"], ["right", "po prawej"]]],
  ["scroll", ["our-team"], "Zachęta do przewinięcia w hero", [["", "bez"], ["peek", "portrety spod hero"], ["cue", "napis ze strzałką"]]],
  ["order", ["expertise"], "Kolejność sekcji", [["", "obszary, potem How We Work"], ["work", "najpierw How We Work"]]],
  ["founders", ["for-founders"], "Hero Founders: tło", [["", "schody"], ["fins", "lamele w niebie (jak było)"]]],
  ["investors", ["for-investors"], "Hero Investors: tło", [["", "architektura jak Founders (6.12)"], ["mist", "architektura we mgle (1.12)"], ["flutes", "szkło ryflowane (jak było)"], ["towers", "szklane wieżowce"]]],
  ["ground", ["for-companies"], "Kolor gór i tła strony", [["", "szary jak w stopce"], ["mauve", "śliwkowy (jak było)"]]],
  ["hww", ["for-investors"], "How We Work: tło", [["", "architektura jak Founders (6.12)"], ["mist", "architektura we mgle (1.12)"], ["flutes", "szkło ryflowane (jak było)"], ["columns", "fasada z pionowymi podziałami"]]],
  ["rail", ["for-companies", "for-investors"], "Our Expertise na telefonie: kropki przy punktach", [["", "tylko na końcach"], ["dots", "małe przy każdym punkcie"]]],
  ["footer", ["index", "about-us", "expertise", "our-team"], "Pas końcowy: zdjęcie", [["", "obecne"], ["up", "pierwszy plan wyżej"]]],
  ["titles", "all", "Tytuły", [["", "obecne"], ["smaller", "mniejsze"]]],
  ["m", "all", "Wielka litera M w nagłówkach", [["", "obecna (Urbanist)"], ["outfit", "prosta, z kroju Outfit (jak w logo)"], ["raleway", "prosta, z kroju Raleway"]]],
];

/* ?m=outfit|raleway (a preview, 16.11): the team found the headings'
   capital M - Urbanist's, its legs splayed - unlike the logo's, whose legs
   stand upright and whose middle runs down to the baseline. The body's
   Outfit and the labels' Montserrat already draw it so. These put a
   straight M in Urbanist's place and nothing else: an extra Urbanist face
   holding only that letter (unicode-range), the M of Outfit (as the logo)
   or of Raleway (the team's find), each a few kilobytes and scaled to
   Urbanist's capitals (70% of the em: Outfit's are 67.6%, Raleway's 71%).
   Faces cannot answer a selector, so the face is written in while the
   switch is on, and taken out again when it is turned off. */
function setupCapitalM() {
  const root = document.documentElement;
  /* per weight the site loads: Outfit drawn a step lighter (400 beside
     Urbanist's 500, 500 beside its 600) so its strokes match; Raleway's
     variable file at the same weights */
  const faces = {
    outfit: { 500: "outfit/m-outfit-400.woff2", 600: "outfit/m-outfit-500.woff2", size: "103.5%" },
    raleway: { 500: "outfit/m-raleway.woff2", 600: "outfit/m-raleway.woff2", size: "98.6%" },
  };
  let style = null;
  const apply = () => {
    const face = faces[root.dataset.m];
    if (!face) {
      if (style) style.remove();
      style = null;
      return;
    }
    if (!style) {
      style = document.createElement("style");
      document.head.appendChild(style);
    }
    /* one face for each weight the site loads, as Google's own faces are
       declared: the browser takes the last face that covers a letter only
       among faces declared alike */
    style.textContent = [500, 600].map((weight) =>
      `@font-face{font-family:"Urbanist";src:url("${face[weight]}") format("woff2");font-weight:${weight};font-style:normal;unicode-range:U+004D;size-adjust:${face.size};font-display:swap}`
    ).join("");
  };
  apply();
  new MutationObserver(apply).observe(root, { attributes: true, attributeFilter: ["data-m"] });
}

function setupPreviewSwitches() {
  const root = document.documentElement;
  const params = new URLSearchParams(window.location.search);
  const hash = window.location.hash.slice(1);
  Object.entries(PREVIEW_SWITCHES).forEach(([name, values]) => {
    const fromHash = values.find((v) => hash === `${name}-${v}`);
    const asked = params.get(name) || fromHash;
    if (values.includes(asked)) root.dataset[name] = asked;
  });
  const chosen = () => Object.keys(PREVIEW_SWITCHES).filter((name) => root.dataset[name]);
  if (!params.has("preview") && hash !== "preview" && !chosen().length) return;

  const withChoice = (url) => {
    Object.keys(PREVIEW_SWITCHES).forEach((name) => url.searchParams.delete(name));
    chosen().forEach((name) => url.searchParams.set(name, root.dataset[name]));
    url.searchParams.set("preview", "1");
    return url;
  };
  const carry = () => {
    document.querySelectorAll("a[href]").forEach((link) => {
      const href = link.dataset.previewHref || link.getAttribute("href");
      if (href.startsWith("#")) return;
      const url = new URL(href, window.location.href);
      if (url.origin !== window.location.origin || !/(\.html|\/)$/.test(url.pathname)) return;
      link.dataset.previewHref = href;
      link.href = withChoice(url).href;
    });
  };
  carry();

  /* The panel shows the switches of the page in view and those for every
     page; the others stay as chosen and travel with the links. */
  const file = window.location.pathname.split("/").pop().replace(/\.html$/, "") || "index";
  const pageName = PREVIEW_PAGES[file];
  const own = PREVIEW_PANEL.filter(([, pages]) => pages !== "all" && (!pageName || pages.includes(file)));
  const shared = PREVIEW_PANEL.filter(([, pages]) => pages === "all");
  const group = ([name, , label, choices]) =>
    `<div class="variant-panel__group" role="group" aria-labelledby="variant-panel-${name}">` +
    `<p class="variant-panel__label" id="variant-panel-${name}">${label}</p>` +
    choices.map(([value, text]) =>
      `<button type="button" class="variant-panel__choice" data-name="${name}" data-value="${value}" aria-pressed="false">${text}</button>`
    ).join("") +
    "</div>";
  const section = (title, list) => list.length
    ? `<p class="variant-panel__section">${title}</p>` + list.map(group).join("")
    : "";

  const panel = document.createElement("aside");
  panel.className = "variant-panel";
  panel.setAttribute("aria-label", "Warianty do porównania");
  panel.lang = "pl";
  panel.innerHTML =
    '<button type="button" class="variant-panel__toggle" aria-expanded="false" aria-controls="variant-panel-body">' +
    '<span class="variant-panel__open">Zobacz warianty<span class="variant-panel__count"></span></span>' +
    '<span class="variant-panel__close">Zwiń<span class="variant-panel__sign" aria-hidden="true">×</span></span></button>' +
    '<div class="variant-panel__body" id="variant-panel-body">' +
    section(pageName ? `Ta strona: ${pageName}` : "Ta strona", own) +
    section("Wszystkie strony", shared) +
    '<p class="variant-panel__note">Wybór przechodzi na kolejne podstrony. Warianty innych podstron pokazują się na nich.</p>' +
    '<p class="variant-panel__section">Do recenzji</p>' +
    '<p class="variant-panel__env"></p>' +
    '<button type="button" class="variant-panel__copy">Kopiuj link do tego widoku</button>' +
    '<p class="variant-panel__copied" role="status"></p>' +
    "</div>";
  const choices = panel.querySelectorAll(".variant-panel__choice");
  const count = panel.querySelector(".variant-panel__count");
  const shown = own.concat(shared).map(([name]) => name);
  const mark = () => {
    choices.forEach((button) => {
      button.setAttribute("aria-pressed", String((root.dataset[button.dataset.name] || "") === button.dataset.value));
    });
    const on = shown.filter((name) => root.dataset[name]).length;
    count.textContent = on ? ` · wybrane: ${on}` : "";
  };
  /* For the review (the meeting of 25.10: the same page looked different
     on each screen - one browser was at 75% - and the chosen variants
     could not be told from the recording): the window the page is laid
     out in, the screen's scale and, where the browser lets it be read
     (Chrome, Edge), its zoom; and a button that copies the link to this
     very view, with the chosen variants named and these settings, to
     paste into a message. */
  const env = panel.querySelector(".variant-panel__env");
  const copied = panel.querySelector(".variant-panel__copied");
  const zoom = () => {
    const ratio = window.outerWidth / window.innerWidth;
    return ratio > 0.3 && ratio < 3 && Math.abs(ratio - 1) > 0.05 ? Math.round(ratio * 20) * 5 : null;
  };
  const settings = () => {
    const scale = String(Math.round(window.devicePixelRatio * 100) / 100).replace(".", ",");
    const z = zoom();
    return `okno ${window.innerWidth}×${window.innerHeight} px, skala ekranu ${scale}` +
      (z ? `, zoom przeglądarki ok. ${z}%` : "");
  };
  const showSettings = () => {
    env.textContent = `Ten widok: ${settings()}. Przed porównaniem: zoom przeglądarki 100% (Ctrl lub Cmd + 0).`;
  };
  showSettings();
  window.addEventListener("resize", showSettings);
  panel.querySelector(".variant-panel__copy").addEventListener("click", async () => {
    const names = chosen().map((name) => {
      const row = own.concat(shared).find(([n]) => n === name) || PREVIEW_PANEL.find(([n]) => n === name);
      const pick = row && row[3].find(([value]) => value === root.dataset[name]);
      return row && pick ? `${row[2]} – ${pick[1]}` : `${name}=${root.dataset[name]}`;
    });
    const text = withChoice(new URL(window.location.href)).href +
      `\nWarianty: ${names.length ? names.join("; ") : "bez wariantów (strona jak opublikowana)"}` +
      `\nUstawienia: ${settings()}`;
    try {
      await navigator.clipboard.writeText(text);
      copied.textContent = "Skopiowano: link, warianty i ustawienia ekranu.";
    } catch (error) {
      copied.textContent = text;
    }
  });

  panel.addEventListener("click", (event) => {
    const button = event.target.closest(".variant-panel__choice");
    if (!button) return;
    if (button.dataset.value) root.dataset[button.dataset.name] = button.dataset.value;
    else delete root.dataset[button.dataset.name];
    mark();
    carry();
    history.replaceState(history.state, "", withChoice(new URL(window.location.href)).href);
    /* the titles change size and Who we are its edge: what the page
       measured, it measures again */
    window.dispatchEvent(new Event("resize"));
  });

  /* Folded to a small "see the variants" pill on every page it opens on,
     so it never covers the page unasked (the review, 18.10: open, it hid
     the page and did not scroll). Open, its list scrolls inside a card no
     taller than the window; Esc or "Zwiń" folds it again. */
  const toggle = panel.querySelector(".variant-panel__toggle");
  const fold = (folded) => {
    panel.classList.toggle("is-collapsed", folded);
    toggle.setAttribute("aria-expanded", String(!folded));
  };
  toggle.addEventListener("click", () => fold(!panel.classList.contains("is-collapsed")));
  panel.addEventListener("keydown", (event) => {
    if (event.key !== "Escape" || panel.classList.contains("is-collapsed")) return;
    fold(true);
    toggle.focus();
  });
  fold(true);
  mark();
  document.body.appendChild(panel);
}

/* Copy review for the client: ?copy=draft outlines every text that is not
   the client's own wording, by where it comes from (data-copy on the
   element): "ours" - written by us and never seen by the client as text;
   "wireframe" - ours, already shown in the wireframe; "g1-edited" - the
   client's text, shortened or reworded by us. Untagged text is the client's
   (G1) or Figma's, 1:1. Off by default; the page is unchanged without it.
   #copy-draft does the same where a preview host drops the query. */
function setupCopyReview() {
  const asked = new URLSearchParams(window.location.search).get("copy") === "draft"
    || window.location.hash === "#copy-draft";
  if (!asked) return;
  document.documentElement.dataset.copyReview = "on";
  const run = () => markCopyReview(window.MOST_COPY_REVIEW || {});
  if (window.MOST_COPY_REVIEW) return run();
  const tag = document.createElement("script");
  tag.src = "js/copy-review.js";
  tag.onload = run;
  document.head.appendChild(tag);
}

function normaliseCopy(text) {
  return text
    .replace(/\u00a0/g, " ")
    .replace(/[\u2010-\u2015\u2212]/g, "-")
    .replace(/[\u2018\u2019]/g, "'")
    .replace(/[\u201c\u201d]/g, '"')
    .replace(/\s+/g, " ")
    .trim()
    .toLowerCase();
}

/* Finds each listed text on the page - the deepest element whose text is
   exactly it, or failing that begins with it - and outlines it by source. */
function markCopyReview(data) {
  const page = window.location.pathname.split("/").pop() || "index.html";
  const entries = data[page] || [];
  const nodes = Array.from(document.querySelectorAll("main *, footer *, header.top-nav *"))
    .filter((el) => !el.closest("svg, script, style") && el.children.length < 12);
  const texts = new Map(nodes.map((el) => [el, normaliseCopy(el.textContent || "")]));
  const counts = { ours: 0, wireframe: 0, "g1-edited": 0 };
  const squash = (t) => t.replace(/ /g, "");
  const find = (want) => {
    let hits = nodes.filter((el) => texts.get(el) === want);
    if (!hits.length) hits = nodes.filter((el) => squash(texts.get(el)) === squash(want));
    if (!hits.length && want.length >= 30) hits = nodes.filter((el) => texts.get(el).startsWith(want));
    if (!hits.length && want.length >= 30) hits = nodes.filter((el) => texts.get(el).includes(want));
    return hits.filter((el) => !hits.some((other) => other !== el && el.contains(other)));
  };
  entries.forEach((entry) => {
    /* an entry like "Formation / Funding / Growth" lists separate elements */
    const parts = entry.t.includes(" / ") ? entry.t.split(" / ") : [entry.t];
    let found = 0;
    parts.forEach((part) => {
      const want = normaliseCopy(part);
      if (!want) return;
      find(want).forEach((el) => {
        el.dataset.copy = entry.c;
        el.title = [entry.s && `Źródło: ${entry.s}`, entry.a && `Pytanie: ${entry.a}`].filter(Boolean).join("\n");
        found += 1;
      });
    });
    if (found && entry.c in counts) counts[entry.c] += 1;
  });
  const legend = document.createElement("aside");
  legend.className = "copy-legend";
  legend.setAttribute("aria-label", "Legenda tekstów roboczych");
  legend.lang = "pl";
  /* the legend folds down to its title, so it never has to sit on the
     texts it is explaining */
  legend.innerHTML =
    '<button type="button" class="copy-legend__toggle" aria-expanded="true" aria-controls="copy-legend-body">' +
    'Teksty robocze na tej stronie<span class="copy-legend__sign" aria-hidden="true">–</span></button>' +
    '<div class="copy-legend__body" id="copy-legend-body">' +
    `<p><span class="copy-legend__swatch copy-legend__swatch--ours"></span>nasze, nowe (${counts.ours})</p>` +
    `<p><span class="copy-legend__swatch copy-legend__swatch--wireframe"></span>nasze, z wireframe'u (${counts.wireframe})</p>` +
    `<p><span class="copy-legend__swatch copy-legend__swatch--g1-edited"></span>tekst klienta skrócony przez nas (${counts["g1-edited"]})</p>` +
    '<p class="copy-legend__note">Bez ramki: tekst klienta (dokument) lub z Figmy, 1:1. Najedź na ramkę, żeby zobaczyć źródło.</p>' +
    "</div>";
  const toggle = legend.querySelector(".copy-legend__toggle");
  toggle.addEventListener("click", () => {
    const folded = legend.classList.toggle("is-collapsed");
    toggle.setAttribute("aria-expanded", String(!folded));
    toggle.querySelector(".copy-legend__sign").textContent = folded ? "+" : "–";
  });
  document.body.appendChild(legend);

  /* and it takes whichever corner covers the fewest lines of text on the
     first screen - the heroes put their copy on different sides. Chosen
     again once the webfonts have set the lines. */
  const placeLegend = () => {
    const lines = [];
    document.querySelectorAll("main h1, main h2, main h3, main p, main li, main a, main button").forEach((el) => {
      const range = document.createRange();
      range.selectNodeContents(el);
      Array.from(range.getClientRects()).forEach((r) => {
        if (r.width && r.height && r.top < window.innerHeight) lines.push(r);
      });
    });
    const covered = () => {
      const box = legend.getBoundingClientRect();
      return lines.filter((r) => r.right > box.left && r.left < box.right && r.bottom > box.top && r.top < box.bottom).length;
    };
    let best = "";
    let least = Infinity;
    /* bottom right is the variant panel's when it is up */
    const corners = document.querySelector(".variant-panel") ? ["", "copy-legend--bl"] : ["", "copy-legend--bl", "copy-legend--br"];
    corners.forEach((corner) => {
      legend.classList.remove("copy-legend--bl", "copy-legend--br");
      if (corner) legend.classList.add(corner);
      const n = covered();
      if (n < least) {
        least = n;
        best = corner;
      }
    });
    legend.classList.remove("copy-legend--bl", "copy-legend--br");
    if (best) legend.classList.add(best);
  };
  placeLegend();
  if (document.fonts) document.fonts.ready.then(placeLegend);
}

function setupParallax() {
  const images = Array.from(document.querySelectorAll(".photo-break img, .aud-bleed img, .aud-work__photo img"));
  if (!images.length) return;

  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (reducedMotion) return;

  /* Below 1024px the photos do not drift: each one sits centred in its band,
     where the stylesheet puts it, and the scroll handler does not call in.
     Growing past 1024px places them again from the scroll position. */
  let resting = false;

  function tick() {
    if (compactQuery.matches) {
      if (!resting) images.forEach((img) => (img.style.transform = ""));
      resting = true;
      return;
    }
    resting = false;
    const vh = window.innerHeight;
    for (let i = 0; i < images.length; i++) {
      const img = images[i];
      // the band itself (or How We Work's backdrop on the audience pages):
      // a phone crop wraps some photos in a <picture>
      const parent = img.closest(".photo-break, .aud-bleed, .aud-work__photo") || img.parentElement;
      if (!parent) continue;

      const rect = parent.getBoundingClientRect();
      // Skip if far outside viewport to avoid unnecessary work
      if (rect.bottom < -200 || rect.top > vh + 200) continue;

      // progress 0 = entering from bottom, 0.5 = centered, 1 = exiting top
      const progress = (vh - rect.top) / (vh + rect.height);
      const clamped = Math.max(0, Math.min(1, progress));

      // Translate ±8% relative to image height
      const translateY = (0.5 - clamped) * 16;
      img.style.transform = `translate3d(-50%, calc(-50% + ${translateY.toFixed(2)}%), 0)`;
    }
  }

  window.updateParallax = tick;
  tick(); // Apply immediately on load
  onCompactChange(tick);
}

/* AURORA FILM: Our Team's and Our Expertise's skies move (AURORA HEROES in
   styles.css). The picture in the markup is the film's first frame; once
   the page has loaded the film is fetched in the size the hero needs (the
   720p cut where its cover takes no more than 1400 device pixels across),
   fades in over the picture when it plays and rests while the hero is out
   of the window or the tab hidden. Under reduced motion, with Save-Data on
   or on a 2G link the picture stays. */
function setupAuroraFilm() {
  const films = Array.from(document.querySelectorAll(".page-hero__film[data-film]"));
  if (!films.length) return;
  const conn = navigator.connection;
  if (conn && (conn.saveData || /2g/.test(conn.effectiveType || ""))) return;
  const still = window.matchMedia("(prefers-reduced-motion: reduce)");

  films.forEach((film) => {
    const hero = film.closest(".page-hero") || film.parentElement;
    let loaded = false;
    let inView = true;
    let ready = document.readyState === "complete";

    const load = () => {
      loaded = true;
      const box = hero.getBoundingClientRect();
      const across = Math.max(box.width, (box.height * 16) / 9) * Math.min(window.devicePixelRatio || 1, 2);
      const name = film.dataset.film + (across > 1400 ? "" : "-720");
      [["webm", 'video/webm; codecs="vp9"'], ["mp4", "video/mp4"]].forEach(([ext, type]) => {
        const source = document.createElement("source");
        source.src = `${name}.${ext}`;
        source.type = type;
        film.appendChild(source);
      });
      film.addEventListener("playing", () => film.classList.add("is-playing"), { once: true });
      film.muted = true;
      film.load();
    };

    const sync = () => {
      if (!ready || still.matches || !inView || document.hidden) {
        if (loaded) film.pause();
        return;
      }
      if (!loaded) load();
      const playing = film.play();
      if (playing && playing.catch) playing.catch(() => {});
    };

    if ("IntersectionObserver" in window) {
      new IntersectionObserver((entries) => {
        inView = entries[entries.length - 1].isIntersecting;
        sync();
      }).observe(hero);
    }
    document.addEventListener("visibilitychange", sync);
    still.addEventListener("change", sync);
    if (!ready) {
      window.addEventListener("load", () => {
        ready = true;
        sync();
      }, { once: true });
    }
    sync();
  });
}
