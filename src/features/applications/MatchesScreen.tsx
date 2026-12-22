import { Sparkles } from "lucide-react";
import { useCallback, useMemo } from "react";
import type { ApplicationSummary, ContactTap } from "../../api";
import { AppHeader } from "../../components/AppHeader";
import { SkipLink } from "../../components/SkipLink";
import { useI18n } from "../../i18n/context";
import type { Message } from "../../i18n/types";
import { SCREEN_CONTENT_ID } from "../../screen";
import { MatchCardView } from "./MatchCardView";
import { getCardMatches, type CardMatch } from "./matches";

interface MatchesScreenProps {
  /** The application the matches belong to; undefined when it is no longer in the list. */
  app: ApplicationSummary | undefined;
  /** Message about a failed action on this screen (e.g. withdraw), if any. */
  errorMessage: Message | null;
  /** The application is active, so its requests can be withdrawn. */
  canWithdraw: boolean;
  /** Id of the request whose withdrawal is in progress, if any. */
  withdrawingLeadId: string | null;
  /**
   * Draw an arrow back. Inside Telegram its own back button is in the header of the Mini App,
   * and a second one would only double it; the page has its own where there is none.
   */
  showBackButton: boolean;
  onBack: () => void;
  onOpenLink: (url: string, tap: ContactTap) => void;
  /** Withdraws the request one card belongs to; the others of the application keep searching. */
  onWithdrawLead: (submissionId: string, match: CardMatch) => void;
}

/**
 * The matches found for one application, each as the card the bot sent about it, and each
 * with its own "withdraw" button (an application can hold several requests, "1+1 or 1+2"). The
 * whole application is withdrawn from the list of applications.
 */
export function MatchesScreen({
  app,
  errorMessage,
  canWithdraw,
  withdrawingLeadId,
  showBackButton,
  onBack,
  onOpenLink,
  onWithdrawLead,
}: MatchesScreenProps) {
  const { t, tm } = useI18n();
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
      <SkipLink />

      <AppHeader
        backButton={
          showBackButton ? { label: t("nav.backToApplications"), onClick: onBack } : undefined
        }
        accountButton={{ onClick: onBack, active: true }}
      />

      <section
        id={SCREEN_CONTENT_ID}
        tabIndex={-1}
        className="matches-screen"
        aria-labelledby="matches-heading"
      >
        <div className="my-apps-header-block">
          <h1 id="matches-heading" className="my-apps-title" tabIndex={-1}>
            {t("matches.title")}
          </h1>
        </div>

        {app && <p className="matches-request-text">{app.text}</p>}

        {errorMessage && (
          <p className="account-error-text" role="alert">
            {tm(errorMessage)}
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
              {app ? t("matches.emptyTitle") : t("matches.notFoundTitle")}
            </h2>
            <p className="empty-applications-text">
              {app
                ? t("matches.emptyText")
                : t("matches.notFoundText")}
            </p>
            <button type="button" className="pill-cta-btn" onClick={onBack}>
              {t("matches.toApplications")}
            </button>
          </div>
        )}
      </section>
    </main>
  );
}
