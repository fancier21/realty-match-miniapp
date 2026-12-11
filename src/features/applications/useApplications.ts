import { useCallback, useEffect, useMemo, useState } from "react";
import {
  ApiError,
  fetchMyApplications,
  getUserFacingApiError,
  withdrawApplication,
  withdrawApplicationLead,
  type ApiErrorKind,
  type ApplicationSummary,
} from "../../api";
import { useI18n } from "../../i18n/context";
import type { Message } from "../../i18n/types";
import { confirmAction, type TelegramWebApp } from "../../telegram";
import {
  markApplicationWithdrawn,
  markLeadWithdrawn,
  withdrawLeadConfirmMessage,
  type CardMatch,
} from "./matches";
import { STATUS_META, getEffectiveStatus, type AppsTab } from "./status";

const WITHDRAW_FALLBACK_ERROR: Message = { key: "error.withdrawFailed" };
// Only these error kinds have a message that makes sense for a withdraw action;
// everything else (e.g. request_failed) would read "could not send the application".
const WITHDRAW_ERROR_KINDS_WITH_OWN_MESSAGE: ReadonlySet<ApiErrorKind> = new Set<ApiErrorKind>([
  "timeout",
  "network_error",
  "rate_limited",
  "expired_session",
  "invalid_session",
  "not_found",
]);

function getWithdrawErrorMessage(error: unknown): Message {
  return error instanceof ApiError && WITHDRAW_ERROR_KINDS_WITH_OWN_MESSAGE.has(error.kind)
    ? getUserFacingApiError(error)
    : WITHDRAW_FALLBACK_ERROR;
}

export type ApplicationsState =
  | { status: "loading" }
  | { status: "error"; kind?: ApiErrorKind; retryAfterSeconds?: number }
  | { status: "ready"; items: ApplicationSummary[] };

// Stable reference so memoized selectors don't recompute while there is no data.
const EMPTY_APPLICATIONS: ApplicationSummary[] = [];

interface UseApplicationsOptions {
  webApp: TelegramWebApp | null;
  initData: string;
  /** The "Мои заявки" screen is open: the list is fetched while it is (and again on reload). */
  isOpen: boolean;
}

/**
 * The list of the person's applications and what can be done with it: the tabs, withdrawing a
 * whole application or one request of it. Its state outlives the screens that draw it, so the
 * list, its tab and its error are still there when the matches of an application are closed.
 */
export function useApplications({ webApp, initData, isOpen }: UseApplicationsOptions) {
  const { t, tm } = useI18n();
  // My Applications state
  // Starts as "loading": entering the screen goes through openAccount(), which
  // also resets it, so the empty state is never flashed before the fetch starts.
  const [appsState, setAppsState] = useState<ApplicationsState>({ status: "loading" });
  const [appsReloadToken, setAppsReloadToken] = useState(0);
  const [activeTab, setActiveTab] = useState<AppsTab>("active");
  const [withdrawingId, setWithdrawingId] = useState<string | null>(null);
  // The request (lead) of an application whose withdrawal from a match card is in progress.
  const [withdrawingLeadId, setWithdrawingLeadId] = useState<string | null>(null);
  // A Message, put into words by the screen in the language it is in when it draws it.
  const [accountError, setAccountError] = useState<Message | null>(null);

  // Fetch applications while the My Applications screen is open (or on retry).
  // `cancelled` guards against stale responses after leaving the screen.
  useEffect(() => {
    if (!isOpen) {
      return;
    }

    let cancelled = false;
    fetchMyApplications(initData)
      .then((res) => {
        if (cancelled) {
          return;
        }
        // fetchMyApplications never rejects: HTTP/network failures are reported
        // as { success: false }, which must not be shown as "no applications".
        setAppsState(
          res.success
            ? { status: "ready", items: res.applications ?? [] }
            : { status: "error", kind: res.error, retryAfterSeconds: res.retryAfterSeconds },
        );
      })
      .catch(() => {
        if (!cancelled) {
          setAppsState({ status: "error" });
        }
      });

    return () => {
      cancelled = true;
    };
  }, [isOpen, initData, appsReloadToken]);

  const applications = appsState.status === "ready" ? appsState.items : EMPTY_APPLICATIONS;

  const activeApps = useMemo(
    () => applications.filter((app) => STATUS_META[getEffectiveStatus(app)].tab === "active"),
    [applications],
  );

  const archivedApps = useMemo(
    () => applications.filter((app) => STATUS_META[getEffectiveStatus(app)].tab === "archive"),
    [applications],
  );

  const displayedApps = activeTab === "active" ? activeApps : archivedApps;

  const handleWithdraw = useCallback(async (submissionId: string) => {
    const confirmMsg = t("confirm.withdrawApplication");
    const doWithdraw = async () => {
      setAccountError(null);
      setWithdrawingId(submissionId);
      try {
        await withdrawApplication(initData, submissionId);
        // The whole application, with every request it holds, as the backend now lists it.
        setAppsState((prev) =>
          prev.status === "ready"
            ? {
                status: "ready",
                items: prev.items.map((item) =>
                  item.submission_id === submissionId ? markApplicationWithdrawn(item) : item,
                ),
              }
            : prev,
        );
      } catch (err) {
        // `error` is only rendered on the form/error screens, so use a
        // dedicated message that is visible on the account screen.
        setAccountError(getWithdrawErrorMessage(err));
      } finally {
        setWithdrawingId(null);
      }
    };

    confirmAction(webApp, confirmMsg, () => void doWithdraw());
  }, [webApp, initData, t]);

  // The "Снять заявку с поиска" of a match card ends one request of the application ("1+1" but not "1+2"),
  // like the button under the bot's message; the other requests keep searching.
  const handleWithdrawLead = useCallback(
    (submissionId: string, match: CardMatch) => {
      const doWithdraw = async () => {
        setAccountError(null);
        setWithdrawingLeadId(match.leadId);
        try {
          await withdrawApplicationLead(initData, submissionId, match.leadId);
          setAppsState((prev) =>
            prev.status === "ready"
              ? {
                  status: "ready",
                  items: prev.items.map((item) =>
                    item.submission_id === submissionId
                      ? markLeadWithdrawn(item, match.leadId)
                      : item,
                  ),
                }
              : prev,
          );
        } catch (err) {
          setAccountError(getWithdrawErrorMessage(err));
        } finally {
          setWithdrawingLeadId(null);
        }
      };

      confirmAction(webApp, tm(withdrawLeadConfirmMessage(match.card)), () => void doWithdraw());
    },
    [webApp, initData, tm],
  );

  const clearError = useCallback(() => setAccountError(null), []);

  // Entering the screen: "loading" (never the empty state) until the fetch has answered.
  function startLoading() {
    setAccountError(null);
    setAppsState({ status: "loading" });
  }

  function reload() {
    startLoading();
    setAppsReloadToken((token) => token + 1);
  }

  return {
    state: appsState,
    applications,
    activeApps,
    archivedApps,
    displayedApps,
    activeTab,
    setActiveTab,
    withdrawingId,
    withdrawingLeadId,
    error: accountError,
    clearError,
    startLoading,
    reload,
    withdraw: handleWithdraw,
    withdrawLead: handleWithdrawLead,
  };
}
