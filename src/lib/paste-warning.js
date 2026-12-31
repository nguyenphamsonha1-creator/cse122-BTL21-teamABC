/**
 * Mark a paste warning flag as active and ensure the warning banner is visible immediately.
 * @param {Record<string, any>} state
 * @returns {Record<string, any>}
 */
export function applyPasteWarning(state) {
  return {
    ...state,
    idePasteWarning: true,
    idePasteBannerDismissed: false,
  };
}

/**
 * Dismiss the visual warning banner without clearing the underlying pasteWarning flag.
 * @param {Record<string, any>} state
 * @returns {Record<string, any>}
 */
export function dismissPasteBanner(state) {
  return {
    ...state,
    idePasteBannerDismissed: true,
  };
}

/**
 * Whether the paste warning banner should currently be rendered visible.
 * @param {Record<string, any>} state
 * @returns {boolean}
 */
export function shouldShowPasteBanner(state) {
  return Boolean(state?.idePasteWarning) && !state?.idePasteBannerDismissed;
}
