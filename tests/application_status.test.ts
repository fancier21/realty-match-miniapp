import test from "node:test";
import assert from "node:assert/strict";
import { t } from "./i18n_helpers.ts";
import { APPS_TABS, STATUS_META, getEffectiveStatus } from "../src/features/applications/status.ts";
import type { ApplicationLead, ApplicationSummary } from "../src/api.ts";

function lead(overrides: Partial<ApplicationLead> = {}): ApplicationLead {
  return {
    lead_id: 1,
    city_code: "batumi",
    operation: "rent",
    rental_term: null,
    property_type: "apartment",
    building_type: null,
    layout: null,
    room_count: null,
    budget_min: null,
    budget_max: null,
    currency: "USD",
    client_intent: "demand",
    ...overrides,
  };
}

function app(overrides: Partial<ApplicationSummary> = {}): ApplicationSummary {
  return {
    submission_id: "sub-1",
    text: "Ищу 1+1",
    created_at: "2026-10-01T10:00:00Z",
    leads: [],
    ...overrides,
  };
}

test("the two tabs are active and archive", () => {
  assert.deepEqual([...APPS_TABS], ["active", "archive"]);
});

test("every status has one label, one tab and a withdraw rule", () => {
  assert.deepEqual(
    Object.entries(STATUS_META).map(([status, meta]) => [status, t(meta.labelKey), meta.tab, meta.canWithdraw]),
    [
      ["active", "Активна", "active", true],
      ["withdrawn", "Отозвана", "archive", false],
      ["expired", "Истекла", "archive", false],
      ["archived", "В архиве", "archive", false],
      ["in_progress", "В работе", "archive", false],
      ["unknown", "Статус неизвестен", "archive", false],
    ],
  );
});

test("only an active application can be withdrawn", () => {
  const withdrawable = Object.entries(STATUS_META).filter(([, meta]) => meta.canWithdraw);
  assert.deepEqual(withdrawable.map(([status]) => status), ["active"]);
});

test("a known status is used as is", () => {
  for (const status of ["active", "withdrawn", "expired", "archived", "in_progress"] as const) {
    assert.equal(getEffectiveStatus(app({ status })), status);
  }
});

test("a status the app does not know never passes for active", () => {
  const unexpected = { status: "paused" } as unknown as Partial<ApplicationSummary>;
  assert.equal(getEffectiveStatus(app(unexpected)), "unknown");
  assert.equal(STATUS_META[getEffectiveStatus(app(unexpected))].tab, "archive");
});

test("without a status, an application with no requests yet is active", () => {
  assert.equal(getEffectiveStatus(app({ leads: [] })), "active");
});

test("without a status, one active request keeps the application active", () => {
  assert.equal(
    getEffectiveStatus(app({ leads: [lead({ status: "withdrawn" }), lead({ lead_id: 2, status: "active" })] })),
    "active",
  );
  assert.equal(getEffectiveStatus(app({ leads: [lead({ lifecycle_status: "active" })] })), "active");
});

test("without a status, no active request puts the application in the archive", () => {
  assert.equal(getEffectiveStatus(app({ leads: [lead({ status: "withdrawn" })] })), "archived");
  assert.equal(getEffectiveStatus(app({ leads: [lead({ status: "expired", lifecycle_status: "expired" })] })), "archived");
  assert.equal(getEffectiveStatus(app({ leads: [lead()] })), "archived");
});
