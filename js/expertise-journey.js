/* ridge contour in a 2000 x 1100 box, the lowest y is the summit (22 Dec 2026) */
const TERRAIN = `
0 586.1 6 583.9 12 582.7 18 582.7 24 582.7 30 577.6 36 577.6 42 577.6 48 578.4 54 574.6 60 572.1 66 570.8
72 567 78 564.9 84 564.9 90 562.4 96 559.5 102 556 108 554.9 114 554.9 120 556.9 126 558.1 132 558.1 138 556.9
144 556.9 150 554.9 156 554.9 162 550.8 168 549.3 174 549.3 180 553.4 186 553.4 192 559.5 198 559.5 204 561.5
210 560.5 216 560.5 222 564.5 228 567.6 234 567.6 240 566.1 246 566.1 252 561.5 258 561.5 264 563.5 270 563.5
276 563.5 282 563.5 288 566.1 294 568.6 300 568.6 306 572.2 312 572.2 318 575.7 324 575.7 330 575.7 336 580.8
342 580.8 348 583.8 354 583.8 360 585.9 366 585.9 372 588.4 378 586.9 384 586.9 390 585.9 396 585.9 402 588.4
408 588.4 414 588.4 420 588.4 426 591.5 432 591.5 438 594.5 444 594.5 450 602.6 456 602.6 462 605.2 468 614.3
474 614.3 492 621.4 498 621.4 504 622.9 510 622.9 516 626.5 522 632.1 528 632.6 534 638.7 540 644.3 546 644.3
552 647.3 558 652.4 564 660 570 660 576 660 582 658 588 657.5 594 656.4 600 656.4 606 648.3 612 648.3
618 647.3 624 643.8 630 638.7 636 631.1 642 623.9 648 620.4 654 616.8 660 616.8 666 615.3 672 614.3 678 612.8
684 612.8 690 614.3 696 617.9 702 620.4 708 623.4 714 620.9 720 618.4 726 618.4 732 620.4 738 614.3 744 609.7
750 605.7 756 605.7 762 603.6 768 603.6 774 604.1 780 604.1 786 601.6 792 601.6 798 600.6 804 599.1 810 599.1
816 596.5 822 595 828 590.9 834 585.9 840 585.9 846 579.8 852 577.2 858 573.2 864 571.1 870 571.1 876 570.1
882 561.5 888 561.5 894 562 900 564 906 567.6 912 567.6 918 568.1 936 575.7 942 575.7 948 577.2 954 580.3
966 584.9 972 584.9 978 586.4 984 583.3 990 583.3 996 577.2 1002 574.7 1008 573.2 1014 573.2 1020 576.2
1026 577.2 1032 576.2 1038 574.7 1044 573.2 1050 573.2 1056 573.7 1062 571.6 1068 568.6 1074 564.5 1080 564.5
1086 561 1092 555.4 1098 552.9 1104 551.3 1110 535.1 1116 528 1122 528 1128 523.4 1134 521.9 1140 521.9
1146 519.9 1152 519.9 1158 509.7 1164 505.6 1170 505.6 1176 501.6 1182 497.5 1188 492.9 1194 487.4 1200 481.3
1206 473.1 1212 468.6 1218 461 1224 455.4 1230 449.3 1236 445.7 1242 443.7 1248 441.2 1254 441.2 1260 438.1
1266 428.5 1272 423.9 1278 423.9 1284 419.8 1290 412.2 1296 412.2 1302 409.7 1308 404.6 1314 404.6 1320 400
1326 397 1332 391.9 1338 391.9 1344 390.9 1350 389.4 1356 387.8 1362 387.8 1368 380.2 1374 376.2 1380 373.6
1386 373.6 1392 365.5 1398 365.5 1404 357.4 1410 351.3 1416 339.1 1422 339.1 1428 333.5 1434 333.5 1440 329.4
1446 329.4 1452 322.8 1458 320.8 1464 317.3 1470 317.3 1476 316.7 1482 316.7 1488 317.3 1494 320.3 1500 320.8
1506 320.8 1512 316.7 1518 316.7 1524 318.3 1530 315.7 1536 315.7 1542 315.7 1548 315.7 1554 316.7 1560 316.7
1566 310.7 1572 310.7 1578 310.7 1584 318.8 1590 322.3 1596 322.8 1602 328.4 1608 328.4 1614 327.4 1620 325.4
1626 325.4 1632 328.4 1638 328.4 1644 333 1650 337.1 1656 343.7 1662 343.7 1668 343.7 1674 337.7 1680 329.7
1686 327.4 1692 322.4 1698 319.7 1704 319.7 1710 319.7 1716 319.7 1722 319.7 1728 312.4 1734 306.9 1740 306.9
1746 303.7 1752 303.7 1758 303.7 1764 300.4 1770 300.4 1776 293 1782 291.3 1788 288.6 1794 281.4 1800 280.2
1806 278 1812 278 1818 278 1824 276.9 1830 269.1 1836 266.4 1842 264.2 1848 264.2 1854 264.2 1860 264.2
1866 264.2 1872 259.7 1878 259.7 1890 259.7 1896 254.2 1902 254.2 1914 250 1920 250 1926 251.4 1932 254.2
1938 254.2 1944 254.2 1950 254.2 1956 254.2 1962 264.2 1968 264.2 1974 264.2 1980 273 1986 273 1992 273
1998 277.1 2004 277.1
`;

