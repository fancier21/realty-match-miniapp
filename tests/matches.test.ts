import test from "node:test";
import assert from "node:assert/strict";
import {
  NO_DESCRIPTION,
  cardDetailRows,
  contactLabel,
  contactUrl,
  countMatches,
  formatMatchTime,
  getCardMatches,
  getMatchTime,
  markApplicationWithdrawn,
  markLeadWithdrawn,
  sourcePostUrl,
  summarizeMatches,
  withdrawLeadConfirmMessage,
} from "../src/features/applications/matches.ts";
import type { ApplicationMatch, ApplicationSummary, MatchCard } from "../src/api.ts";
import ru from "../src/i18n/catalog/ru.ts";
import { t, tm } from "./i18n_helpers.ts";

// The question as the person reads it (in Russian).
const confirmText = (card: MatchCard) => tm(withdrawLeadConfirmMessage(card));

// The time of a match is shown in the time zone of the device. Pin one (UTC+4, no daylight
// saving) so the expected values do not depend on the machine that runs the tests.
process.env.TZ = "Asia/Tbilisi";

function card(overrides: Partial<MatchCard> = {}): MatchCard {
  return {
    your_request: "Ищу 1+1 в Батуми",
    operation: "Аренда",
    property_type: "жильё",
    city: "Батуми",
    rooms: "1+1",
    description: "1+1 у моря",
    match_reason: "Батуми; аренда; жильё",
    unverified: null,
    contact_username: null,
    message_link: "https://t.me/c/456/100",
    ...overrides,
  };
}

/** `withCard: null` is a match the backend sent without a card. */
function match(id: string, createdAt: string, withCard: MatchCard | null = card()): ApplicationMatch {
  return { match_id: id, created_at: createdAt, delivery_status: "sent", card: withCard ?? undefined };
}

function application(...leadMatches: ApplicationMatch[][]): ApplicationSummary {
  return {
    submission_id: "sub-1",
    text: "Ищу 1+1 в Батуми",
    created_at: "2026-09-13T12:00:00Z",
    status: "active",
    leads: leadMatches.map((matches, index) => ({
      lead_id: String(index + 1),
      city_code: "batumi",
      operation: "rent",
      rental_term: null,
      property_type: "residential",
      currency: "USD",
      matches,
    })) as unknown as ApplicationSummary["leads"],
  };
}

// --- The lines of the card: the bot's, in the bot's order ------------------------------

test("a full card has the lines of the bot's message, in its order", () => {
  const rows = cardDetailRows(
    card({
      unverified: "срок аренды",
      contact_username: "bob_owner",
    }),
    t,
  );

  assert.deepEqual(rows, [
    { label: "Тип", value: "Аренда | жильё" },
    { label: "Город", value: "Батуми" },
    { label: "Комнат", value: "1+1" },
    { label: "Описание", value: "«1+1 у моря»" },
    { label: "Совпадение", value: "Батуми; аренда; жильё" },
    { label: "Не удалось проверить", value: "срок аренды" },
    { label: "Контакт", value: "@bob_owner" },
  ]);
});

test("a line the bot would not print is not shown", () => {
  const rows = cardDetailRows(card({ rooms: null, match_reason: null, unverified: null }), t);

  assert.deepEqual(
    rows.map((row) => row.label),
    ["Тип", "Город", "Описание"],
  );
});

test("a description with nothing left in it is a dash, like in the bot", () => {
  const rows = cardDetailRows(card({ description: null }), t);

  assert.deepEqual(rows.find((row) => row.label === "Описание"), {
    label: "Описание",
    value: NO_DESCRIPTION,
  });
  assert.equal(NO_DESCRIPTION, "—");
});

test("the words of the card are the bot's", () => {
  assert.equal(ru["match.title"], "Найден мэтч по вашему запросу!");
  assert.equal(ru["match.yourRequest"], "Ваш запрос");
  assert.equal(ru["match.variant"], "Найденный вариант");
  assert.equal(ru["match.openPost"], "Открыть исходное объявление");
  assert.equal(ru["match.contact"], "Связаться");
});

// --- Contact ----------------------------------------------------------------------------

test("contactLabel names the person as the card does, and only when there is one", () => {
  assert.equal(contactLabel(card({ contact_username: "bob_owner" })), "@bob_owner");
  assert.equal(contactLabel(card({ contact_username: " @bob_owner " })), "@bob_owner");
  for (const empty of [null, "", "  ", "@"]) {
    assert.equal(contactLabel(card({ contact_username: empty })), null);
  }
});

