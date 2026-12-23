/* code only Founders uses (23 Dec 2026) */

/* reveal How We Work with Founders on scroll (22 Dec 2026) */
function setupFoundersWork() {
  const section = document.querySelector(".founders-work");
  const list = section && section.querySelector(".founders-work__list");
  if (!list || !("IntersectionObserver" in window)) return;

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
