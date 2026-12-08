import { useCallback, useEffect, useRef, type RefObject } from "react";
import type { TelegramWebApp } from "../../telegram";
import {
  getVisibleArea,
  isKeyboardOpen,
  isTightArea,
  type ViewportReading,
} from "./keyboard";

const BLUR_DELAY_MS = 150;

interface UseKeyboardInsetOptions {
  /** Listeners are only attached while this is true (the form can be typed into). */
  active: boolean;
  webApp: TelegramWebApp | null;
  textareaRef: RefObject<HTMLTextAreaElement | null>;
}

function readViewport(webApp: TelegramWebApp | null): ViewportReading {
  const visual = window.visualViewport;
  const telegramHeight = webApp?.viewportHeight;
  return {
    layoutHeight: window.innerHeight,
    layoutWidth: window.innerWidth,
    visual: visual
      ? { height: visual.height, offsetTop: visual.offsetTop, scale: visual.scale }
      : undefined,
    telegramHeight: typeof telegramHeight === "number" ? telegramHeight : undefined,
  };
}

/**
 * Keeps the form usable while the on-screen keyboard is open.
 *
 * Clients treat the keyboard differently: Android shrinks the page, iOS covers it and shrinks
 * only the visual viewport, and some Telegram clients only report a shorter `viewportHeight`.
 * So the keyboard's height is never guessed and the page is never scrolled to make room. What is
 * measured is the part of the screen that can really be seen, and while the field has the focus
 * and that part is clearly shorter than it was, the page is laid out inside it: the header and the
 * title on top, the button at the bottom, the field taking what is left (see `data-keyboard` in
 * index.css). The button is then above the keyboard on every phone.
 *
 * It tells the stylesheet through `data-keyboard` ("open", or "tight" when there is little room) and
 * `--kb-top` / `--kb-height` on <html>, set from here without rendering, and removes them when the
 * keyboard goes, the form closes or the component unmounts.
 *
 * IMPORTANT: this must never call `webApp.expand()`. Telegram should control the native
 * bottom sheet so the user can still minimize it with a swipe.
 */
export function useKeyboardInset({ active, webApp, textareaRef }: UseKeyboardInsetOptions) {
  const dismissRef = useRef<() => void>(() => {});

  useEffect(() => {
    const textarea = textareaRef.current;
    if (!active || !textarea) {
      return;
    }

    const root = document.documentElement;
    const visual = window.visualViewport;

    // The size of the visible area while nothing is typed: what the keyboard is measured against.
    let closed = { height: getVisibleArea(readViewport(webApp)).height, width: window.innerWidth };
    let focused = document.activeElement === textarea;
    // The keyboard has been seen open since the field got the focus.
    let wasOpen = false;
    let frame = 0;
    let blurTimer: ReturnType<typeof setTimeout> | undefined;

    const clear = () => {
      root.removeAttribute("data-keyboard");
      root.style.removeProperty("--kb-top");
      root.style.removeProperty("--kb-height");
    };

    const update = () => {
      const reading = readViewport(webApp);
      const area = getVisibleArea(reading);

      if (!focused || reading.layoutWidth !== closed.width) {
        // Nothing is typed (or the phone was turned): this is what "closed" looks like now.
        closed = { height: area.height, width: reading.layoutWidth };
        if (!focused) {
          wasOpen = false;
          clear();
          return;
        }
      }

      if (isKeyboardOpen(closed.height, area, reading.visual?.scale)) {
        wasOpen = true;
        root.setAttribute("data-keyboard", isTightArea(area.height) ? "tight" : "open");
        root.style.setProperty("--kb-top", `${area.top}px`);
        root.style.setProperty("--kb-height", `${area.height}px`);
        return;
      }

      clear();
      if (wasOpen) {
        // The keyboard was dismissed (a gesture, the back key) but the field kept the focus: let
        // go of it, or a tap on the field would not bring the keyboard back.
        wasOpen = false;
        textarea.blur();
      }
    };

    const schedule = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(update);
    };

    const handleFocus = () => {
      clearTimeout(blurTimer);
      if (!focused) {
        // Measured now, before the keyboard has had time to appear. (Never lower than what was
        // seen with nothing typed: the field can be focused again while the keyboard is leaving.)
        const reading = readViewport(webApp);
        const area = getVisibleArea(reading);
        closed = { height: Math.max(closed.height, area.height), width: reading.layoutWidth };
        wasOpen = false;
      }
      focused = true;
      schedule();
    };

    const handleBlur = () => {
      clearTimeout(blurTimer);
      // Not at once: a blur that is followed by a focus (a tap that moves between elements) must
      // not collapse the layout under the user's finger.
      blurTimer = setTimeout(() => {
        if (document.activeElement !== textarea) {
          focused = false;
          schedule();
        }
      }, BLUR_DELAY_MS);
    };

    dismissRef.current = () => {
      clearTimeout(blurTimer);
      cancelAnimationFrame(frame);
      focused = false;
      wasOpen = false;
      if (document.activeElement === textarea) {
        textarea.blur();
      }
      clear();
    };

    textarea.addEventListener("focus", handleFocus);
    textarea.addEventListener("blur", handleBlur);
    visual?.addEventListener("resize", schedule, { passive: true });
    visual?.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule, { passive: true });
    webApp?.onEvent?.("viewportChanged", schedule);

    if (focused) {
      schedule();
    }

    return () => {
      cancelAnimationFrame(frame);
      clearTimeout(blurTimer);
      textarea.removeEventListener("focus", handleFocus);
      textarea.removeEventListener("blur", handleBlur);
      visual?.removeEventListener("resize", schedule);
      visual?.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      webApp?.offEvent?.("viewportChanged", schedule);
      dismissRef.current = () => {};
      clear();
    };
  }, [active, webApp, textareaRef]);

  /** Blur the field and leave the keyboard layout right away (used before submitting). */
  const dismissKeyboard = useCallback(() => dismissRef.current(), []);

  return { dismissKeyboard };
}
