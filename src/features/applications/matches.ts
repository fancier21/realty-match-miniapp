/**
 * What the "Совпадения" screen shows.
 *
 * The backend builds one card per match, with the same builder as the Telegram message the
 * bot sends about it (`match_card.py`), so the page says what the message says. Everything
 * that decides what is shown or where a button leads lives here, apart from React, so it can
 * be tested on its own.
 */

// `import type` is erased when the tests run under Node's type stripping, so this module
// has no runtime dependency on api.ts.
import type { ApplicationLead, ApplicationSummary, MatchCard } from "../../api";

/**
 * The words of the card. Those of the message are the bot's, so the two never drift apart;
 * the withdraw button and its note are the bot's too: "Снять заявку с поиска" under the
 * message, "Заявка снята с поиска" once it is done.
 */
export const MATCH_CARD_TEXT = {
  title: "Найден мэтч по вашему запросу!",
  yourRequest: "Ваш запрос",
  variant: "Найденный вариант",
  openPost: "Открыть исходное объявление",
  contactButton: "Связаться",
  messageButton: "Сообщение",
  noDescription: "—",
  withdrawButton: "Снять заявку с поиска",
  withdrawing: "Снимаем с поиска...",
  withdrawnNote: "Заявка снята с поиска",
} as const;

/** A match that can be shown: it came with its card. */
export interface CardMatch {
  matchId: string;
  createdAt: string;
  card: MatchCard;
  /**
   * The request of the person this match was found for. One application can hold several
   * ("1+1 or 1+2"), each with its own matches and its own "Отписаться".
   */
  leadId: string;
  /** That request is searching still, so it can be withdrawn. */
  leadActive: boolean;
  /** That request was withdrawn. */
  leadWithdrawn: boolean;
}

/** How the backend lists the state of a request: `lifecycle_status`, mirrored in `status`. */
function leadStatusOf(lead: ApplicationLead): string | undefined {
  return lead.lifecycle_status ?? lead.status;
}

export interface CardRow {
  label: string;
  value: string;
}

/** A Telegram username: 5-32 latin letters, digits and underscores. */
const TELEGRAM_USERNAME = /^[A-Za-z0-9_]{5,32}$/;

/**
 * Reads a timestamp of the backend ("2026-09-13T12:05:00.123456+00:00"). The fraction of a
 * second is cut to milliseconds first: the date format allows exactly three digits, and not
 * every WebView accepts the microseconds the backend writes.
 */
function parseTimestamp(value: string): number {
  return Date.parse(value.trim().replace(/(\.\d{3})\d+/, "$1"));
}

function timeOf(value: string): number {
  const time = parseTimestamp(value);
  return Number.isNaN(time) ? Number.NEGATIVE_INFINITY : time;
}

/** When a match was found, as the two lines the card shows: "13.09.2026" and "15:05". */
export interface MatchTime {
  date: string;
  time: string;
}

/**
 * The date and the time a match was found, in the time zone of the device, like the time
 * Telegram shows next to the bot's message. Null when the timestamp cannot be read.
 */
export function getMatchTime(value: string): MatchTime | null {
  const timestamp = parseTimestamp(value);
  if (Number.isNaN(timestamp)) {
    return null;
  }
  const moment = new Date(timestamp);
  const two = (part: number) => String(part).padStart(2, "0");
  return {
    date: `${two(moment.getDate())}.${two(moment.getMonth() + 1)}.${moment.getFullYear()}`,
    time: `${two(moment.getHours())}:${two(moment.getMinutes())}`,
  };
}

/** "13.09.2026, 15:05" on one line; "" when the timestamp cannot be read. */
export function formatMatchTime(value: string): string {
  const moment = getMatchTime(value);
  return moment ? `${moment.date}, ${moment.time}` : "";
}

function isCard(value: unknown): value is MatchCard {
  return typeof value === "object" && value !== null;
}

/**
 * The matches of an application that can be shown, newest first.
 *
 * Several leads of one application may point at the same match: it is listed once, under the
 * first of them. A match without a card (an answer of a backend that does not send cards yet)
 * is skipped.
 */
export function getCardMatches(app: ApplicationSummary): CardMatch[] {
  const seen = new Set<string>();
  const found: CardMatch[] = [];
  for (const lead of app.leads ?? []) {
    const status = leadStatusOf(lead);
    for (const match of lead.matches ?? []) {
      if (!isCard(match.card) || seen.has(match.match_id)) {
        continue;
      }
      seen.add(match.match_id);
      found.push({
        matchId: match.match_id,
        createdAt: match.created_at,
        card: match.card,
        leadId: String(lead.lead_id),
        leadActive: status === "active",
        leadWithdrawn: status === "withdrawn",
      });
    }
  }
  return found.sort((a, b) => {
    const first = timeOf(a.createdAt);
    const second = timeOf(b.createdAt);
    return first === second ? 0 : first < second ? 1 : -1;
  });
}

