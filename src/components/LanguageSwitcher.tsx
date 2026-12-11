import { useRef, useState } from "react";
import { useI18n } from "../i18n/context";
import { LANGUAGES, LANGUAGE_BADGES, LANGUAGE_NAMES, isLanguage } from "../i18n/languages";

/**
 * The language of the app, always in the header. A native <select> lies invisibly over a round
 * badge: the system's own list opens on tap (right for a phone, accessible without any work of
 * ours) and nothing is added to the bundle for a custom menu.
 *
 * Focus: a select keeps the focus once its list has closed, and browsers draw the focus ring on a
 * select even after a tap or a click. So the ring is the keyboard's only (`--keyboard`), and a
 * language chosen from the list with a pointer takes the focus off the select altogether.
 */
export function LanguageSwitcher() {
  const { language, t, setLanguage } = useI18n();
  const [keyboard, setKeyboard] = useState(false);
  const byPointer = useRef(false);

  return (
    <div className={keyboard ? "language-switcher language-switcher--keyboard" : "language-switcher"}>
      <span className="language-switcher-badge" aria-hidden="true">
        {LANGUAGE_BADGES[language]}
      </span>
      <select
        className="language-switcher-select"
        value={language}
        aria-label={t("header.languageLabel")}
        onPointerDown={() => {
          byPointer.current = true;
          setKeyboard(false);
        }}
        onKeyDown={() => {
          byPointer.current = false;
          setKeyboard(true);
        }}
        onFocus={() => {
          if (!byPointer.current) {
            setKeyboard(true);
          }
        }}
        onBlur={() => {
          byPointer.current = false;
          setKeyboard(false);
        }}
        onChange={(event) => {
          const chosen = event.target.value;
          if (isLanguage(chosen)) {
            void setLanguage(chosen);
          }
          // Chosen from the list with a finger or a mouse: the list is closed, the matter is
          // done, nothing is left to hold the focus. (With the arrow keys it stays: the next
          // press is still meant for the select.)
          if (byPointer.current) {
            event.target.blur();
          }
        }}
      >
        {LANGUAGES.map((code) => (
          <option key={code} value={code} lang={code}>
            {LANGUAGE_NAMES[code]}
          </option>
        ))}
      </select>
    </div>
  );
}
