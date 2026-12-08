// Pure rules for the on-screen keyboard (see useKeyboardInset). All numbers are CSS px, measured
// from the top of the layout viewport.

/** What the page can read about its screen. Clients differ in which of these the keyboard changes. */
export interface ViewportReading {
  /** window.innerHeight and innerWidth: the layout viewport. Android shrinks it with the keyboard. */
  layoutHeight: number;
  layoutWidth: number;
  /** window.visualViewport. iOS keeps the layout viewport and shrinks only this one. */
  visual?: { height: number; offsetTop: number; scale: number };
  /** webApp.viewportHeight: Telegram's own idea of the visible height, when it has one. */
  telegramHeight?: number;
}

/** The part of the layout viewport that can really be seen: from `top`, `height` tall. */
export interface VisibleArea {
  top: number;
  height: number;
}

/** The area shrank by at least this much: that is the keyboard (a browser's toolbar is less). */
export const KEYBOARD_MIN_PX = 100;

/** Below this height the header and the title give way to the field and the button. */
export const TIGHT_AREA_PX = 330;

/**
 * The area that is not covered by the keyboard. Its bottom is the highest one that any signal
 * reports (the smallest number), so it is right whether the keyboard resizes the page, covers it,
 * or only Telegram knows about it.
 */
export function getVisibleArea(reading: ViewportReading): VisibleArea {
  const top = reading.visual ? Math.max(0, reading.visual.offsetTop) : 0;
  let bottom = reading.visual ? reading.visual.offsetTop + reading.visual.height : reading.layoutHeight;
  bottom = Math.min(bottom, reading.layoutHeight);
  if (reading.telegramHeight !== undefined && reading.telegramHeight > 0) {
    bottom = Math.min(bottom, reading.telegramHeight);
  }
  return { top, height: Math.max(0, bottom - top) };
}

/**
 * The keyboard is open when the visible area is clearly shorter than it was before the field got
 * focus. A pinch-zoom shrinks the visual viewport as well, but that is not a keyboard.
 */
export function isKeyboardOpen(closedHeight: number, area: VisibleArea, scale = 1): boolean {
  if (scale > 1.01) {
    return false;
  }
  return closedHeight - area.height >= KEYBOARD_MIN_PX;
}

export function isTightArea(areaHeight: number): boolean {
  return areaHeight < TIGHT_AREA_PX;
}
