export type DirectionHint = "demand" | "offer";

export interface PublishRequest {
  init_data: string;
  direction_hint: DirectionHint;
  text: string;
  start_param: string;
}

export interface PublishSuccessResponse {
  success: true;
  status: "queued";
  submission_id?: string;
  source_event_id?: number | null;
  lead_ids?: number[];
  publication_status?: "pending" | "sent" | null;
}

export type ApiErrorKind =
  | "timeout"
  | "network_error"
  | "rate_limited"
  | "subscription_required"
  | "service_unavailable"
  | "not_a_realty_request"
  | "text_too_short"
  | "text_too_long"
  | "text_required"
  | "links_not_allowed"
  | "too_many_leads"
  | "active_limit_reached"
  | "daily_limit_exceeded"
  | "duplicate_submission"
  | "idempotency_conflict"
  | "expired_session"
  | "invalid_session"
  | "invalid_start_param"
  | "request_too_large"
  | "not_found"
  | "processing_failed"
  | "request_failed"
  | "invalid_response";

export class ApiError extends Error {
  readonly kind: ApiErrorKind;
  readonly code?: string;
  readonly statusCode?: number;
  readonly channelUrl?: string;
  /** From the Retry-After header of a 429, in seconds. */
  readonly retryAfterSeconds?: number;

  constructor(
    kind: ApiErrorKind,
    code?: string,
    statusCode?: number,
    channelUrl?: string,
    retryAfterSeconds?: number,
  ) {
    super(code ? `${kind}: ${code}` : kind);
    this.name = "ApiError";
    this.kind = kind;
    this.code = code;
    this.statusCode = statusCode;
    this.channelUrl = channelUrl;
    this.retryAfterSeconds = retryAfterSeconds;
  }
}

const API_BASE_URL = (import.meta.env?.VITE_API_BASE_URL ?? "").replace(/\/+$/, "");
const REQUEST_TIMEOUT_MS = 20_000;
// Longest wait worth showing; anything larger is more likely a misconfiguration than advice.
const MAX_RETRY_AFTER_SECONDS = 3600;

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

function endpointUrl(): string {
  return `${API_BASE_URL}/api/miniapp/publish`;
}

/**
 * Retry-After of a 429 as whole seconds (the form the backend sends), or undefined when it is
 * absent or not usable. The browser only exposes this header to the page if the backend lists
 * it in Access-Control-Expose-Headers; otherwise it is absent here and the generic text is used.
 */
function parseRetryAfterSeconds(response: Response): number | undefined {
  const raw = response.headers?.get("Retry-After")?.trim();
  if (!raw || !/^\d+$/.test(raw)) {
    return undefined;
  }
  const seconds = Number(raw);
  return seconds >= 1 ? Math.min(seconds, MAX_RETRY_AFTER_SECONDS) : undefined;
}

function formatWait(seconds: number): string {
  return seconds < 60 ? `${seconds} с` : `${Math.ceil(seconds / 60)} мин`;
}

async function readJsonRecord(response: Response): Promise<Record<string, unknown> | null> {
  try {
    const parsed: unknown = await response.json();
    return isRecord(parsed) ? parsed : null;
  } catch {
    // Non-JSON response (e.g. proxy failure or gateway 502/504)
    return null;
  }
}

/**
 * Maps a failed (non-2xx) response of an endpoint that acts on behalf of a Telegram user
 * (my-applications, withdraw) to an ApiError. Without it every failure looked like a
 * connection problem, although an expired session or a rate limit calls for another action.
 */
