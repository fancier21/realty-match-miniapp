import test from "node:test";
import assert from "node:assert/strict";
import {
  ApiError,
  checkSubscription,
  fetchMyApplications,
  getApplicationsLoadErrorMessage,
  getUserFacingApiError,
  reportContactTap,
  reportMiniAppVisit,
  requiresNewIdempotencyKey,
  submitPublishRequest,
  withdrawApplication,
  withdrawApplicationLead,
} from "../src/api.ts";
import {
  createIdempotencyKey,
  getInitData,
  getStartParam,
  openTelegramLink,
  requestTelegramWriteAccess,
} from "../src/telegram.ts";
import { tm } from "./i18n_helpers.ts";

// What the person reads (in Russian) for an error, as the screens draw it.
const userError = (error: unknown) => tm(getUserFacingApiError(error));
const loadError = (...args: Parameters<typeof getApplicationsLoadErrorMessage>) =>
  tm(getApplicationsLoadErrorMessage(...args));

test("getUserFacingApiError formats all ApiError kinds properly", () => {
  assert.match(userError(new ApiError("rate_limited")), /Слишком много попыток/);
  assert.match(userError(new ApiError("timeout")), /Сервер отвечает слишком долго/);
  assert.match(userError(new ApiError("network_error")), /Не удалось связаться с сервером/);
  assert.match(userError(new ApiError("not_a_realty_request")), /Не удалось распознать заявку/);
  assert.match(userError(new ApiError("text_too_short")), /минимум 10 символов/);
  assert.match(userError(new ApiError("text_too_long")), /до 4000 символов/);
  assert.match(userError(new ApiError("text_required")), /Пожалуйста, опишите вашу заявку/);
  assert.match(userError(new ApiError("links_not_allowed")), /Ссылки в заявке нельзя/);
  assert.match(userError(new ApiError("too_many_leads")), /слишком много запросов/);
  assert.match(userError(new ApiError("active_limit_reached")), /максимальное число активных заявок/);
  assert.match(userError(new ApiError("daily_limit_exceeded")), /суточный лимит/);
  assert.match(userError(new ApiError("duplicate_submission")), /уже опубликована/);
  assert.match(userError(new ApiError("idempotency_conflict")), /другим текстом/);
  assert.match(userError(new ApiError("expired_session")), /Сессия Telegram устарела/);
  assert.match(userError(new ApiError("invalid_session")), /Ошибка авторизации Telegram/);
  assert.match(userError(new ApiError("invalid_start_param")), /Неверный сценарий запуска/);
  assert.match(userError(new ApiError("request_too_large")), /превышает допустимый предел/);
  assert.match(userError(new ApiError("processing_failed")), /Не удалось обработать заявку/);
  assert.match(userError(new ApiError("subscription_required")), /подписаться на наш официальный канал/);
  assert.match(userError(new ApiError("service_unavailable")), /Сервер временно не может связаться/);
  assert.match(userError(new Error("generic error")), /Не удалось отправить заявку/);
});

test("createIdempotencyKey generates unique, non-empty identifiers", () => {
  const k1 = createIdempotencyKey();
  const k2 = createIdempotencyKey();
  assert.ok(k1 && k1.length > 8);
  assert.ok(k2 && k2.length > 8);
  assert.notEqual(k1, k2);
});

test("getStartParam extracts start parameter correctly", () => {
  const mockWebApp = {
    initData: "valid_init_data",
    initDataUnsafe: { start_param: "publish" },
    ready: () => {},
  };
  assert.equal(getStartParam(mockWebApp), "publish");
  assert.equal(getStartParam({ initData: "", initDataUnsafe: {}, ready: () => {} }), null);
  assert.equal(getStartParam(null), null);
});

test("getInitData extracts initData correctly", () => {
  const mockWebApp = {
    initData: "query_id=123&user=%7B%7D",
    initDataUnsafe: {},
    ready: () => {},
  };
  assert.equal(getInitData(mockWebApp), "query_id=123&user=%7B%7D");
  assert.equal(getInitData({ initData: "  trimmed_data  ", initDataUnsafe: {}, ready: () => {} }), "trimmed_data");
  assert.equal(getInitData({ initData: "", initDataUnsafe: {}, ready: () => {} }), "");
  assert.equal(getInitData(null), "");
});

