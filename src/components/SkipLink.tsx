import { useI18n } from "../i18n/context";
import { SCREEN_CONTENT_ID, skipToContent } from "../screen";

/** The first thing on every screen: jumps over the header to the content of the screen. */
export function SkipLink() {
  const { t } = useI18n();
  return (
    <a href={`#${SCREEN_CONTENT_ID}`} className="skip-link" onClick={skipToContent}>
      {t("a11y.skipToContent")}
    </a>
  );
}
