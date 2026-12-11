import type { ApplicationSummary } from "../../api";
import type { PlainKey } from "../../i18n/types";

/** The two lists of "Мои заявки". */
export const APPS_TABS = ["active", "archive"] as const;
export type AppsTab = (typeof APPS_TABS)[number];

const KNOWN_STATUSES = ["active", "withdrawn", "expired", "archived", "in_progress"] as const;
type KnownStatus = (typeof KNOWN_STATUSES)[number];
type EffectiveStatus = KnownStatus | "unknown";

interface StatusMeta {
  /** The words of the badge; the screen puts them into the language it is in. */
  labelKey: PlainKey;
  className: string;
  tab: AppsTab;
  canWithdraw: boolean;
}

// Single source of truth for how an application is labelled, which tab it lives
// in and whether it can be withdrawn. Card and tabs must never disagree.
export const STATUS_META: Record<EffectiveStatus, StatusMeta> = {
  active: { labelKey: "status.active", className: "status-badge--active", tab: "active", canWithdraw: true },
  withdrawn: { labelKey: "status.withdrawn", className: "status-badge--withdrawn", tab: "archive", canWithdraw: false },
  expired: { labelKey: "status.expired", className: "status-badge--expired", tab: "archive", canWithdraw: false },
  archived: { labelKey: "status.archived", className: "status-badge--archived", tab: "archive", canWithdraw: false },
  // NOTE: "in_progress" has always been shown in the archive tab; kept as is.
  in_progress: { labelKey: "status.in_progress", className: "status-badge--in_progress", tab: "archive", canWithdraw: false },
  // Unknown (e.g. newly introduced) statuses must not masquerade as "active".
  unknown: { labelKey: "status.unknown", className: "status-badge--archived", tab: "archive", canWithdraw: false },
};

function isKnownStatus(value: unknown): value is KnownStatus {
  return typeof value === "string" && (KNOWN_STATUSES as readonly string[]).includes(value);
}

export function getEffectiveStatus(app: ApplicationSummary): EffectiveStatus {
  if (app.status) {
    return isKnownStatus(app.status) ? app.status : "unknown";
  }

  // Legacy payloads without `status`: derive it from leads. An application
  // with no leads yet is new, hence active; otherwise it is active while at
  // least one lead is. It is never dropped from both tabs.
  const leads = app.leads ?? [];
  const hasActiveLead = leads.some(
    (lead) => lead.status === "active" || lead.lifecycle_status === "active",
  );
  return leads.length === 0 || hasActiveLead ? "active" : "archived";
}