test("submitPublishRequest returns success on queued 200 response", async () => {
  const originalFetch = globalThis.fetch;
  let capturedUrl: string | undefined;
  let capturedInit: RequestInit | undefined;
  globalThis.fetch = async (url, init) => {
    capturedUrl = String(url);
    capturedInit = init;
    return new Response(
      JSON.stringify({
        success: true,
        status: "queued",
        submission_id: "sub-123",
        source_event_id: 456,
        lead_ids: [789],
        publication_status: "pending",
      }),
      { status: 200, headers: { "Content-Type": "application/json" } },
    );
  };

  try {
    const result = await submitPublishRequest(
      {
        init_data: "test_data",
        direction_hint: "demand",
        text: "Ищу квартиру в Батуми 1+1 до 800$",
        start_param: "publish",
      },
      "idem-1",
    );
    assert.equal(result.success, true);
    assert.equal(result.status, "queued");
    assert.equal(result.submission_id, "sub-123");
    assert.equal(result.source_event_id, 456);
    assert.equal(capturedUrl, "/api/miniapp/publish");
    assert.equal(capturedInit?.method, "POST");
    assert.equal(capturedInit?.credentials, "omit");
    assert.equal(capturedInit?.headers instanceof Headers, false);
    assert.deepEqual(capturedInit?.headers, {
      Accept: "application/json",
      "Content-Type": "application/json",
      "Idempotency-Key": "idem-1",
    });
    assert.deepEqual(JSON.parse(String(capturedInit?.body)), {
      init_data: "test_data",
      direction_hint: "demand",
      text: "Ищу квартиру в Батуми 1+1 до 800$",
      start_param: "publish",
    });
  } finally {
    globalThis.fetch = originalFetch;
  }
});

test("submitPublishRequest maps NOT_A_REALTY_REQUEST to not_a_realty_request error", async () => {
  const originalFetch = globalThis.fetch;
  globalThis.fetch = async () => {
    return new Response(
      JSON.stringify({
        success: false,
        status: "ignored",
        code: "NOT_A_REALTY_REQUEST",
      }),
      { status: 200, headers: { "Content-Type": "application/json" } },
    );
  };

  try {
    await assert.rejects(
      submitPublishRequest(
        {
          init_data: "test_data",
          direction_hint: "demand",
          text: "Продам старый велосипед",
          start_param: "publish",
        },
        "idem-2",
      ),
      (err: any) => {
        assert.equal(err.kind, "not_a_realty_request");
        assert.equal(err.code, "NOT_A_REALTY_REQUEST");
        return true;
      },
    );
  } finally {
    globalThis.fetch = originalFetch;
  }
});

test("submitPublishRequest maps 409 IDEMPOTENCY_CONFLICT", async () => {
  const originalFetch = globalThis.fetch;
  globalThis.fetch = async () => {
    return new Response(
      JSON.stringify({
        success: false,
        status: "failed",
        code: "IDEMPOTENCY_CONFLICT",
      }),
      { status: 409, headers: { "Content-Type": "application/json" } },
    );
  };

  try {
    await assert.rejects(
      submitPublishRequest(
        {
          init_data: "test_data",
          direction_hint: "demand",
          text: "Другой текст с тем же ключом",
          start_param: "publish",
        },
        "idem-3",
      ),
      (err: any) => {
        assert.equal(err.kind, "idempotency_conflict");
        assert.equal(err.statusCode, 409);
        return true;
      },
    );
  } finally {
    globalThis.fetch = originalFetch;
  }
});

test("submitPublishRequest maps 429 RATE_LIMITED", async () => {
  const originalFetch = globalThis.fetch;
  globalThis.fetch = async () => {
    return new Response(
      JSON.stringify({
        success: false,
        status: "failed",
        code: "RATE_LIMITED",
      }),
      { status: 429, headers: { "Content-Type": "application/json" } },
    );
  };

  try {
    await assert.rejects(
      submitPublishRequest(
        {
          init_data: "test_data",
          direction_hint: "demand",
          text: "Текст запроса",
          start_param: "publish",
        },
        "idem-4",
      ),
      (err: any) => {
        assert.equal(err.kind, "rate_limited");
        assert.equal(err.statusCode, 429);
        return true;
      },
    );
  } finally {
    globalThis.fetch = originalFetch;
  }
});