test("contactUrl is a t.me link of a well-formed username only", () => {
  assert.equal(contactUrl(card({ contact_username: "bob_owner" })), "https://t.me/bob_owner");
  assert.equal(contactUrl(card({ contact_username: "@Bob_Owner" })), "https://t.me/Bob_Owner");
  assert.equal(contactUrl(card({ contact_username: null })), null);
  for (const bad of ["bob", "a".repeat(33), "bob owner", "bob/../evil", "bob?x=1", "bob.owner", "бобби123"]) {
    assert.equal(contactUrl(card({ contact_username: bad })), null, bad);
  }
});

// --- Link to the post -------------------------------------------------------------------

test("sourcePostUrl accepts the t.me links the backend builds", () => {
  for (const link of [
    "https://t.me/c/456/100",
    "https://t.me/some_group/42",
    "https://t.me/some_channel/42?comment=7",
  ]) {
    assert.equal(sourcePostUrl(card({ message_link: link })), link);
  }
});

test("sourcePostUrl is null when there is no link", () => {
  for (const none of [null, "", "   "]) {
    assert.equal(sourcePostUrl(card({ message_link: none })), null);
  }
});

test("sourcePostUrl refuses anything that is not a plain https t.me link", () => {
  for (const bad of [
    "http://t.me/c/456/100",
    "https://evil.example/c/456/100",
    "https://t.me.evil.example/c/456/100",
    "https://evil.example/https://t.me/c/456/100",
    "https://t.me@evil.example/c/456/100",
    "https://user:pass@t.me/c/456/100",
    "javascript:alert(1)",
    "tg://resolve?domain=bob",
    "//t.me/c/456/100",
    "Link not available",
    "not a url",
  ]) {
    assert.equal(sourcePostUrl(card({ message_link: bad })), null, bad);
  }
});

// --- Which matches an application has ---------------------------------------------------

test("matches are listed newest first", () => {
  const app = application([
    match("1", "2026-09-13T10:00:00Z"),
    match("3", "2026-09-15T10:00:00Z"),
    match("2", "2026-09-14T10:00:00Z"),
  ]);

  assert.deepEqual(
    getCardMatches(app).map((item) => item.matchId),
    ["3", "2", "1"],
  );
});

test("matches of all leads are collected, and one match is listed once", () => {
  const shared = match("7", "2026-09-13T10:00:00Z");
  const app = application([match("1", "2026-09-13T09:00:00Z"), shared], [shared, match("2", "2026-09-13T11:00:00Z")]);

  assert.deepEqual(
    getCardMatches(app).map((item) => item.matchId),
    ["2", "7", "1"],
  );
  assert.equal(countMatches(app), 3);
});

test("a match without a card is skipped, so an old backend shows no matches", () => {
  const app = application([
    match("1", "2026-09-13T10:00:00Z", null),
    { match_id: "2", created_at: "2026-09-13T10:00:00Z", delivery_status: "sent" },
  ]);

  assert.deepEqual(getCardMatches(app), []);
  assert.equal(countMatches(app), 0);
});

test("an application without leads or matches has no matches", () => {
  assert.equal(countMatches(application()), 0);
  assert.equal(countMatches(application([])), 0);
  const noLeads = { ...application(), leads: undefined } as unknown as ApplicationSummary;
  assert.equal(countMatches(noLeads), 0);
});

test("matches with dates that cannot be read keep their order, after the dated ones", () => {
  const app = application([
    match("a", "not a date"),
    match("b", "2026-09-13T10:00:00Z"),
    match("c", "also not a date"),
  ]);

  assert.deepEqual(
    getCardMatches(app).map((item) => item.matchId),
    ["b", "a", "c"],
  );
});

test("the card of a match is passed on as it came", () => {
  const original = card({ contact_username: "bob_owner" });
  const [item] = getCardMatches(application([match("1", "2026-09-13T10:00:00Z", original)]));

  assert.equal(item.card, original);
  assert.equal(item.createdAt, "2026-09-13T10:00:00Z");
});

// --- Time of a match --------------------------------------------------------------------

test("formatMatchTime shows date and time in the time zone of the device", () => {
  assert.equal(formatMatchTime("2026-09-13T12:05:00Z"), "13.09.2026, 16:05");
  assert.equal(formatMatchTime("2026-09-13T01:05:00+00:00"), "13.09.2026, 05:05");
});

