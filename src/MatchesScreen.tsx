import { ChevronLeft, Sparkles, User } from "lucide-react";
import { useCallback, useMemo, type MouseEvent as ReactMouseEvent } from "react";
import type { ApplicationSummary } from "./api";
import { MatchCardView } from "./MatchCardView";
import { getCardMatches, type CardMatch } from "./matches";

interface MatchesScreenProps {
  /** The application the matches belong to; undefined when it is no longer in the list. */
  app: ApplicationSummary | undefined;
  /** Message about a failed action on this screen (e.g. withdraw), if any. */
  errorMessage: string | null;
  /** The application is active, so its requests can be withdrawn. */
  canWithdraw: boolean;
  /** Id of the request whose withdrawal is in progress, if any. */
  withdrawingLeadId: string | null;
  /** Id of the content section: the target of the skip link and of the screen's focus. */
  contentId: string;
  /**
   * Draw an arrow back. Inside Telegram its own back button is in the header of the Mini App,
   * and a second one would only double it; the page has its own where there is none.
   */
  showBackButton: boolean;
  onBack: () => void;
  onOpenLink: (url: string) => void;
  /** Withdraws the request one card belongs to; the others of the application keep searching. */
  onWithdrawLead: (submissionId: string, match: CardMatch) => void;
  onSkipToContent: (event: ReactMouseEvent<HTMLAnchorElement>) => void;
}

/**
 * The matches found for one application, each as the card the bot sent about it, and each
 * with its own "Отписаться" (an application can hold several requests, "1+1 or 1+2"). The
 * whole application is withdrawn from the list of applications.
 */
export function MatchesScreen({
  app,
  errorMessage,
  canWithdraw,
  withdrawingLeadId,
  contentId,
  showBackButton,
  onBack,
  onOpenLink,
  onWithdrawLead,
  onSkipToContent,
}: MatchesScreenProps) {
  const matches = useMemo(() => (app ? getCardMatches(app) : []), [app]);

  // One function for all cards, so a card is drawn again only when its own state changes.
  const submissionId = app?.submission_id;
  const withdrawLead = useCallback(
    (match: CardMatch) => {
      if (submissionId !== undefined) {
        onWithdrawLead(submissionId, match);
      }
    },
    [submissionId, onWithdrawLead],
  );

  return (
    <main id="main-content" className="app-shell" tabIndex={-1}>
      <a href={`#${contentId}`} className="skip-link" onClick={onSkipToContent}>
        Перейти к основному содержимому
      </a>

      <header className="app-header">
        <div className="brand-header-left">
          {showBackButton && (
            <button
              className="header-back-btn"
              type="button"
              onClick={onBack}
              aria-label="Назад к моим заявкам"
            >
              <ChevronLeft className="app-icon app-icon--md" />
            </button>
          )}
          <div className="brand-logo-text">
            <span>REALTY</span>
            <span>MATCH</span>
          </div>
        </div>

        <div className="brand-header-right">
          <span className="location-selector-pill">
            <span className="visually-hidden">Регион: </span>
            <span>Батуми</span>
          </span>

          <button
            className="header-account-btn active"
            type="button"
            onClick={onBack}
            aria-label="Мои заявки и аккаунт"
            title="Мои заявки"
          >
            <User className="app-icon app-icon--md" />
          </button>
        </div>
      </header>

      <section
        id={contentId}
        tabIndex={-1}
        className="matches-screen"
        aria-labelledby="matches-heading"
      >
        <div className="my-apps-header-block">
          <h1 id="matches-heading" className="my-apps-title" tabIndex={-1}>
            Совпадения
          </h1>
        </div>

        {app && <p className="matches-request-text">{app.text}</p>}

        {errorMessage && (
          <p className="account-error-text" role="alert">
            {errorMessage}
          </p>
        )}

        {matches.length > 0 ? (
          <div className="matches-list" role="list">
            {matches.map((match) => (
              <MatchCardView
                key={match.matchId}
                match={match}
                canWithdraw={canWithdraw && match.leadActive}
                isWithdrawing={withdrawingLeadId === match.leadId}
                isLocked={withdrawingLeadId !== null}
                onOpenLink={onOpenLink}
                onWithdraw={withdrawLead}
              />
            ))}
          </div>
        ) : (
          <div className="empty-applications-card">
            <div className="empty-applications-icon" aria-hidden="true">
              <Sparkles className="app-icon app-icon--lg" />
            </div>
            <h2 className="empty-applications-title">
              {app ? "Пока нет совпадений" : "Заявка не найдена"}
            </h2>
            <p className="empty-applications-text">
              {app
                ? "Как только появится подходящий вариант, мы пришлём его в Telegram."
                : "Вернитесь к списку заявок и откройте её снова."}
            </p>
            <button type="button" className="pill-cta-btn" onClick={onBack}>
              К моим заявкам
            </button>
          </div>
        )}
      </section>
    </main>
  );
}