test("submitPublishRequest maps 400 TEXT_TOO_SHORT", async () => {
  const originalFetch = globalThis.fetch;
  globalThis.fetch = async () => {
    return new Response(
      JSON.stringify({
        success: false,
        status: "failed",
        code: "TEXT_TOO_SHORT",
      }),
      { status: 400, headers: { "Content-Type": "application/json" } },
    );
  };

  try {
    await assert.rejects(
      submitPublishRequest(
        {
          init_data: "test_data",
          direction_hint: "demand",
          text: "коротко",
          start_param: "publish",
        },
        "idem-5",
      ),
      (err: any) => {
        assert.equal(err.kind, "text_too_short");
        assert.equal(err.statusCode, 400);
        return true;
      },
    );
  } finally {
    globalThis.fetch = originalFetch;
  }
});

test("submitPublishRequest maps network failure to network_error", async () => {
  const originalFetch = globalThis.fetch;
  globalThis.fetch = async () => {
    throw new TypeError("Failed to fetch");
  };

  try {
    await assert.rejects(
      submitPublishRequest(
        {
          init_data: "test_data",
          direction_hint: "demand",
          text: "Текст запроса",
          start_param: "publish",
        },
        "idem-6",
      ),
      (err: any) => {
        assert.equal(err.kind, "network_error");
        return true;
      },
    );
  } finally {
    globalThis.fetch = originalFetch;
  }
});

test("fetchMyApplications returns empty when initData is missing", async () => {
  const res = await fetchMyApplications("");
  assert.equal(res.success, true);
  assert.deepEqual(res.applications, []);
});

test("fetchMyApplications sends X-Init-Data and parses applications", async () => {
  const originalFetch = globalThis.fetch;
  let capturedUrl = "";
  let capturedHeaders: any = null;

  globalThis.fetch = async (url: any, init: any) => {
    capturedUrl = String(url);
    capturedHeaders = init?.headers;
    return new Response(
      JSON.stringify({
        success: true,
        applications: [
          {
            submission_id: "sub-1",
            text: "Ищу 1+1 в Батуми",
            created_at: "2026-09-28T12:00:00Z",
            status: "active",
            leads: [],
          },
          {
            submission_id: "sub-2",
            text: "Ищу 2+1 в Батуми (отозвана)",
            created_at: "2026-09-27T12:00:00Z",
            status: "withdrawn",
            leads: [],
          },
          {
            submission_id: "sub-3",
            text: "Ищу студию (истекла)",
            created_at: "2026-09-26T12:00:00Z",
            status: "expired",
            leads: [],
          },
        ],
      }),
      { status: 200, headers: { "Content-Type": "application/json" } },
    );
  };

  try {
    const res = await fetchMyApplications("valid_init_data");
    assert.equal(res.success, true);
    assert.equal(res.applications.length, 3);
    assert.equal(res.applications[0].status, "active");
    assert.equal(res.applications[1].status, "withdrawn");
    assert.equal(res.applications[2].status, "expired");
    assert.match(capturedUrl, /\/api\/miniapp\/my-applications/);
    assert.equal(capturedHeaders["X-Init-Data"], "valid_init_data");
  } finally {
    globalThis.fetch = originalFetch;
  }
});

test("withdrawApplication sends POST to endpoint with X-Init-Data", async () => {
  const originalFetch = globalThis.fetch;
  let capturedUrl = "";
  let capturedMethod = "";
  let capturedHeaders: any = null;

  globalThis.fetch = async (url: any, init: any) => {
    capturedUrl = String(url);
    capturedMethod = init?.method;
    capturedHeaders = init?.headers;
    return new Response(JSON.stringify({ success: true }), {
      status: 200,
      headers: { "Content-Type": "application/json" },
    });
  };

  try {
    const res = await withdrawApplication("valid_init_data", "sub-123");
    assert.equal(res.success, true);
    assert.match(capturedUrl, /\/api\/miniapp\/my-applications\/sub-123\/withdraw/);
    assert.equal(capturedMethod, "POST");
    assert.equal(capturedHeaders["X-Init-Data"], "valid_init_data");
  } finally {
    globalThis.fetch = originalFetch;
  }
});