test("formatMatchTime moves to the next day when the device is ahead of UTC", () => {
  assert.equal(formatMatchTime("2026-09-13T21:30:00+00:00"), "14.09.2026, 01:30");
});

test("formatMatchTime reads the microseconds the backend writes", () => {
  assert.equal(formatMatchTime("2026-09-13T12:05:00.123456+00:00"), "13.09.2026, 16:05");
});

test("formatMatchTime is empty for a timestamp that cannot be read", () => {
  for (const bad of ["", "   ", "not a date"]) {
    assert.equal(formatMatchTime(bad), "");
  }
});

test("getMatchTime gives the date and the time apart, for the two lines of the card", () => {
  assert.deepEqual(getMatchTime("2026-09-13T12:05:00.123456+00:00"), {
    date: "13.09.2026",
    time: "16:05",
  });
  assert.deepEqual(getMatchTime("2026-09-13T21:30:00Z"), { date: "14.09.2026", time: "01:30" });
});

test("getMatchTime is null for a timestamp that cannot be read", () => {
  for (const bad of ["", "   ", "not a date"]) {
    assert.equal(getMatchTime(bad), null);
  }
});

test("matches found within one day are told apart by their time, newest first", () => {
  const app = application([
    match("morning", "2026-09-13T06:00:00.000001+00:00"),
    match("evening", "2026-09-13T18:00:00.000001+00:00"),
    match("noon", "2026-09-13T12:00:00.000001+00:00"),
  ]);

  assert.deepEqual(
    getCardMatches(app).map((item) => formatMatchTime(item.createdAt)),
    ["13.09.2026, 22:00", "13.09.2026, 16:00", "13.09.2026, 10:00"],
  );
});

test("summarizeMatches counts the matches and gives the time of the newest", () => {
  const app = application(
    [match("1", "2026-09-13T06:00:00+00:00"), match("2", "2026-09-14T08:30:00+00:00")],
    [match("3", "2026-09-12T10:00:00+00:00")],
  );

  assert.deepEqual(summarizeMatches(app), { count: 3, latest: "14.09.2026, 12:30" });
});

test("summarizeMatches of an application without matches is empty", () => {
  assert.deepEqual(summarizeMatches(application()), { count: 0, latest: "" });
  assert.deepEqual(summarizeMatches(application([match("1", "2026-09-13T06:00:00Z", null)])), {
    count: 0,
    latest: "",
  });
});

test("summarizeMatches has no time when the dates cannot be read, but still the count", () => {
  assert.deepEqual(summarizeMatches(application([match("1", "not a date")])), {
    count: 1,
    latest: "",
  });
});

// --- One request of an application: its card, its own withdraw button -------------------

interface LeadSpec {
  id: string | number;
  status?: string;
  /** Only `status`, like an old backend that has no `lifecycle_status`. */
  statusOnly?: boolean;
  matches?: ApplicationMatch[];
}

/** An application of several requests ("1+1 or 1+2"), each with its state and matches. */
function applicationOf(leads: LeadSpec[], status: ApplicationSummary["status"] = "active"): ApplicationSummary {
  return {
    submission_id: "sub-1",
    text: "Сниму 1+1 или 1+2 в Батуми",
    created_at: "2026-09-13T12:00:00Z",
    status,
    leads: leads.map((lead) => ({
      lead_id: lead.id,
      city_code: "batumi",
      operation: "rent",
      rental_term: null,
      property_type: "residential",
      currency: "USD",
      status: lead.status,
      ...(lead.statusOnly ? {} : { lifecycle_status: lead.status }),
      matches: lead.matches ?? [],
    })) as unknown as ApplicationSummary["leads"],
  };
}

test("a match knows the request it was found for and whether that request can be withdrawn", () => {
  const app = applicationOf([
    { id: "11", status: "active", matches: [match("a", "2026-09-13T10:00:00Z")] },
    { id: "12", status: "withdrawn", matches: [match("b", "2026-09-13T11:00:00Z")] },
    { id: "13", status: "expired", matches: [match("c", "2026-09-13T12:00:00Z")] },
  ]);

  assert.deepEqual(
    getCardMatches(app).map(({ matchId, leadId, leadActive, leadWithdrawn }) => ({
      matchId,
      leadId,
      leadActive,
      leadWithdrawn,
    })),
    [
      { matchId: "c", leadId: "13", leadActive: false, leadWithdrawn: false },
      { matchId: "b", leadId: "12", leadActive: false, leadWithdrawn: true },
      { matchId: "a", leadId: "11", leadActive: true, leadWithdrawn: false },
    ],
  );
});