function classifyHttpFailure(response: Response, code: string | undefined): ApiError {
  const status = response.status;
  if (status === 429 || code === "RATE_LIMITED") {
    return new ApiError("rate_limited", code, status, undefined, parseRetryAfterSeconds(response));
  }
  if (code === "EXPIRED_INIT_DATA") {
    return new ApiError("expired_session", code, status);
  }
  if (code === "INVALID_INIT_DATA" || status === 401) {
    return new ApiError("invalid_session", code, status);
  }
  if (code === "INVALID_START_PARAM") {
    return new ApiError("invalid_start_param", code, status);
  }
  if (code === "TELEGRAM_SERVICE_UNAVAILABLE" || status === 503) {
    return new ApiError("service_unavailable", code, status);
  }
  if (code === "NOT_FOUND" || code === "UNAUTHORIZED" || status === 404 || status === 403) {
    return new ApiError("not_found", code, status);
  }
  if (code === "PROCESSING_FAILED" || status >= 500) {
    return new ApiError("processing_failed", code, status);
  }
  return new ApiError("request_failed", code, status);
}

/**
 * Whether "Повторить" must use a fresh Idempotency-Key.
 *
 * The backend stores the final outcome of a request under its key and answers a repeat with
 * that same outcome, so repeating a failed processing would fail again without ever reaching
 * the model. These errors are such final outcomes: the retry needs a new key.
 *
 * Timeouts, network errors and gateway failures (no backend error code) are the opposite: the
 * first request may still be running or may have succeeded, and only the same key makes the
 * backend answer with that result instead of publishing twice.
 */
export function requiresNewIdempotencyKey(error: unknown): boolean {
  if (!(error instanceof ApiError)) {
    return false;
  }
  return (
    error.kind === "idempotency_conflict" ||
    (error.kind === "processing_failed" && error.code === "PROCESSING_FAILED")
  );
}

export async function submitPublishRequest(
  request: PublishRequest,
  idempotencyKey: string,
): Promise<PublishSuccessResponse> {
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);

  try {
    const response = await fetch(endpointUrl(), {
      method: "POST",
      headers: {
        Accept: "application/json",
        "Content-Type": "application/json",
        "Idempotency-Key": idempotencyKey,
      },
      credentials: "omit",
      body: JSON.stringify(request),
      signal: controller.signal,
    });

    let payload: Record<string, unknown> | null = null;
    try {
      const parsed: unknown = await response.json();
      if (isRecord(parsed)) {
        payload = parsed;
      }
    } catch {
      // Non-JSON response (e.g. proxy failure or gateway 502/504)
    }

    const code = typeof payload?.code === "string" ? payload.code : undefined;
    const status = typeof payload?.status === "string" ? payload.status : undefined;

    // Specific HTTP Status Codes & Error Codes mapping
    if (response.status === 429 || code === "RATE_LIMITED") {
      throw new ApiError(
        "rate_limited",
        code,
        response.status,
        undefined,
        parseRetryAfterSeconds(response),
      );
    }

    if (response.status === 409 || code === "IDEMPOTENCY_CONFLICT") {
      throw new ApiError("idempotency_conflict", code, response.status);
    }

    if (code === "SUBSCRIPTION_REQUIRED") {
      const channelUrl =
        typeof payload?.channel_url === "string" ? payload.channel_url : "https://t.me/RealtyMatch";
      throw new ApiError("subscription_required", code, response.status, channelUrl);
    }

    if (code === "TELEGRAM_SERVICE_UNAVAILABLE" || response.status === 503) {
      throw new ApiError("service_unavailable", code, response.status);
    }

    if (code === "NOT_A_REALTY_REQUEST" || status === "ignored") {
      throw new ApiError("not_a_realty_request", code, response.status);
    }

    if (code === "TEXT_TOO_SHORT") {
      throw new ApiError("text_too_short", code, response.status);
    }

    if (code === "TEXT_TOO_LONG") {
      throw new ApiError("text_too_long", code, response.status);
    }

    if (code === "TEXT_REQUIRED") {
      throw new ApiError("text_required", code, response.status);
    }

    if (code === "LINKS_NOT_ALLOWED") {
      throw new ApiError("links_not_allowed", code, response.status);
    }

    if (code === "TOO_MANY_LEADS") {
      throw new ApiError("too_many_leads", code, response.status);
    }

    if (code === "ACTIVE_LIMIT_REACHED") {
      throw new ApiError("active_limit_reached", code, response.status);
    }

    if (code === "DAILY_LIMIT_EXCEEDED") {
      throw new ApiError("daily_limit_exceeded", code, response.status);
    }

    if (code === "DUPLICATE_SUBMISSION") {
      throw new ApiError("duplicate_submission", code, response.status);
    }

    if (code === "EXPIRED_INIT_DATA") {
      throw new ApiError("expired_session", code, response.status);
    }

    if (code === "INVALID_INIT_DATA") {
      throw new ApiError("invalid_session", code, response.status);
    }

    if (code === "INVALID_START_PARAM") {
      throw new ApiError("invalid_start_param", code, response.status);
    }

    if (response.status === 413 || code === "REQUEST_TOO_LARGE") {
      throw new ApiError("request_too_large", code, response.status);
    }

    if (code === "PROCESSING_FAILED" || response.status >= 500) {
      throw new ApiError("processing_failed", code, response.status);
    }

    if (!response.ok) {
      throw new ApiError("request_failed", code, response.status);
    }

    // Success response validation
    if (!payload || payload.success !== true || payload.status !== "queued") {
      throw new ApiError("invalid_response", code, response.status);
    }

    return payload as unknown as PublishSuccessResponse;
  } catch (error) {
    if (error instanceof ApiError) {
      throw error;
    }

    if (error instanceof DOMException && error.name === "AbortError") {
      throw new ApiError("timeout");
    }

    throw new ApiError("network_error");
  } finally {
    clearTimeout(timeoutId);
  }
}