test("submitPublishRequest maps 403 SUBSCRIPTION_REQUIRED to subscription_required error with channelUrl", async () => {
  const originalFetch = globalThis.fetch;
  globalThis.fetch = async () => {
    return new Response(
      JSON.stringify({
        success: false,
        status: "failed",
        code: "SUBSCRIPTION_REQUIRED",
        channel_url: "https://t.me/RealtyMatch",
      }),
      { status: 403, headers: { "Content-Type": "application/json" } },
    );
  };

  try {
    await submitPublishRequest(
      {
        init_data: "valid_init_data",
        direction_hint: "demand",
        text: "Ищу студию в Батуми до 500$",
        start_param: "publish",
      },
      "test-key-sub",
    );
    assert.fail("Should have thrown ApiError");
  } catch (err: any) {
    assert.ok(err instanceof ApiError);
    assert.equal(err.kind, "subscription_required");
    assert.equal(err.statusCode, 403);
    assert.equal(err.channelUrl, "https://t.me/RealtyMatch");
  } finally {
    globalThis.fetch = originalFetch;
  }
});

test("submitPublishRequest maps 503 TELEGRAM_SERVICE_UNAVAILABLE to service_unavailable error", async () => {
  const originalFetch = globalThis.fetch;
  globalThis.fetch = async () => {
    return new Response(
      JSON.stringify({
        success: false,
        status: "failed",
        code: "TELEGRAM_SERVICE_UNAVAILABLE",
      }),
      { status: 503, headers: { "Content-Type": "application/json" } },
    );
  };

  try {
    await submitPublishRequest(
      {
        init_data: "valid_init_data",
        direction_hint: "demand",
        text: "Ищу студию в Батуми до 500$",
        start_param: "publish",
      },
      "test-key-503",
    );
    assert.fail("Should have thrown ApiError");
  } catch (err: any) {
    assert.ok(err instanceof ApiError);
    assert.equal(err.kind, "service_unavailable");
    assert.equal(err.statusCode, 503);
  } finally {
    globalThis.fetch = originalFetch;
  }
});

test("checkSubscription returns subscription status and channelUrl", async () => {
  const originalFetch = globalThis.fetch;
  globalThis.fetch = async (url: any, init: any) => {
    assert.match(String(url), /\/api\/miniapp\/check-subscription/);
    assert.equal(init?.headers?.["X-Init-Data"], "valid_init_data");
    return new Response(
      JSON.stringify({
        success: true,
        is_subscribed: false,
        channel_url: "https://t.me/RealtyMatch",
      }),
      { status: 200, headers: { "Content-Type": "application/json" } },
    );
  };

  try {
    const res = await checkSubscription("valid_init_data");
    assert.equal(res.success, true);
    assert.equal(res.is_subscribed, false);
    assert.equal(res.channel_url, "https://t.me/RealtyMatch");
  } finally {
    globalThis.fetch = originalFetch;
  }
});

test("openTelegramLink delegates to webApp.openTelegramLink when available", () => {
  let openedUrl = "";
  const mockWebApp: any = {
    openTelegramLink: (url: string) => {
      openedUrl = url;
    },
  };

  openTelegramLink(mockWebApp, "https://t.me/RealtyMatch");
  assert.equal(openedUrl, "https://t.me/RealtyMatch");
});

test("requestTelegramWriteAccess returns false when webApp is null or method missing", async () => {
  const resultNull = await requestTelegramWriteAccess(null);
  assert.equal(resultNull, false);

  const resultNoMethod = await requestTelegramWriteAccess({} as any);
  assert.equal(resultNoMethod, false);
});

test("requestTelegramWriteAccess returns true when granted", async () => {
  const mockWebApp: any = {
    requestWriteAccess: (cb: (allowed: boolean) => void) => {
      cb(true);
    },
  };
  const result = await requestTelegramWriteAccess(mockWebApp);
  assert.equal(result, true);
});

test("requestTelegramWriteAccess returns false when rejected", async () => {
  const mockWebApp: any = {
    requestWriteAccess: (cb: (allowed: boolean) => void) => {
      cb(false);
    },
  };
  const result = await requestTelegramWriteAccess(mockWebApp);
  assert.equal(result, false);
});

