import { AlertCircle, ArrowRight, Search, User } from "lucide-react";
import type { KeyboardEvent as ReactKeyboardEvent } from "react";
import { getApplicationsLoadErrorMessage, type ApiErrorKind, type ApplicationSummary } from "../../api";
import { AppHeader } from "../../components/AppHeader";
import { SkipLink } from "../../components/SkipLink";
import { useI18n } from "../../i18n/context";
import type { Message } from "../../i18n/types";
import { SCREEN_CONTENT_ID } from "../../screen";
import { ApplicationCard } from "./ApplicationCard";
import { APPS_TABS, type AppsTab } from "./status";
import type { ApplicationsState } from "./useApplications";

const appsTabId = (tab: AppsTab) => `apps-tab-${tab}`;
const APPS_TABPANEL_ID = "apps-tabpanel";

// The session itself is the problem: retrying cannot help, the app has to be reopened.
const SESSION_ERROR_KINDS: ReadonlySet<ApiErrorKind> = new Set<ApiErrorKind>([
  "expired_session",
  "invalid_session",
  "invalid_start_param",
]);

interface AccountScreenProps {
  /** The name Telegram gives the person, if any. */
  userName: string | null;
  appsState: ApplicationsState;
  activeTab: AppsTab;
  activeApps: ApplicationSummary[];
  archivedApps: ApplicationSummary[];
  displayedApps: ApplicationSummary[];
  /** Message about a failed action on this screen (e.g. withdraw), if any. */
  accountError: Message | null;
  /** Id of the application whose withdrawal is in progress, if any. */
  withdrawingId: string | null;
  /** Draw an arrow back in the header: Telegram has no back button of its own here (a browser). */
  showBackButton: boolean;
  /** The app can be closed (Telegram's `close`): the way out of an error that retrying cannot fix. */
  canCloseApp: boolean;
  onTabChange: (tab: AppsTab) => void;
  onBack: () => void;
  onCloseApp: () => void;
  onReload: () => void;
  onWithdraw: (submissionId: string) => void;
  onOpenMatches: (submissionId: string) => void;
  onNewApplication: () => void;
}