export function getUserFacingApiError(error: unknown): string {
  if (error instanceof ApiError) {
    switch (error.kind) {
      case "rate_limited":
        return error.retryAfterSeconds
          ? `Слишком много попыток. Повторите через ${formatWait(error.retryAfterSeconds)}.`
          : "Слишком много попыток. Подождите немного и попробуйте снова.";
      case "subscription_required":
        return "Для публикации заявки необходимо подписаться на наш официальный канал.";
      case "service_unavailable":
        return "Сервер временно не может связаться с Telegram. Попробуйте ещё раз через минуту.";
      case "timeout":
        return "Сервер отвечает слишком долго. Попробуйте ещё раз.";
      case "network_error":
        return "Не удалось связаться с сервером. Проверьте соединение и попробуйте ещё раз.";
      case "not_a_realty_request":
        return "Не удалось распознать заявку на недвижимость. Попробуйте подробнее описать объект или критерии поиска.";
      case "text_too_short":
        return "Опишите заявку подробнее (минимум 10 символов).";
      case "text_too_long":
        return "Заявка превышает максимальную длину (до 4000 символов).";
      case "text_required":
        return "Пожалуйста, опишите вашу заявку.";
      case "links_not_allowed":
        return "Ссылки в заявке нельзя. Уберите их и укажите контакт в виде @username.";
      case "too_many_leads":
        return "В одном тексте слишком много запросов. Оставьте самое главное или разделите на несколько заявок.";
      case "active_limit_reached":
        return "У вас уже максимальное число активных заявок. Снимите одну из них в «Мои заявки» или дождитесь окончания срока.";
      case "daily_limit_exceeded":
        return "Достигнут суточный лимит заявок. Попробуйте завтра.";
      case "duplicate_submission":
        return "Такая заявка у вас уже опубликована. Измените текст или снимите прежнюю заявку.";
      case "idempotency_conflict":
        return "Эта заявка уже была отправлена с другим текстом. Нажмите «Изменить заявку».";
      case "expired_session":
        return "Сессия Telegram устарела. Пожалуйста, закройте и откройте приложение снова.";
      case "invalid_session":
        return "Ошибка авторизации Telegram. Откройте приложение через официальный бот.";
      case "invalid_start_param":
        return "Неверный сценарий запуска. Откройте приложение через кнопку «Подать заявку».";
      case "request_too_large":
        return "Размер запроса превышает допустимый предел.";
      case "not_found":
        return "Заявка не найдена. Обновите список заявок.";
      case "processing_failed":
        return "Не удалось обработать заявку. Попробуйте ещё раз немного позже. Если не получится, измените текст заявки.";
      default:
        return "Не удалось отправить заявку. Попробуйте ещё раз.";
    }
  }

  return "Не удалось отправить заявку. Попробуйте ещё раз.";
}