test("matches of the two requests of one application keep to their own request", () => {
  const app = applicationOf([
    { id: "1", status: "active", matches: [match("m1", "2026-09-13T10:00:00Z", card({ your_request: "1+1" }))] },
    { id: "2", status: "active", matches: [match("m2", "2026-09-13T11:00:00Z", card({ your_request: "1+2" }))] },
  ]);

  const byRequest = Object.fromEntries(
    getCardMatches(app).map((item) => [item.card.your_request, item.leadId]),
  );

  assert.deepEqual(byRequest, { "1+1": "1", "1+2": "2" });
});

test("a match shared by two requests is listed under the first of them", () => {
  const shared = match("7", "2026-09-13T10:00:00Z");
  const app = applicationOf([
    { id: "1", status: "withdrawn", matches: [shared] },
    { id: "2", status: "active", matches: [shared] },
  ]);

  const [item] = getCardMatches(app);

  assert.equal(item.leadId, "1");
  assert.equal(item.leadWithdrawn, true);
});

test("the state of a request is read from status when there is no lifecycle_status", () => {
  const app = applicationOf([
    { id: 5, status: "active", statusOnly: true, matches: [match("a", "2026-09-13T10:00:00Z")] },
  ]);

  const [item] = getCardMatches(app);

  assert.equal(item.leadId, "5");
  assert.equal(item.leadActive, true);
});

test("a request with no state at all cannot be withdrawn from its card", () => {
  const app = applicationOf([{ id: "1", matches: [match("a", "2026-09-13T10:00:00Z")] }]);

  const [item] = getCardMatches(app);

  assert.equal(item.leadActive, false);
  assert.equal(item.leadWithdrawn, false);
});

test("the words of the button and of the note are the bot's", () => {
  assert.equal(ru["match.withdraw"], "Снять заявку с поиска");
  assert.equal(ru["match.withdrawing"], "Снимаем с поиска...");
  assert.equal(ru["match.withdrawn"], "Заявка снята с поиска");
});

// --- The question before a request is withdrawn -----------------------------------------

test("the question names the request, so the cards of '1+1' and '1+2' are told apart", () => {
  assert.equal(
    confirmText(card({ your_request: "Сниму 1+2 в Батуми" })),
    "Снять с поиска запрос «Сниму 1+2 в Батуми»?\nВы больше не будете получать по нему предложения.",
  );
});

test("the question puts the request on one line", () => {
  const message = confirmText(card({ your_request: "  Сниму\n\n 1+2   в   Батуми " }));

  assert.match(message, /^Снять с поиска запрос «Сниму 1\+2 в Батуми»\?\n/);
});

test("a long request is quoted in part, without cutting a character in two", () => {
  const long = confirmText(card({ your_request: "а".repeat(500) }));
  const quoted = long.split("«")[1].split("»")[0];

  assert.equal(Array.from(quoted).length, 100);
  assert.ok(quoted.endsWith("…"));

  const emoji = confirmText(card({ your_request: "🏠".repeat(500) }));
  assert.doesNotMatch(emoji, /[\uD800-\uDBFF](?![\uDC00-\uDFFF])|(?<![\uD800-\uDBFF])[\uDC00-\uDFFF]/);
  assert.equal(Array.from(emoji.split("«")[1].split("»")[0]).length, 100);
});

test("a request of exactly the quoted length is quoted whole", () => {
  const exact = "б".repeat(100);

  assert.ok(confirmText(card({ your_request: exact })).includes(`«${exact}»`));
});

test("the question still makes sense when the card has no request text", () => {
  for (const empty of ["", "   ", "\n"]) {
    assert.match(
      confirmText(card({ your_request: empty })),
      /^Снять с поиска этот запрос\?\n/,
    );
  }
});

// --- What the list shows once a request is withdrawn ------------------------------------

test("withdrawing one request leaves the others, and the application, searching", () => {
  const app = applicationOf([
    { id: "1", status: "active" },
    { id: "2", status: "active" },
  ]);

  const after = markLeadWithdrawn(app, "1");

  assert.deepEqual(
    after.leads.map((lead) => [lead.lead_id, lead.status, lead.lifecycle_status]),
    [
      ["1", "withdrawn", "withdrawn"],
      ["2", "active", "active"],
    ],
  );
  assert.equal(after.status, "active");
});