/** Screen 5: "My applications", the person's applications in two tabs. */
export function AccountScreen({
  userName,
  appsState,
  activeTab,
  activeApps,
  archivedApps,
  displayedApps,
  accountError,
  withdrawingId,
  showBackButton,
  canCloseApp,
  onTabChange,
  onBack,
  onCloseApp,
  onReload,
  onWithdraw,
  onOpenMatches,
  onNewApplication,
}: AccountScreenProps) {
  const { t, tm } = useI18n();
  // Keyboard support for the tabs (WAI-ARIA tabs pattern, automatic activation).
  function handleTabKeyDown(event: ReactKeyboardEvent<HTMLDivElement>) {
    const current = APPS_TABS.indexOf(activeTab);
    let next: number;
    switch (event.key) {
      case "ArrowRight":
        next = (current + 1) % APPS_TABS.length;
        break;
      case "ArrowLeft":
        next = (current - 1 + APPS_TABS.length) % APPS_TABS.length;
        break;
      case "Home":
        next = 0;
        break;
      case "End":
        next = APPS_TABS.length - 1;
        break;
      default:
        return;
    }
    event.preventDefault();
    onTabChange(APPS_TABS[next]);
    document.getElementById(appsTabId(APPS_TABS[next]))?.focus();
  }

  return (
    <main id="main-content" className="app-shell" tabIndex={-1}>
      <SkipLink />

      {/* Top Header */}
      <AppHeader
        backButton={
          showBackButton ? { label: t("nav.backToRole"), onClick: onBack } : undefined
        }
        accountButton={{ onClick: onBack, active: true, current: true }}
      />

      <section id={SCREEN_CONTENT_ID} tabIndex={-1} className="account-screen" aria-labelledby="my-apps-heading">
        <div className="my-apps-header-block">
          {userName && (
            <div className="user-profile-badge">
              <User className="app-icon app-icon--xs" />
              <span>{userName}</span>
            </div>
          )}
          <h1 id="my-apps-heading" className="my-apps-title" tabIndex={-1}>
            {t("common.myApplications")}
          </h1>
        </div>

        {/* Segmented Control Tabs */}
        <div
          className="segmented-tab-row"
          role="tablist"
          aria-label={t("account.tabsLabel")}
          data-tab={activeTab}
          onKeyDown={handleTabKeyDown}
        >
          {/* The highlight of the open tab: one element that slides, not a colour change of two. */}
          <span className="segmented-tab-thumb" aria-hidden="true" />
          <button
            type="button"
            role="tab"
            id={appsTabId("active")}
            aria-selected={activeTab === "active"}
            aria-controls={APPS_TABPANEL_ID}
            tabIndex={activeTab === "active" ? 0 : -1}
            className={`segmented-tab-item ${activeTab === "active" ? "active" : ""}`}
            onClick={() => onTabChange("active")}
          >
            <span>{t("account.tab.active")}</span>
            {activeApps.length > 0 && (
              <span className="segmented-tab-count">({activeApps.length})</span>
            )}
          </button>
          <button
            type="button"
            role="tab"
            id={appsTabId("archive")}
            aria-selected={activeTab === "archive"}
            aria-controls={APPS_TABPANEL_ID}
            tabIndex={activeTab === "archive" ? 0 : -1}
            className={`segmented-tab-item ${activeTab === "archive" ? "active" : ""}`}
            onClick={() => onTabChange("archive")}
          >
            <span>{t("account.tab.archive")}</span>
            {archivedApps.length > 0 && (
              <span className="segmented-tab-count">({archivedApps.length})</span>
            )}
          </button>
        </div>

        {accountError && (
          <p className="account-error-text" role="alert">
            {tm(accountError)}
          </p>
        )}

        {/* Applications List */}
        <div
          role="tabpanel"
          id={APPS_TABPANEL_ID}
          aria-labelledby={appsTabId(activeTab)}
          tabIndex={0}
        >
          {/* Keyed, so the list is drawn anew and fades in when the tab changes (or when it arrives),
              instead of one tab's cards being swapped for the other's in a single frame. The loading
              and error notices keep their own key: they are live regions, and a tab change must not
              announce them again. */}
          <div key={appsState.status === "ready" ? activeTab : appsState.status} className="tab-content">
            {appsState.status === "loading" ? (
              <div className="empty-applications-card" role="status">
                <p className="empty-applications-text">{t("account.loading")}</p>
              </div>
            ) : appsState.status === "error" ? (
              <div className="empty-applications-card" role="alert">
                <div className="empty-applications-icon" aria-hidden="true">
                  <AlertCircle className="app-icon app-icon--lg" />
                </div>
                <h2 className="empty-applications-title">{t("account.loadFailed")}</h2>
                <p className="empty-applications-text">
                  {tm(getApplicationsLoadErrorMessage(appsState.kind, appsState.retryAfterSeconds))}
                </p>
                {appsState.kind && SESSION_ERROR_KINDS.has(appsState.kind) && canCloseApp ? (
                  <button type="button" className="pill-cta-btn" onClick={onCloseApp}>
                    {t("common.close")} <ArrowRight className="app-icon app-icon--sm btn-arrow" />
                  </button>
                ) : (
                  <button type="button" className="pill-cta-btn" onClick={onReload}>
                    {t("common.retry")} <ArrowRight className="app-icon app-icon--sm btn-arrow" />
                  </button>
                )}
              </div>
            ) : displayedApps.length > 0 ? (
              <div className="applications-list" role="list">
                {displayedApps.map((app) => (
                  <ApplicationCard
                    key={app.submission_id}
                    app={app}
                    isWithdrawing={withdrawingId === app.submission_id}
                    onWithdraw={onWithdraw}
                    onOpenMatches={onOpenMatches}
                  />
                ))}
              </div>
            ) : (
              <div className="empty-applications-card">
                <div className="empty-applications-icon" aria-hidden="true">
                  <Search className="app-icon app-icon--lg" />
                </div>
                <h2 className="empty-applications-title">
                  {activeTab === "active" ? t("account.empty.activeTitle") : t("account.empty.archiveTitle")}
                </h2>
                <p className="empty-applications-text">
                  {activeTab === "active"
                    ? t("account.empty.activeText")
                    : t("account.empty.archiveText")}
                </p>
                {activeTab === "active" && (
                  <button
                    type="button"
                    className="pill-cta-btn"
                    onClick={onNewApplication}
                  >
                    {t("account.newApplication")} <ArrowRight className="app-icon app-icon--sm btn-arrow" />
                  </button>
                )}
              </div>
            )}
          </div>
        </div>
      </section>
    </main>
  );
}