/** Why the list of applications could not be loaded, in words the user can act on. */
export function getApplicationsLoadErrorMessage(
  kind?: ApiErrorKind,
  retryAfterSeconds?: number,
): string {
  switch (kind) {
    case "rate_limited":
    case "expired_session":
    case "invalid_session":
    case "invalid_start_param":
    case "service_unavailable":
    case "timeout":
    case "network_error":
      return getUserFacingApiError(
        new ApiError(kind, undefined, undefined, undefined, retryAfterSeconds),
      );
    default:
      return "Не удалось получить список заявок. Попробуйте ещё раз немного позже.";
  }
}

/**
 * What the bot tells a person about a match, as plain text (nothing is escaped).
 * `null` means the bot would not show that line either.
 */
export interface MatchCard {
  /** The person's own request that the match was found for. */
  your_request: string;
  /** "Аренда" / "Продажа". */
  operation: string;
  property_type: string;
  city: string;
  rooms: string | null;
  /** The other side's text, already cleaned of links and contacts; null when nothing is left. */
  description: string | null;
  match_reason: string | null;
  unverified: string | null;
  /** @username without the "@"; only for someone who agreed to be contacted directly. */
  contact_username: string | null;
  /** Link to the other side's original post (t.me); null when there is none. */
  message_link: string | null;
}

export interface ApplicationMatch {
  match_id: string;
  created_at: string;
  delivery_status: string;
  /** Missing in answers of a backend that does not build cards yet. */
  card?: MatchCard;
}

export interface ApplicationLead {
  lead_id: string | number;
  city_code: string;
  operation: string;
  rental_term: string | null;
  property_type: string;
  building_type: string | null;
  layout: string | null;
  room_count: number | null;
  budget_min: number | null;
  budget_max: number | null;
  area_min_sqm?: number | null;
  area_max_sqm?: number | null;
  floor_min?: number | null;
  floor_max?: number | null;
  currency: string;
  client_intent: string;
  status?: string;
  lifecycle_status?: string;
  matches?: ApplicationMatch[];
}

export interface ApplicationSummary {
  submission_id: string;
  direction?: "demand" | "offer";
  direction_hint?: "demand" | "offer";
  text: string;
  created_at: string;
  status?: "active" | "withdrawn" | "expired" | "archived" | "in_progress";
  leads: ApplicationLead[];
}

export interface MyApplicationsResult {
  success: boolean;
  applications: ApplicationSummary[];
  /** Set when `success` is false: what went wrong, so the UI can say what to do about it. */
  error?: ApiErrorKind;
  /** For a rate limit: how long to wait, in seconds (from Retry-After). */
  retryAfterSeconds?: number;
}