/* contour scaled to 0-1 across and down (22 Dec 2026) */
const RIDGE = (() => {
  const n = TERRAIN.trim().split(/\s+/).map(Number);
  const points = [];
  for (let i = 0; i < n.length; i += 2) points.push([Math.min(n[i] / 2000, 1), (n[i + 1] - 250) / 410]);
  return points;
})();

/* checkpoint positions across the width (22 Dec 2026) */
const STOPS = [0.12, 0.247, 0.373, 0.5, 0.627, 0.753, 0.88];

/* nine checkpoints for Companies (23 Dec 2026) */
const STOPS_NINE = Array.from({ length: 9 }, (_, i) => 0.115 + i * 0.09625);

/* height of the ridge at a point across the width (22 Dec 2026) */
function ridgeAt(t) {
  let k = 0;
  while (k < RIDGE.length - 2 && t > RIDGE[k + 1][0]) k += 1;
  const [[t0, y0], [t1, y1]] = [RIDGE[k], RIDGE[k + 1]];
  return y0 + ((y1 - y0) * (Math.min(Math.max(t, t0), t1) - t0)) / (t1 - t0);
}

function setupExpertiseJourney(root) {
  if (!root) return;
  const steps = [...root.querySelectorAll(".jn__step")];
  const stops = steps.length === 9 ? STOPS_NINE : STOPS;
  const ys = stops.map(ridgeAt);
  const wide = "M" + RIDGE.map(([x, y]) => `${(x * 1000).toFixed(1)} ${(y * 100).toFixed(2)}`).join("L");

  /* hill fill and line (22 Dec 2026) */
  root.insertAdjacentHTML(
    "afterbegin",
    `<svg class="jn__ground" viewBox="0 0 1000 100" preserveAspectRatio="none" aria-hidden="true" focusable="false">
      <path d="${wide}L1000 100L0 100Z" />
    </svg>
    <svg class="jn__line" viewBox="0 0 1000 100" preserveAspectRatio="none" aria-hidden="true" focusable="false">
      <path class="jn__path jn__path--wide" d="${wide}" />
      <path class="jn__path jn__path--tall" d="M500 0L500 100" />
    </svg>`
  );

  /* texts alternate below and above the line (22 Dec 2026) */
  steps.forEach((step, i) => {
    step.classList.add(i % 2 ? "jn__step--above" : "jn__step--below");
    step.style.setProperty("--jn-x", `${stops[i] * 100}%`);
    step.style.setProperty("--jn-y", ys[i]);
    step.style.setProperty("--jn-t", stops[i]);
    step.style.setProperty("--jn-i", i);
    step.style.setProperty("--jn-n", steps.length);
    step.insertAdjacentHTML("afterbegin", '<span class="jn__dot" aria-hidden="true"></span>');
  });
  root.classList.add("is-ready");

  /* longer connector where the ridge comes close to a text (22 Dec 2026) */
  const line = root.querySelector(".jn__line");
  const desktop = window.matchMedia("(min-width: 1024px)");
  const AIR = 18;
  const fit = () => {
    steps.forEach((step) => step.style.removeProperty("--jn-gap"));
    if (!desktop.matches) return;
    const width = line.clientWidth;
    const height = line.clientHeight;
    if (!width) return;
    steps.forEach((step, i) => {
      const above = step.classList.contains("jn__step--above");
      const half = step.offsetWidth / 2 + 8;
      let reach = 0;
      for (let px = stops[i] * width - half; px <= stops[i] * width + half; px += 4) {
        const rise = (ridgeAt(px / width) - ys[i]) * height;
        reach = Math.max(reach, above ? -rise : rise);
      }
      const need = reach + AIR;
      if (need > height * 0.2) step.style.setProperty("--jn-gap", `${need.toFixed(1)}px`);
    });
  };

  let raf = 0;
  const queue = () => {
    cancelAnimationFrame(raf);
    raf = requestAnimationFrame(fit);
  };
  fit();
  window.addEventListener("resize", queue);
  if (document.fonts) document.fonts.ready.then(queue);

  /* draw the line once the section scrolls into view (22 Dec 2026) */
  if (!("IntersectionObserver" in window)) return;
  root.classList.add("is-waiting");
  const io = new IntersectionObserver(
    (entries) => {
      if (!entries.some((entry) => entry.isIntersecting)) return;
      root.classList.replace("is-waiting", "is-in");
      io.disconnect();
    },
    { threshold: 0.2, rootMargin: "0px 0px -10% 0px" }
  );
  io.observe(root);
}

setupExpertiseJourney(document.querySelector(".xp .jn"));
