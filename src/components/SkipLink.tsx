import { SCREEN_CONTENT_ID, skipToContent } from "../screen";

/** The first thing on every screen: jumps over the header to the content of the screen. */
export function SkipLink() {
  return (
    <a href={`#${SCREEN_CONTENT_ID}`} className="skip-link" onClick={skipToContent}>
      Перейти к основному содержимому
    </a>
  );
}