function jsonResponse(
  status: number,
  body: unknown,
  extraHeaders: Record<string, string> = {},
): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json", ...extraHeaders },
  });
}

async function withMockedFetch(
  handler: (url: any, init: any) => Promise<Response>,
  run: () => Promise<void>,
): Promise<void> {
  const originalFetch = globalThis.fetch;
  globalThis.fetch = handler as typeof fetch;
  try {
    await run();
  } finally {
    globalThis.fetch = originalFetch;
  }
}

test("requiresNewIdempotencyKey is true only for outcomes the backend stored under the key", () => {
  assert.equal(
    requiresNewIdempotencyKey(new ApiError("idempotency_conflict", "IDEMPOTENCY_CONFLICT", 409)),
    true,
  );
  assert.equal(
    requiresNewIdempotencyKey(new ApiError("processing_failed", "PROCESSING_FAILED", 500)),
    true,
  );
  // A gateway failure carries no backend code: the request may still run or have succeeded.
  assert.equal(requiresNewIdempotencyKey(new ApiError("processing_failed", undefined, 502)), false);
  assert.equal(requiresNewIdempotencyKey(new ApiError("timeout")), false);
  assert.equal(requiresNewIdempotencyKey(new ApiError("network_error")), false);
  assert.equal(requiresNewIdempotencyKey(new ApiError("rate_limited", "RATE_LIMITED", 429)), false);
  assert.equal(requiresNewIdempotencyKey(new Error("unrelated")), false);
});

test("submitPublishRequest: a backend 500 needs a new key, a bare gateway 502 does not", async () => {
  const request = {
    init_data: "valid_init_data",
    direction_hint: "demand" as const,
    text: "Ищу квартиру в Батуми до 800$",
    start_param: "publish",
  };

  await withMockedFetch(
    async () => jsonResponse(500, { success: false, status: "failed", code: "PROCESSING_FAILED" }),
    async () => {
      await assert.rejects(submitPublishRequest(request, "k-500"), (err: any) => {
        assert.equal(err.kind, "processing_failed");
        assert.equal(requiresNewIdempotencyKey(err), true);
        return true;
      });
    },
  );

  await withMockedFetch(
    async () => new Response("Bad gateway", { status: 502 }),
    async () => {
      await assert.rejects(submitPublishRequest(request, "k-502"), (err: any) => {
        assert.equal(err.kind, "processing_failed");
        assert.equal(requiresNewIdempotencyKey(err), false);
        return true;
      });
    },
  );
});

test("fetchMyApplications reports why loading failed", async () => {
  const cases: Array<{ name: string; handler: () => Promise<Response>; expected: string }> = [
    {
      name: "expired session",
      handler: async () =>
        jsonResponse(401, { success: false, status: "failed", code: "EXPIRED_INIT_DATA" }),
      expected: "expired_session",
    },
    {
      name: "invalid session",
      handler: async () =>
        jsonResponse(401, { success: false, status: "failed", code: "INVALID_INIT_DATA" }),
      expected: "invalid_session",
    },
    {
      name: "rate limit",
      handler: async () =>
        jsonResponse(429, { success: false, status: "failed", code: "RATE_LIMITED" }),
      expected: "rate_limited",
    },
    {
      name: "gateway failure",
      handler: async () => new Response("Bad gateway", { status: 502 }),
      expected: "processing_failed",
    },
    {
      name: "network failure",
      handler: async () => {
        throw new TypeError("Failed to fetch");
      },
      expected: "network_error",
    },
    {
      name: "timeout",
      handler: async () => {
        throw new DOMException("The operation was aborted.", "AbortError");
      },
      expected: "timeout",
    },
    {
      name: "garbled 200 body",
      handler: async () => new Response("not json", { status: 200 }),
      expected: "invalid_response",
    },
  ];

  for (const testCase of cases) {
    await withMockedFetch(testCase.handler, async () => {
      const res = await fetchMyApplications("valid_init_data");
      assert.equal(res.success, false, testCase.name);
      assert.deepEqual(res.applications, [], testCase.name);
      assert.equal(res.error, testCase.expected, testCase.name);
    });
  }
});

