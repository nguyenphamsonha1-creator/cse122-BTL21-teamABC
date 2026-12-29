const FRUIT_POSITIONS = [
  [44, 52],
  [72, 46],
  [60, 72],
  [84, 66],
  [32, 66],
];

/**
 * Render the streak tree SVG used by the "Hôm nay" page (demo-like widget).
 * The tree grows with the number of study days and gets fruit from day 3.
 * @param {{ streak?: number }} options
 * @returns {string}
 */
export function renderStreakTree({ streak = 0 } = {}) {
  const days = Math.max(0, Number(streak) || 0);
  const fruitCount = Math.min(FRUIT_POSITIONS.length, Math.floor(days / 3));
  const scale = Math.min(1, 0.72 + days * 0.03);
  const fruits = FRUIT_POSITIONS.slice(0, fruitCount)
    .map(
      ([cx, cy]) =>
        `<circle cx="${cx}" cy="${cy}" r="5" fill="#f97316" stroke="#c2410c" stroke-width="1" />`,
    )
    .join("");

  return `
    <svg viewBox="0 0 120 140" role="img" aria-label="Cây streak ${days} ngày" style="transform: scale(${scale.toFixed(2)}); transform-origin: bottom center;">
      <ellipse cx="60" cy="132" rx="30" ry="5" fill="#fde68a" />
      <rect x="46" y="96" width="28" height="34" rx="6" fill="#b45309" />
      <rect x="40" y="90" width="40" height="10" rx="4" fill="#d97706" />
      <rect x="54" y="70" width="12" height="24" rx="4" fill="#92400e" />
      <circle cx="60" cy="58" r="34" fill="#16a34a" />
      <circle cx="36" cy="68" r="20" fill="#22c55e" />
      <circle cx="84" cy="68" r="20" fill="#22c55e" />
      <circle cx="60" cy="34" r="18" fill="#4ade80" />
      ${fruits}
    </svg>
  `;
}

/**
 * Play the gentle shake animation on a tree element.
 * @param {Element|null} element
 */
export function shakeTree(element) {
  if (!element) return;
  element.classList.remove("is-shaking");
  void element.offsetWidth;
  element.classList.add("is-shaking");
  window.setTimeout(() => element.classList.remove("is-shaking"), 650);
}
