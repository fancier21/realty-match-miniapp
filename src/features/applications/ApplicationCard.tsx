import { ArrowRight, Calendar, Sparkles, Trash2 } from "lucide-react";
import { memo } from "react";
import type { ApplicationSummary } from "../../api";
import { useI18n } from "../../i18n/context";
import { summarizeMatches } from "./matches";
import { STATUS_META, getEffectiveStatus } from "./status";

function formatDate(dateString: string): string {
  try {
    const d = new Date(dateString);
    if (isNaN(d.getTime())) return "";
    const day = String(d.getDate()).padStart(2, "0");
    const month = String(d.getMonth() + 1).padStart(2, "0");
    const year = d.getFullYear();
    return `${day}.${month}.${year}`;
  } catch {
    return "";
  }
}

interface ApplicationCardProps {
  app: ApplicationSummary;
  isWithdrawing: boolean;
  onWithdraw: (submissionId: string) => void;
  onOpenMatches: (submissionId: string) => void;
}

export const ApplicationCard = memo(function ApplicationCard({
  app,
  isWithdrawing,
  onWithdraw,
  onOpenMatches,
}: ApplicationCardProps) {
  const { t } = useI18n();
  const dateStr = formatDate(app.created_at);
  const meta = STATUS_META[getEffectiveStatus(app)];
  const { count: matchCount, latest: latestMatchTime } = summarizeMatches(app);

  return (
    <div role="listitem">
      <article className="application-card">
        <div className="application-card-header">
          <span className={`status-badge ${meta.className}`}>{t(meta.labelKey)}</span>
        </div>

        <p className="application-card-text">{app.text}</p>

        {matchCount > 0 && (
          <button
            type="button"
            className="card-matches-btn"
            onClick={() => onOpenMatches(app.submission_id)}
          >
            <span className="card-matches-label">
              <Sparkles className="app-icon app-icon--xs" aria-hidden="true" />
              <span className="card-matches-text">
                <span>
                  {t("card.matches", { count: matchCount })}
                  <span className="visually-hidden"> {t("card.matchesA11y", { date: dateStr })}</span>
                </span>
                {latestMatchTime && (
                  <span className="card-matches-latest">
                    {" "}
                    {t("card.latest", { time: latestMatchTime })}
                  </span>
                )}
              </span>
            </span>
            <ArrowRight className="app-icon app-icon--xs" aria-hidden="true" />
          </button>
        )}

        <div className="application-card-footer">
          <div className="application-card-date">
            <Calendar className="app-icon app-icon--xs" />
            <span>{dateStr}</span>
          </div>

          {meta.canWithdraw && (
            <button
              type="button"
              className="card-delete-btn"
              disabled={isWithdrawing}
              onClick={() => void onWithdraw(app.submission_id)}
              aria-label={
                isWithdrawing ? t("card.withdrawingAria") : t("card.withdrawAria", { date: dateStr })
              }
            >
              <Trash2 className="app-icon app-icon--xs" />
              <span>{isWithdrawing ? t("card.withdrawing") : t("card.withdraw")}</span>
            </button>
          )}
        </div>
      </article>
    </div>
  );
});