test("withdrawApplication rejects with a specific error kind", async () => {
  const cases: Array<{ name: string; handler: () => Promise<Response>; expected: string }> = [
    {
      name: "expired session",
      handler: async () =>
        jsonResponse(401, { success: false, status: "failed", code: "EXPIRED_INIT_DATA" }),
      expected: "expired_session",
    },
    {
      name: "rate limit",
      handler: async () =>
        jsonResponse(429, { success: false, status: "failed", code: "RATE_LIMITED" }),
      expected: "rate_limited",
    },
    {
      name: "not the owner",
      handler: async () => jsonResponse(403, { success: false, code: "UNAUTHORIZED" }),
      expected: "not_found",
    },
    {
      name: "unknown application",
      handler: async () => jsonResponse(404, { success: false, code: "NOT_FOUND" }),
      expected: "not_found",
    },
    {
      name: "server error",
      handler: async () =>
        jsonResponse(500, { success: false, status: "failed", code: "PROCESSING_FAILED" }),
      expected: "processing_failed",
    },
    {
      name: "network failure",
      handler: async () => {
        throw new TypeError("Failed to fetch");
      },
      expected: "network_error",
    },
  ];

  for (const testCase of cases) {
    await withMockedFetch(testCase.handler, async () => {
      await assert.rejects(withdrawApplication("valid_init_data", "sub-1"), (err: any) => {
        assert.ok(err instanceof ApiError, testCase.name);
        assert.equal(err.kind, testCase.expected, testCase.name);
        return true;
      });
    });
  }
});

test("withdrawApplicationLead posts to the endpoint of that one request with X-Init-Data", async () => {
  let capturedUrl = "";
  let capturedMethod = "";
  let capturedHeaders: any = null;

  await withMockedFetch(
    async (url: any, init: any) => {
      capturedUrl = String(url);
      capturedMethod = init?.method;
      capturedHeaders = init?.headers;
      return jsonResponse(200, { success: true });
    },
    async () => {
      const res = await withdrawApplicationLead("valid_init_data", "sub-123", "17");

      assert.equal(res.success, true);
      assert.match(capturedUrl, /\/api\/miniapp\/my-applications\/sub-123\/leads\/17\/withdraw$/);
      assert.equal(capturedMethod, "POST");
      assert.equal(capturedHeaders["X-Init-Data"], "valid_init_data");
    },
  );
});

test("withdrawApplicationLead puts nothing but the two ids into the path", async () => {
  let capturedUrl = "";

  await withMockedFetch(
    async (url: any) => {
      capturedUrl = String(url);
      return jsonResponse(200, { success: true });
    },
    async () => {
      await withdrawApplicationLead("valid_init_data", "sub/../1", "2/../3?x=1");

      assert.match(
        capturedUrl,
        /\/api\/miniapp\/my-applications\/sub%2F\.\.%2F1\/leads\/2%2F\.\.%2F3%3Fx%3D1\/withdraw$/,
      );
    },
  );
});

test("withdrawApplicationLead does not call the server without a session or for a demo application", async () => {
  await withMockedFetch(
    async () => {
      throw new Error("the server must not be called");
    },
    async () => {
      assert.deepEqual(await withdrawApplicationLead("", "sub-1", "1"), { success: true });
      assert.deepEqual(await withdrawApplicationLead("   ", "sub-1", "1"), { success: true });
      assert.deepEqual(await withdrawApplicationLead("valid_init_data", "demo-1", "1"), {
        success: true,
      });
    },
  );
});

