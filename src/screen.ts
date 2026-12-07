import type { MouseEvent as ReactMouseEvent } from "react";

/** What the Mini App shows. "submitting" is the form while its request is on the way. */
export type Screen =
  | "direction"
  | "form"
  | "submitting"
  | "success"
  | "error"
  | "account"
  | "matches";

/** Skip-link target: the screen's content section, i.e. right after the header. */
export const SCREEN_CONTENT_ID = "screen-content";

export function skipToContent(event: ReactMouseEvent<HTMLAnchorElement>) {
  // Never let the browser follow the "#..." link: Telegram keeps its launch
  // params (tgWebAppData, ...) in location.hash.
  event.preventDefault();
  document.getElementById(SCREEN_CONTENT_ID)?.focus();
}
