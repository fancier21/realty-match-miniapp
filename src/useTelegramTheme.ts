import { useLayoutEffect } from "react";
import { getTelegramColorScheme, type TelegramWebApp } from "./telegram";

type ColorScheme = "light" | "dark";

// Only used if the CSS variable can't be read (e.g. unsupported value format).
const THEME_FALLBACK_BG: Record<ColorScheme, string> = { light: "#f8f6f2", dark: "#0F131C" };

/**
 * The colour the page background is actually painted with (`--app-bg` is the
 * base layer of the body gradient). Telegram's header/background are set from
 * it so they can't drift from the CSS, nor from the user's Telegram theme.
 */
function readAppBackgroundColor(scheme: ColorScheme): string {
  const value = getComputedStyle(document.documentElement).getPropertyValue("--app-bg").trim();
  return /^#[0-9a-f]{6}$/i.test(value) ? value : THEME_FALLBACK_BG[scheme];
}

export function useTelegramTheme(activeWebApp: TelegramWebApp | null) {
  // Sync theme with Telegram WebApp and system preference.
  // Layout effect: data-theme must be set before the first paint of React content.
  // The attribute is the single source of truth for CSS (no extra theme classes).
  useLayoutEffect(() => {
    const updateTheme = () => {
      const scheme = getTelegramColorScheme(activeWebApp);
      document.documentElement.dataset.theme = scheme;

      const color = readAppBackgroundColor(scheme);
      try {
        activeWebApp?.setHeaderColor?.(color);
        activeWebApp?.setBackgroundColor?.(color);
      } catch {
        // Ignore if Telegram API throws in unsupported client
      }
    };

    updateTheme();

    if (activeWebApp?.onEvent) {
      activeWebApp.onEvent("themeChanged", updateTheme);
    }

    const mediaQuery = typeof window !== "undefined" ? window.matchMedia?.("(prefers-color-scheme: dark)") : null;
    const handleMediaChange = () => {
      if (!activeWebApp?.colorScheme) {
        updateTheme();
      }
    };
    mediaQuery?.addEventListener?.("change", handleMediaChange);

    return () => {
      activeWebApp?.offEvent?.("themeChanged", updateTheme);
      mediaQuery?.removeEventListener?.("change", handleMediaChange);
    };
  }, [activeWebApp]);
}