test("withdrawApplicationLead rejects with a specific error kind", async () => {
  const cases: Array<{ name: string; handler: () => Promise<Response>; expected: string }> = [
    {
      name: "expired session",
      handler: async () =>
        jsonResponse(401, { success: false, status: "failed", code: "EXPIRED_INIT_DATA" }),
      expected: "expired_session",
    },
    {
      name: "rate limit",
      handler: async () =>
        jsonResponse(429, { success: false, status: "failed", code: "RATE_LIMITED" }),
      expected: "rate_limited",
    },
    {
      name: "not the owner",
      handler: async () => jsonResponse(403, { success: false, code: "UNAUTHORIZED" }),
      expected: "not_found",
    },
    {
      name: "unknown request",
      handler: async () => jsonResponse(404, { success: false, code: "NOT_FOUND" }),
      expected: "not_found",
    },
    {
      name: "server error",
      handler: async () =>
        jsonResponse(500, { success: false, status: "failed", code: "PROCESSING_FAILED" }),
      expected: "processing_failed",
    },
    {
      name: "network failure",
      handler: async () => {
        throw new TypeError("Failed to fetch");
      },
      expected: "network_error",
    },
    {
      name: "timeout",
      handler: async () => {
        throw new DOMException("The operation was aborted.", "AbortError");
      },
      expected: "timeout",
    },
  ];

  for (const testCase of cases) {
    await withMockedFetch(testCase.handler, async () => {
      await assert.rejects(withdrawApplicationLead("valid_init_data", "sub-1", "1"), (err: any) => {
        assert.ok(err instanceof ApiError, testCase.name);
        assert.equal(err.kind, testCase.expected, testCase.name);
        return true;
      });
    });
  }
});

test("a 429 on withdrawing one request carries Retry-After into the message", async () => {
  await withMockedFetch(
    async () =>
      jsonResponse(
        429,
        { success: false, status: "failed", code: "RATE_LIMITED" },
        { "Retry-After": "12" },
      ),
    async () => {
      await assert.rejects(withdrawApplicationLead("valid_init_data", "sub-1", "1"), (err: any) => {
        assert.equal(err.kind, "rate_limited");
        assert.equal(err.retryAfterSeconds, 12);
        assert.match(userError(err), /Повторите через 12 с\./);
        return true;
      });
    },
  );
});

test("getApplicationsLoadErrorMessage picks a message by cause", () => {
  assert.match(loadError("rate_limited"), /Слишком много попыток/);
  assert.match(loadError("expired_session"), /Сессия Telegram устарела/);
  assert.match(loadError("invalid_session"), /Ошибка авторизации Telegram/);
  assert.match(loadError("network_error"), /Не удалось связаться с сервером/);
  assert.match(loadError("timeout"), /Сервер отвечает слишком долго/);
  assert.match(loadError("processing_failed"), /Не удалось получить список заявок/);
  assert.match(loadError(undefined), /Не удалось получить список заявок/);
  assert.match(userError(new ApiError("not_found")), /Заявка не найдена/);
  assert.match(userError(new ApiError("processing_failed")), /ещё раз немного позже/);
});

test("a 429 carries Retry-After into the error and into the message", async () => {
  const limited = () =>
    jsonResponse(
      429,
      { success: false, status: "failed", code: "RATE_LIMITED" },
      { "Retry-After": "7" },
    );

  await withMockedFetch(
    async () => limited(),
    async () => {
      await assert.rejects(
        submitPublishRequest(
          {
            init_data: "valid_init_data",
            direction_hint: "demand",
            text: "Ищу квартиру в Батуми до 800$",
            start_param: "publish",
          },
          "k-429",
        ),
        (err: any) => {
          assert.equal(err.kind, "rate_limited");
          assert.equal(err.retryAfterSeconds, 7);
          assert.match(userError(err), /Повторите через 7 с\./);
          return true;
        },
      );

      await assert.rejects(withdrawApplication("valid_init_data", "sub-1"), (err: any) => {
        assert.equal(err.kind, "rate_limited");
        assert.equal(err.retryAfterSeconds, 7);
        assert.match(userError(err), /Повторите через 7 с\./);
        return true;
      });

      const res = await fetchMyApplications("valid_init_data");
      assert.equal(res.error, "rate_limited");
      assert.equal(res.retryAfterSeconds, 7);
      assert.match(
        loadError(res.error, res.retryAfterSeconds),
        /Повторите через 7 с\./,
      );
    },
  );
});

