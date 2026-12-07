import { AlertCircle, ArrowRight } from "lucide-react";

interface ErrorScreenProps {
  error: string | null;
  onRetry: () => void;
  onEdit: () => void;
}

/** Screen 4: the application was not sent. */
export function ErrorScreen({ error, onRetry, onEdit }: ErrorScreenProps) {
  return (
    <main id="main-content" className="app-shell" tabIndex={-1}>
      <section className="error-screen" aria-labelledby="error-heading-title">
        <div className="error-badge-circle" aria-hidden="true">
          <AlertCircle className="app-icon app-icon--xl" />
        </div>

        <h1 id="error-heading-title" className="error-title" tabIndex={-1}>Не получилось отправить</h1>

        <p className="error-description">
          {error ?? "Попробуйте ещё раз."}
        </p>

        <div className="error-actions-group">
          <button
            className="pill-cta-btn"
            type="button"
            onClick={onRetry}
            aria-label="Повторить отправку заявки"
          >
            Повторить <ArrowRight className="app-icon app-icon--sm btn-arrow" />
          </button>
          <button
            className="secondary-pill-btn"
            type="button"
            onClick={onEdit}
            aria-label="Вернуться к редактированию заявки"
          >
            Изменить заявку
          </button>
        </div>
      </section>
    </main>
  );
}