export function countMatches(app: ApplicationSummary): number {
  return getCardMatches(app).length;
}

/** What the list of applications says about the matches of one application. */
export interface MatchSummary {
  count: number;
  /** When the newest match was found ("13.09.2026, 15:05"); "" when none or unreadable. */
  latest: string;
}

export function summarizeMatches(app: ApplicationSummary): MatchSummary {
  const matches = getCardMatches(app);
  return {
    count: matches.length,
    latest: matches.length > 0 ? formatMatchTime(matches[0].createdAt) : "",
  };
}

function cleanUsername(card: MatchCard): string {
  return (card.contact_username ?? "").trim().replace(/^@/, "");
}

/** "@name" of a person who may be contacted directly, as the card names them. */
export function contactLabel(card: MatchCard): string | null {
  const username = cleanUsername(card);
  return username ? `@${username}` : null;
}

/** Where "Связаться" leads. Only a well-formed username becomes a link. */
export function contactUrl(card: MatchCard): string | null {
  const username = cleanUsername(card);
  return TELEGRAM_USERNAME.test(username) ? `https://t.me/${username}` : null;
}

/**
 * Where the link to the original post leads: a Telegram link, nothing else. The backend only
 * ever builds t.me links, so anything different is a bad value that must not become a button.
 */
export function sourcePostUrl(card: MatchCard): string | null {
  const link = (card.message_link ?? "").trim();
  if (!link) {
    return null;
  }
  try {
    const url = new URL(link);
    const isTelegram =
      url.protocol === "https:" && url.hostname === "t.me" && !url.username && !url.password;
    return isTelegram ? url.href : null;
  } catch {
    return null;
  }
}

/**
 * The lines under "Найденный вариант", in the order and with the labels of the bot's message.
 * A line the bot would not print is not here either.
 */
export function cardDetailRows(card: MatchCard): CardRow[] {
  const rows: CardRow[] = [
    { label: "Тип", value: `${card.operation} | ${card.property_type}` },
    { label: "Город", value: card.city },
  ];
  if (card.rooms) {
    rows.push({ label: "Комнат", value: card.rooms });
  }
  rows.push({
    label: "Описание",
    value: card.description ? `«${card.description}»` : MATCH_CARD_TEXT.noDescription,
  });
  if (card.match_reason) {
    rows.push({ label: "Совпадение", value: card.match_reason });
  }
  if (card.unverified) {
    rows.push({ label: "Не удалось проверить", value: card.unverified });
  }
  const contact = contactLabel(card);
  if (contact) {
    rows.push({ label: "Контакт", value: contact });
  }
  return rows;
}

// --- Withdrawing a request from the matches screen ------------------------------------------

/** How many characters of the request the confirmation quotes: Telegram's dialog is small. */
const CONFIRM_REQUEST_LENGTH = 100;

/**
 * The question asked before one request is withdrawn. It quotes the request, because an
 * application holding "1+1 or 1+2" has a button on each card and the person must see which
 * of them the answer ends.
 */
export function withdrawLeadConfirmMessage(card: MatchCard): string {
  const letters = Array.from(card.your_request.replace(/\s+/g, " ").trim());
  const request =
    letters.length > CONFIRM_REQUEST_LENGTH
      ? `${letters.slice(0, CONFIRM_REQUEST_LENGTH - 1).join("")}…`
      : letters.join("");
  const subject = request ? `запрос «${request}»` : "этот запрос";
  return `Снять с поиска ${subject}?\nВы больше не будете получать по нему предложения.`;
}

const WITHDRAWN = { status: "withdrawn", lifecycle_status: "withdrawn" } as const;

/**
 * The application as the list shows it once one of its requests was withdrawn, the same as the
 * backend lists it on the next load: that request is withdrawn, the others keep searching, and
 * the application itself is withdrawn only when none of its requests is active any more.
 */
export function markLeadWithdrawn(app: ApplicationSummary, leadId: string): ApplicationSummary {
  let changed = false;
  const leads = (app.leads ?? []).map((lead) => {
    if (String(lead.lead_id) !== leadId || leadStatusOf(lead) !== "active") {
      return lead;
    }
    changed = true;
    return { ...lead, ...WITHDRAWN };
  });
  if (!changed) {
    return app;
  }
  const stillSearching = leads.some((lead) => leadStatusOf(lead) === "active");
  return { ...app, leads, status: stillSearching ? app.status : "withdrawn" };
}

/** The application as the list shows it once the whole of it was withdrawn. */
export function markApplicationWithdrawn(app: ApplicationSummary): ApplicationSummary {
  return {
    ...app,
    status: "withdrawn",
    ...(app.leads
      ? {
          leads: app.leads.map((lead) =>
            leadStatusOf(lead) === "active" ? { ...lead, ...WITHDRAWN } : lead,
          ),
        }
      : {}),
  };
}
