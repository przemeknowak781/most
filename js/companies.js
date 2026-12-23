/* code only Companies uses (23 Dec 2026) */

/* How We Work: orange line and reveal (23 Dec 2026) */
function setupCompaniesWork() {
  const section = document.querySelector(".aud-work--companies");
  const head = section && section.querySelector(".aud-work__head");
  const list = section && section.querySelector(".hww");
  if (!head || !list) return;

  head.insertAdjacentHTML(
    "beforeend",
    `<div class="companies-work__line" aria-hidden="true">
      <svg viewBox="0 0 1000 100" preserveAspectRatio="none" focusable="false">
        <defs>
          <linearGradient id="companies-work-ink" x1="0" x2="1" y1="0" y2="0">
            <stop offset="0" stop-color="#ff612c" />
            <stop offset="0.7" stop-color="#ff6a33" />
            <stop offset="1" stop-color="#ff7a3d" stop-opacity="0.8" />
          </linearGradient>
        </defs>
        <path d="M0 0H200C380 0 420 100 600 100C760 100 840 45 1000 40" pathLength="1" />
      </svg>
      <span class="companies-work__point" style="--x: 60%; --y: 100%; --at: 0.43"></span>
      <span class="companies-work__point" style="--x: 100%; --y: 40%; --at: 0.86"></span>
    </div>`
  );

  /* number the items for the reveal (23 Dec 2026) */
  list.querySelectorAll(".hww__item").forEach((item, i) => {
    item.classList.remove("io-reveal");
    item.style.setProperty("--i", i);
  });

  if (!("IntersectionObserver" in window)) return;
  section.classList.add("is-waiting");
  const io = new IntersectionObserver(
    (entries) => {
      if (!entries.some((entry) => entry.isIntersecting)) return;
      section.classList.replace("is-waiting", "is-in");
      io.disconnect();
    },
    { threshold: 0.2, rootMargin: "0px 0px -10% 0px" }
  );
  io.observe(list);
}

/* Our Expertise: same ridge as Founders (23 Dec 2026) */
function setupCompaniesExpertise() {
  const section = document.querySelector(".aud-expertise--companies");
  const list = section && section.querySelector(".aud-expertise__list");
  if (!list) return;

  section.className = "xp xp--companies";
  section.querySelector(".aud-expertise__inner").className = "";
  section.querySelector(".aud-expertise__copy").className = "xp__copy";
  section.querySelector(".aud-expertise__title").className = "xp__title";
  const wrap = list.parentElement;
  wrap.className = "jn";
  wrap.removeAttribute("data-reveal");
  list.className = "jn__steps";

  [...list.children].forEach((item, i) => {
    item.className = "jn__step";
    /* normal spaces in the title (23 Dec 2026) */
    const name = item.querySelector(".aud-hub__name");
    name.textContent = name.textContent.replace(/\s+/g, " ");
    name.className = "jn__name";
    /* remove the leading dash or comma (23 Dec 2026) */
    const copy = item.querySelector(".aud-hub__more");
    if (copy) {
      const text = copy.textContent.replace(/\s+/g, " ").replace(/^[\s,–-]+/, "").replace(/-/g, "-\u2060");
      copy.textContent = text[0].toUpperCase() + text.slice(1);
      copy.className = "jn__copy";
    }
    item.insertAdjacentHTML("afterbegin", `<span class="jn__num">${String(i + 1).padStart(2, "0")}</span>`);
  });

  /* change v when the ridge script changes (23 Dec 2026) */
  const script = document.createElement("script");
  script.src = "js/expertise-journey.js?v=2";
  document.head.append(script);
}