export async function fetchMyApplications(initData: string): Promise<MyApplicationsResult> {
  if (!initData || initData.trim().length === 0) {
    return { success: true, applications: [] };
  }

  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);

  try {
    const response = await fetch(`${API_BASE_URL}/api/miniapp/my-applications`, {
      method: "GET",
      headers: {
        Accept: "application/json",
        "X-Init-Data": initData,
      },
      credentials: "omit",
      signal: controller.signal,
    });

    if (!response.ok) {
      const failure = await readJsonRecord(response);
      const code = typeof failure?.code === "string" ? failure.code : undefined;
      const apiError = classifyHttpFailure(response, code);
      return {
        success: false,
        applications: [],
        error: apiError.kind,
        retryAfterSeconds: apiError.retryAfterSeconds,
      };
    }

    let payload: unknown;
    try {
      payload = await response.json();
    } catch {
      return { success: false, applications: [], error: "invalid_response" };
    }
    if (isRecord(payload) && Array.isArray(payload.applications)) {
      return {
        success: true,
        applications: payload.applications as ApplicationSummary[],
      };
    }

    return { success: true, applications: [] };
  } catch (error) {
    return {
      success: false,
      applications: [],
      error:
        error instanceof DOMException && error.name === "AbortError" ? "timeout" : "network_error",
    };
  } finally {
    clearTimeout(timeoutId);
  }
}

/** Withdraws a whole application: every request ("1+1", "1+2") it holds. */
export async function withdrawApplication(
  initData: string,
  submissionId: string,
): Promise<{ success: boolean }> {
  return postWithdraw(initData, submissionId, "withdraw");
}

/**
 * Withdraws one request (lead) of an application, like the button under a match in the bot.
 * The other requests of the application keep searching.
 */
export async function withdrawApplicationLead(
  initData: string,
  submissionId: string,
  leadId: string,
): Promise<{ success: boolean }> {
  return postWithdraw(initData, submissionId, `leads/${encodeURIComponent(leadId)}/withdraw`);
}

async function postWithdraw(
  initData: string,
  submissionId: string,
  action: string,
): Promise<{ success: boolean }> {
  if (!initData || initData.trim().length === 0 || submissionId.startsWith("demo-")) {
    return { success: true };
  }

  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);

  try {
    const response = await fetch(
      `${API_BASE_URL}/api/miniapp/my-applications/${encodeURIComponent(submissionId)}/${action}`,
      {
        method: "POST",
        headers: {
          Accept: "application/json",
          "X-Init-Data": initData,
        },
        credentials: "omit",
        signal: controller.signal,
      },
    );

    if (!response.ok) {
      const failure = await readJsonRecord(response);
      const code = typeof failure?.code === "string" ? failure.code : undefined;
      throw classifyHttpFailure(response, code);
    }

    return { success: true };
  } catch (error) {
    if (error instanceof ApiError) {
      throw error;
    }

    // Previously any network error/timeout was swallowed and reported as success,
    // so the UI marked the application as withdrawn although the server never saw it.
    if (error instanceof DOMException && error.name === "AbortError") {
      throw new ApiError("timeout");
    }

    throw new ApiError("network_error");
  } finally {
    clearTimeout(timeoutId);
  }
}

export async function checkSubscription(
  initData: string,
): Promise<{ success: boolean; is_subscribed: boolean; channel_url: string }> {
  if (!initData || initData.trim().length === 0) {
    return { success: true, is_subscribed: true, channel_url: "https://t.me/RealtyMatch" };
  }

  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);

  try {
    const response = await fetch(`${API_BASE_URL}/api/miniapp/check-subscription`, {
      method: "GET",
      headers: {
        Accept: "application/json",
        "X-Init-Data": initData,
      },
      credentials: "omit",
      signal: controller.signal,
    });

    const payload = (await response.json().catch(() => null)) as any;
    if (response.ok && payload?.success === true) {
      return {
        success: true,
        is_subscribed: Boolean(payload.is_subscribed),
        channel_url:
          typeof payload.channel_url === "string" ? payload.channel_url : "https://t.me/RealtyMatch",
      };
    }

    return {
      success: false,
      is_subscribed: false,
      channel_url: "https://t.me/RealtyMatch",
    };
  } catch {
    return {
      success: false,
      is_subscribed: false,
      channel_url: "https://t.me/RealtyMatch",
    };
  } finally {
    clearTimeout(timeoutId);
  }
}
