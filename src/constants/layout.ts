/**
 * Layout Constants
 * Breakpoints and sizes for the responsive (phone) layout
 */

// === Breakpoints ===
/** Below this width the phone layout is used (ECG strip on top, bottom sheet, pinned chips) */
export const MOBILE_BREAKPOINT_PX = 768
export const MOBILE_MEDIA_QUERY = `(max-width: ${MOBILE_BREAKPOINT_PX - 1}px)`

/** Devices without hover (phones, tablets): a tap selects a point, there is no hover-to-freeze */
export const TOUCH_MEDIA_QUERY = '(hover: none) and (pointer: coarse)'

// === Mobile ECG strip ===
export const MOBILE_ECG_CHART_HEIGHT = 120
/** Inner padding of the chart wrapper, removed from the measured width */
export const ECG_CHART_WRAPPER_PADDING_PX = 6

// === Camera fit ===
/** Half-width (scene units) that must stay visible: the heart plus the point cloud, with a margin */
export const SCENE_FIT_HALF_WIDTH = 2.4
