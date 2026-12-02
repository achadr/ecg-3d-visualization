/**
 * Onboarding Constants
 * The first-visit hint: its texts and the key that remembers it was dismissed
 */

/** localStorage key: '1' once the hint was dismissed (✕ or first selection) */
export const HINT_STORAGE_KEY = 'ecg3d.hintDismissed'

/** With a mouse: hover freezes a point, a click selects it */
export const HINT_TEXT_MOUSE = 'Hover a point to freeze it · click to select · pin to compare'

/** On a touch screen there is no hover: a tap selects (and freezes) the point */
export const HINT_TEXT_TOUCH = 'Tap a point to select it · pin to compare'
