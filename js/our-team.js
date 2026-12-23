/* code only Our Team uses (23 Dec 2026) */

function setupMemberReadmore() {
  const buttons = document.querySelectorAll("[data-readmore]");
  buttons.forEach((btn) => {
    const card = btn.closest(".member");
    if (!card) return;
    const label = btn.querySelector("span");
    /* Opening or closing never moves what the reader is looking at (the
       review, 16.10): the text sits centred beside the portrait, so a
       longer bio grew upwards as well as down, and the page then scrolled
       to the button. Now the first paragraph keeps its place on screen as
       the rest opens under it, and on closing the button keeps its place,
       so a reader at the end of a long bio is not thrown past it. */
    const lead = card.querySelector(".member__bio");
    btn.addEventListener("click", () => {
      const anchor = card.classList.contains("is-expanded") ? btn : lead || btn;
      const before = anchor.getBoundingClientRect().top;
      const isExpanded = card.classList.toggle("is-expanded");
      btn.setAttribute("aria-expanded", String(isExpanded));
      if (label) label.textContent = isExpanded ? "Read less" : "Read more";
      const shift = anchor.getBoundingClientRect().top - before;
      if (Math.abs(shift) > 0.5) window.scrollTo({ top: window.scrollY + shift, behavior: "instant" });
    });
  });
}

/* Team portrait frames are a proposal for the client, so the page keeps the
   neutral silhouettes unless a frame is asked for: ?portraits=a (terracotta
   sky) or ?portraits=b (latte sky) - #portraits-a / #portraits-b where a
   preview host drops the query - or data-portraits on <html> for a preview
   build. Members with a processed photo swap it in; the rest keep the
   silhouette inside the same frame. */
function setupPortraitProposal() {
  /* our-team.html ships the client's reference style (data-portraits="tone"
     on <html>): colour-toned head-and-shoulders portraits, the tone and the
     backdrop baked into the photographs. For comparison, ?portraits=a and
     ?portraits=b stand the cut-out photographs in the earlier sky windows and
     ?portraits=pop shows the head-above-the-card proposal. */
  const root = document.documentElement;
  const hashed = window.location.hash.match(/^#portraits-(a|b|pop|tone)$/);
  const asked = new URLSearchParams(window.location.search).get("portraits") || (hashed && hashed[1]);
  if (!root.dataset.portraits || !["a", "b", "pop", "tone"].includes(asked) || asked === root.dataset.portraits) return;
  root.dataset.portraits = asked;
  if (asked === "tone") return;
  document.querySelectorAll(".member__portrait").forEach((img) => {
    const stem = img.getAttribute("src").replace(/-tone\.webp$/, "");
    if (asked === "pop") {
      img.srcset = `${stem}-r3-400.webp 400w, ${stem}-r3.webp 600w`;
      img.width = 600;
      img.height = 700;
      img.src = `${stem}-r3.webp`;
    } else {
      img.srcset = `${stem}-640.webp 640w, ${stem}-1024.webp 1024w, ${stem}.webp 1200w`;
      img.src = `${stem}.webp`;
    }
  });
}