test("Retry-After is shown in minutes for long waits and ignored when unusable", async () => {
  const cases: Array<{ header: string | null; seconds: number | undefined; text: RegExp }> = [
    { header: "60", seconds: 60, text: /Повторите через 1 мин\./ },
    { header: "90", seconds: 90, text: /Повторите через 2 мин\./ },
    { header: "999999", seconds: 3600, text: /Повторите через 60 мин\./ },
    { header: "0", seconds: undefined, text: /Подождите немного/ },
    { header: "abc", seconds: undefined, text: /Подождите немного/ },
    { header: "Wed, 21 Oct 2026 07:28:00 GMT", seconds: undefined, text: /Подождите немного/ },
    // Header not exposed by the backend (older deploy): the generic text is used.
    { header: null, seconds: undefined, text: /Подождите немного/ },
  ];

  for (const testCase of cases) {
    const headers: Record<string, string> =
      testCase.header === null ? {} : { "Retry-After": testCase.header };
    await withMockedFetch(
      async () =>
        jsonResponse(429, { success: false, status: "failed", code: "RATE_LIMITED" }, headers),
      async () => {
        const res = await fetchMyApplications("valid_init_data");
        assert.equal(res.retryAfterSeconds, testCase.seconds, String(testCase.header));
        assert.match(
          loadError(res.error, res.retryAfterSeconds),
          testCase.text,
          String(testCase.header),
        );
      },
    );
  }
});

test("reportMiniAppVisit posts to the visit endpoint with X-Init-Data and no body", async () => {
  let capturedUrl = "";
  let capturedInit: any = null;
  await withMockedFetch(
    async (url, init) => {
      capturedUrl = String(url);
      capturedInit = init;
      return jsonResponse(200, { success: true });
    },
    async () => {
      assert.equal(await reportMiniAppVisit("valid_init_data"), true);
    },
  );

  assert.match(capturedUrl, /\/api\/miniapp\/visit$/);
  assert.equal(capturedInit.method, "POST");
  assert.equal(capturedInit.headers["X-Init-Data"], "valid_init_data");
  assert.equal(capturedInit.body, undefined);
  assert.equal(capturedInit.credentials, "omit");
  // The Mini App may close right after a tap; the request has to outlive the page.
  assert.equal(capturedInit.keepalive, true);
});

test("reportContactTap posts the match id and the kind of the button", async () => {
  const urls: string[] = [];
  await withMockedFetch(
    async (url) => {
      urls.push(String(url));
      return jsonResponse(200, { success: true });
    },
    async () => {
      assert.equal(await reportContactTap("valid_init_data", { matchId: "17", kind: "contact" }), true);
      assert.equal(await reportContactTap("valid_init_data", { matchId: "17", kind: "post" }), true);
    },
  );

  assert.equal(urls.length, 2);
  assert.match(urls[0], /\/api\/miniapp\/matches\/17\/taps\/contact$/);
  assert.match(urls[1], /\/api\/miniapp\/matches\/17\/taps\/post$/);
});

test("usage events are not sent without initData, and not for a card that is not a match", async () => {
  let calls = 0;
  await withMockedFetch(
    async () => {
      calls += 1;
      return jsonResponse(200, { success: true });
    },
    async () => {
      assert.equal(await reportMiniAppVisit(""), false);
      assert.equal(await reportMiniAppVisit("   "), false);
      assert.equal(await reportContactTap("", { matchId: "17", kind: "contact" }), false);
      for (const matchId of ["demo-1", "", "17/../1", "1.5", "-1", "9".repeat(19)]) {
        assert.equal(
          await reportContactTap("valid_init_data", { matchId, kind: "contact" }),
          false,
          matchId,
        );
      }
    },
  );

  assert.equal(calls, 0);
});

test("usage events never throw: a refusal or a network failure is just false", async () => {
  await withMockedFetch(
    async () => jsonResponse(404, { success: false, code: "NOT_FOUND" }),
    async () => {
      assert.equal(await reportContactTap("valid_init_data", { matchId: "17", kind: "contact" }), false);
    },
  );
  await withMockedFetch(
    async () => jsonResponse(429, { success: false, code: "RATE_LIMITED" }),
    async () => {
      assert.equal(await reportMiniAppVisit("valid_init_data"), false);
    },
  );
  await withMockedFetch(
    async () => {
      throw new TypeError("Failed to fetch");
    },
    async () => {
      assert.equal(await reportMiniAppVisit("valid_init_data"), false);
      assert.equal(await reportContactTap("valid_init_data", { matchId: "17", kind: "post" }), false);
    },
  );
});