test("withdrawing the last active request withdraws the application", () => {
  const app = applicationOf([
    { id: "1", status: "withdrawn" },
    { id: "2", status: "active" },
  ]);

  const after = markLeadWithdrawn(app, "2");

  assert.equal(after.status, "withdrawn");
  assert.deepEqual(
    after.leads.map((lead) => lead.status),
    ["withdrawn", "withdrawn"],
  );
});

test("an expired request does not keep a withdrawn application active", () => {
  const app = applicationOf([
    { id: "1", status: "expired" },
    { id: "2", status: "active" },
  ]);

  const after = markLeadWithdrawn(app, "2");

  assert.equal(after.status, "withdrawn");
  assert.equal(after.leads[0].status, "expired");
});

test("the request is found by its id, whether the list gives a number or a string", () => {
  const app = applicationOf([
    { id: 41, status: "active" },
    { id: 42, status: "active" },
  ]);

  const after = markLeadWithdrawn(app, "42");

  assert.deepEqual(
    after.leads.map((lead) => lead.status),
    ["active", "withdrawn"],
  );
});

test("withdrawing a request that is not active, or not there, changes nothing", () => {
  const app = applicationOf([
    { id: "1", status: "withdrawn" },
    { id: "2", status: "expired" },
    { id: "3", status: "active" },
  ]);

  assert.equal(markLeadWithdrawn(app, "1"), app);
  assert.equal(markLeadWithdrawn(app, "2"), app);
  assert.equal(markLeadWithdrawn(app, "99"), app);
});

test("withdrawing a request does not change the list it was given", () => {
  const app = applicationOf([
    { id: "1", status: "active" },
    { id: "2", status: "active" },
  ]);
  const before = JSON.stringify(app);

  markLeadWithdrawn(app, "1");
  markApplicationWithdrawn(app);

  assert.equal(JSON.stringify(app), before);
});

test("an application that has no status of its own is withdrawn when none of its requests is active", () => {
  // (`status: undefined` here, not the helper's parameter: that would fall back to its default.)
  const app: ApplicationSummary = {
    ...applicationOf([
      { id: "1", status: "active" },
      { id: "2", status: "active" },
    ]),
    status: undefined,
  };

  const first = markLeadWithdrawn(app, "1");
  assert.equal(first.status, undefined);

  assert.equal(markLeadWithdrawn(first, "2").status, "withdrawn");
});

test("withdrawing a whole application withdraws every active request and nothing else", () => {
  const app = applicationOf([
    { id: "1", status: "active" },
    { id: "2", status: "expired" },
    { id: "3", status: "active" },
  ]);

  const after = markApplicationWithdrawn(app);

  assert.equal(after.status, "withdrawn");
  assert.deepEqual(
    after.leads.map((lead) => lead.status),
    ["withdrawn", "expired", "withdrawn"],
  );
  assert.deepEqual(
    after.leads.map((lead) => lead.lifecycle_status),
    ["withdrawn", "expired", "withdrawn"],
  );
});

test("withdrawing a whole application that has no list of requests only marks the application", () => {
  const app = { ...applicationOf([]), leads: undefined } as unknown as ApplicationSummary;

  const after = markApplicationWithdrawn(app);

  assert.equal(after.status, "withdrawn");
  assert.equal(after.leads, undefined);
});

test("after one request is withdrawn its cards say so and the other request's cards keep their button", () => {
  const app = applicationOf([
    { id: "1", status: "active", matches: [match("a", "2026-09-13T10:00:00Z")] },
    { id: "2", status: "active", matches: [match("b", "2026-09-13T11:00:00Z")] },
  ]);

  const cards = getCardMatches(markLeadWithdrawn(app, "1"));

  assert.deepEqual(
    cards.map(({ matchId, leadActive, leadWithdrawn }) => [matchId, leadActive, leadWithdrawn]),
    [
      ["b", true, false],
      ["a", false, true],
    ],
  );
});

test("after a whole application is withdrawn no card can be withdrawn any more", () => {
  const app = applicationOf([
    { id: "1", status: "active", matches: [match("a", "2026-09-13T10:00:00Z")] },
    { id: "2", status: "active", matches: [match("b", "2026-09-13T11:00:00Z")] },
  ]);

  const cards = getCardMatches(markApplicationWithdrawn(app));

  assert.deepEqual(
    cards.map(({ leadActive, leadWithdrawn }) => [leadActive, leadWithdrawn]),
    [
      [false, true],
      [false, true],
    ],
  );
});
