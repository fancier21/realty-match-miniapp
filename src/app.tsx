import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { reportContactTap, reportMiniAppVisit, type ContactTap } from "./api";
import { AccountScreen } from "./features/applications/AccountScreen";
import { MatchesScreen } from "./features/applications/MatchesScreen";
import { STATUS_META, getEffectiveStatus } from "./features/applications/status";
import { useApplications } from "./features/applications/useApplications";
import { ErrorScreen } from "./features/publish/ErrorScreen";
import { PublishScreen } from "./features/publish/PublishScreen";
import { SuccessScreen } from "./features/publish/SuccessScreen";
import { usePublishFlow } from "./features/publish/usePublishFlow";
import type { Screen } from "./screen";
import { getInitData, getTelegramWebApp, openTelegramLink, type TelegramWebApp } from "./telegram";
import { useTelegramTheme } from "./useTelegramTheme";

interface AppProps {
  webApp: TelegramWebApp | null;
}

/**
 * Which screen is open, and the moves between them. What a screen shows and does lives with its
 * feature (features/publish, features/applications); this holds only what several of them share.
 */
function App({ webApp: initialWebApp }: AppProps) {
  const [screen, setScreen] = useState<Screen>("direction");
  // The application whose matches are open on the "matches" screen.
  const [matchesSubmissionId, setMatchesSubmissionId] = useState<string | null>(null);

  const activeWebApp = getTelegramWebApp() ?? initialWebApp;
  // Inside Telegram the back button is its own (see the effect below), shown in the header of
  // the Mini App. The page draws an arrow back only where Telegram has none, e.g. in a browser.
  const hasNativeBackButton = Boolean(activeWebApp?.BackButton);
  const initData = getInitData(activeWebApp);

  const flow = usePublishFlow({ webApp: activeWebApp, screen, setScreen });
  const apps = useApplications({
    webApp: activeWebApp,
    initData,
    isOpen: screen === "account",
  });
  const { applications, clearError: clearAppsError } = apps;

  useTelegramTheme(activeWebApp);

  const tgUser = useMemo(() => activeWebApp?.initDataUnsafe?.user, [activeWebApp]);
  const userName = useMemo(() => {
    if (!tgUser) return null;
    return tgUser.first_name
      ? `${tgUser.first_name}${tgUser.last_name ? ` ${tgUser.last_name}` : ""}`
      : tgUser.username
      ? `@${tgUser.username}`
      : null;
  }, [tgUser]);

  const openMatches = useCallback(
    (submissionId: string) => {
      clearAppsError();
      setMatchesSubmissionId(submissionId);
      setScreen("matches");
    },
    [clearAppsError],
  );

  // Once per launch: tell the backend the app was opened. People who only look around never
  // call it otherwise, and it is how a link's source tag (start parameter) gets counted.
  const visitReportedRef = useRef(false);
  useEffect(() => {
    if (!initData || visitReportedRef.current) {
      return;
    }
    visitReportedRef.current = true;
    void reportMiniAppVisit(initData);
  }, [initData]);

  // Links on the matches screen (a contact, the original post) are Telegram links. The tap is
  // reported first and is not waited for: the link may take the person out of the Mini App.
  const openLinkInTelegram = useCallback(
    (url: string, tap: ContactTap) => {
      void reportContactTap(initData, tap);
      openTelegramLink(activeWebApp, url);
    },
    [activeWebApp, initData],
  );

  // Move focus to the new screen's heading, so screen-reader and keyboard users land
  // at the top of the new content instead of on a button that no longer exists.
  // Skipped on first render and while the form cycles form <-> submitting (the form stays
  // mounted there and the user's focus is on the submit button).
  const previousScreenRef = useRef<Screen>(screen);
  useEffect(() => {
    const previous = previousScreenRef.current;
    previousScreenRef.current = screen;
    if (previous === screen) {
      return;
    }
    const staysOnForm =
      (previous === "form" || previous === "submitting") &&
      (screen === "form" || screen === "submitting");
    if (staysOnForm) {
      return;
    }
    document.querySelector<HTMLElement>("main h1")?.focus({ preventScroll: true });
  }, [screen]);

  // Telegram Native BackButton integration
  useEffect(() => {
    const backButton = activeWebApp?.BackButton;
    if (!backButton) {
      return;
    }

    if (screen === "form" || screen === "account" || screen === "matches") {
      backButton.show();
      const onBack = () => {
        if (screen === "matches") {
          closeMatches();
        } else {
          goBackToDirection();
        }
      };
      backButton.onClick(onBack);
      return () => {
        backButton.offClick(onBack);
        backButton.hide();
      };
    } else {
      backButton.hide();
    }
  }, [screen, activeWebApp]);

  function openAccount() {
    apps.startLoading();
    setScreen("account");
  }

  function goBackToDirection() {
    if (screen === "submitting") {
      return;
    }

    flow.dismissProblems();
    apps.clearError();
    setScreen("direction");
  }

  // Back from the matches to the list of applications (which is still loaded).
  function closeMatches() {
    apps.clearError();
    setMatchesSubmissionId(null);
    setScreen("account");
  }

  function closeApp() {
    activeWebApp?.disableClosingConfirmation?.();
    if (activeWebApp?.close) {
      activeWebApp.close();
      return;
    }

    setScreen("direction");
    flow.resetDraft();
  }

  function openAccountFromSuccess() {
    flow.resetDraft();
    openAccount();
  }

  if (screen === "success") {
    return (
      <SuccessScreen
        direction={flow.direction}
        onOpenAccount={openAccountFromSuccess}
        onClose={closeApp}
      />
    );
  }

  if (screen === "error") {
    return <ErrorScreen error={flow.error} onRetry={flow.retry} onEdit={flow.editSubmission} />;
  }

  if (screen === "matches") {
    const matchesApp = applications.find((app) => app.submission_id === matchesSubmissionId);
    return (
      <MatchesScreen
        app={matchesApp}
        errorMessage={apps.error}
        canWithdraw={matchesApp ? STATUS_META[getEffectiveStatus(matchesApp)].canWithdraw : false}
        withdrawingLeadId={apps.withdrawingLeadId}
        showBackButton={!hasNativeBackButton}
        onBack={closeMatches}
        onOpenLink={openLinkInTelegram}
        onWithdrawLead={apps.withdrawLead}
      />
    );
  }

  if (screen === "account") {
    return (
      <AccountScreen
        userName={userName}
        appsState={apps.state}
        activeTab={apps.activeTab}
        activeApps={apps.activeApps}
        archivedApps={apps.archivedApps}
        displayedApps={apps.displayedApps}
        accountError={apps.error}
        withdrawingId={apps.withdrawingId}
        showBackButton={!hasNativeBackButton}
        canCloseApp={Boolean(activeWebApp?.close)}
        onTabChange={apps.setActiveTab}
        onBack={goBackToDirection}
        onCloseApp={closeApp}
        onReload={apps.reload}
        onWithdraw={apps.withdraw}
        onOpenMatches={openMatches}
        onNewApplication={() => setScreen("direction")}
      />
    );
  }

  return (
    <PublishScreen
      screen={screen}
      flow={flow}
      webApp={activeWebApp}
      showBackButton={!hasNativeBackButton}
      onOpenAccount={openAccount}
      onBack={goBackToDirection}
    />
  );
}

export default App;
