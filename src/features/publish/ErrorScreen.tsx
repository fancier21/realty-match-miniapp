import { AlertCircle, ArrowRight } from "lucide-react";
import { useI18n } from "../../i18n/context";
import type { Message } from "../../i18n/types";

interface ErrorScreenProps {
  error: Message | null;
  onRetry: () => void;
  onEdit: () => void;
}

/** Screen 4: the application was not sent. */
export function ErrorScreen({ error, onRetry, onEdit }: ErrorScreenProps) {
  const { t, tm } = useI18n();
  return (
    <main id="main-content" className="app-shell" tabIndex={-1}>
      <section className="error-screen" aria-labelledby="error-heading-title">
        <div className="error-badge-circle" aria-hidden="true">
          <AlertCircle className="app-icon app-icon--xl" />
        </div>

        <h1 id="error-heading-title" className="error-title" tabIndex={-1}>{t("errorScreen.title")}</h1>

        <p className="error-description">
          {error ? tm(error) : t("errorScreen.fallback")}
        </p>

        <div className="error-actions-group">
          <button
            className="pill-cta-btn"
            type="button"
            onClick={onRetry}
            aria-label={t("errorScreen.retryAria")}
          >
            {t("common.retry")} <ArrowRight className="app-icon app-icon--sm btn-arrow" />
          </button>
          <button
            className="secondary-pill-btn"
            type="button"
            onClick={onEdit}
            aria-label={t("errorScreen.editAria")}
          >
            {t("errorScreen.edit")}
          </button>
        </div>
      </section>
    </main>
  );
}
