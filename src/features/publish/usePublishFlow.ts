import { useEffect, useRef, useState } from "react";
import {
  ApiError,
  checkSubscription,
  getUserFacingApiError,
  requiresNewIdempotencyKey,
  submitPublishRequest,
  type DirectionHint,
} from "../../api";
import type { Message } from "../../i18n/types";
import type { Screen } from "../../screen";
import { effectiveStartParam, isAllowedStartParam } from "../../startParam";
import {
  createIdempotencyKey,
  getInitData,
  getStartParam,
  requestTelegramWriteAccess,
  type TelegramWebApp,
} from "../../telegram";
import { MAX_TEXT_LENGTH, getValidationError, limitUnicodeCharacters } from "./validation";

const DEFAULT_CHANNEL_URL = "https://t.me/RealtyMatch";

interface SubmitOptions {
  /** Idempotency key to use; defaults to the current one. */
  requestKey?: string;
  /**
   * Set when we are re-trying after `subscription_required`:
   *  - "manual": user tapped "Я подписался" (show the warning if still not subscribed)
   *  - "auto":   user returned to the Mini App (stay silent if still not subscribed)
   */
  recheck?: "manual" | "auto";
}

interface UsePublishFlowOptions {
  webApp: TelegramWebApp | null;
  /** The screen now. The flow moves the app between its own screens through `setScreen`. */
  screen: Screen;
  setScreen: (screen: Screen) => void;
}

/**
 * Publishing an application: the draft (role, text), sending it, and the check that the
 * person is subscribed to the channel. The screens only draw what this holds.
 */
export function usePublishFlow({ webApp: activeWebApp, screen, setScreen }: UsePublishFlowOptions) {
  const [direction, setDirection] = useState<DirectionHint | null>(null);
  const [text, setText] = useState("");
  // Kept as a Message, not as words: the screen puts it into the language it is in when it draws.
  const [error, setError] = useState<Message | null>(null);
  const [retryNeedsNewIdempotencyKey, setRetryNeedsNewIdempotencyKey] = useState(false);
  const [idempotencyKey, setIdempotencyKey] = useState(createIdempotencyKey);
  const [textTruncated, setTextTruncated] = useState(false);

  // Inline subscription banner state (replaces modal popup)
  const [subscriptionRequired, setSubscriptionRequired] = useState(false);
  const [subscriptionChannelUrl, setSubscriptionChannelUrl] = useState(DEFAULT_CHANNEL_URL);
  const [isCheckingSubscription, setIsCheckingSubscription] = useState(false);
  const [subscriptionCheckFailed, setSubscriptionCheckFailed] = useState(false);

  const submitInFlightRef = useRef(false);

  const startParam = getStartParam(activeWebApp);

  // Telegram Closing Confirmation
  useEffect(() => {
    if (!activeWebApp?.enableClosingConfirmation) {
      return;
    }

    if (text.trim().length > 0 && screen === "form") {
      activeWebApp.enableClosingConfirmation();
    } else {
      activeWebApp.disableClosingConfirmation?.();
    }
  }, [text, screen, activeWebApp]);

  function chooseDirection(nextDirection: DirectionHint) {
    if (direction !== null && direction !== nextDirection) {
      setText("");
      setTextTruncated(false);
    }
    setDirection(nextDirection);
    setScreen("form");
    setError(null);
    setRetryNeedsNewIdempotencyKey(false);
    setIdempotencyKey(createIdempotencyKey());
  }

  function changeText(value: string) {
    const nextText = limitUnicodeCharacters(value, MAX_TEXT_LENGTH);
    setText(nextText);
    // Pasting/typing past the limit silently cuts the text; tell the user (and screen readers).
    setTextTruncated(nextText !== value);
    if (error) {
      setError(null);
    }
    setRetryNeedsNewIdempotencyKey(false);

    if (nextText !== text) {
      setIdempotencyKey(createIdempotencyKey());
    }
  }

  function editSubmission() {
    setError(null);
    setRetryNeedsNewIdempotencyKey(false);
    setScreen("form");
  }

  function retrySubmission() {
    const requestKey = retryNeedsNewIdempotencyKey
      ? createIdempotencyKey()
      : idempotencyKey;
    if (requestKey !== idempotencyKey) {
      setIdempotencyKey(requestKey);
    }
    setRetryNeedsNewIdempotencyKey(false);
    void performSubmit({ requestKey });
  }

  // The one and only submit path (initial send, manual "Я подписался" and the
  // silent re-check on return from the channel), so validation and guards can't diverge.
  async function performSubmit({ requestKey = idempotencyKey, recheck }: SubmitOptions = {}) {
    if (submitInFlightRef.current) {
      return;
    }

    if (!direction) {
      if (!recheck) {
        setScreen("direction");
      }
      return;
    }

    // For the silent re-check we never surface validation problems: the user
    // will see them on the next explicit tap.
    const validationError = getValidationError(text);
    if (validationError) {
      if (recheck === "auto") {
        return;
      }
      setError(validationError);
      setScreen("form");
      return;
    }

    const currentInitData = getInitData(activeWebApp);
    if (!currentInitData) {
      if (recheck === "auto") {
        return;
      }
      setError({ key: "flow.openInTelegram" });
      setScreen("error");
      return;
    }

    // Telegram omits start_param when the Main Mini App is opened from the
    // bot profile/menu. The backend verifies initData and accepts that signed
    // launch path, and a link with a source tag (src_...); it still rejects any
    // other explicitly unexpected parameter, and so does this check.
    const launchParam = effectiveStartParam(startParam);
    if (!isAllowedStartParam(launchParam)) {
      if (recheck === "auto") {
        return;
      }
      setError({ key: "flow.openViaButton" });
      setScreen("error");
      return;
    }

    submitInFlightRef.current = true;
    setError(null);
    if (recheck) {
      setIsCheckingSubscription(true);
      if (recheck === "manual") {
        setSubscriptionCheckFailed(false);
      }
    } else {
      setScreen("submitting");
    }

    try {
      if (recheck) {
        // Cheap, side-effect-free probe first. Re-POSTing the whole submission just to
        // learn that the user still hasn't subscribed would, on every return to the app,
        // hit the publish endpoint and re-open the write-access dialog.
        const subscription = await checkSubscription(currentInitData);
        if (subscription.success && !subscription.is_subscribed) {
          if (recheck === "manual") {
            setSubscriptionCheckFailed(true);
          }
          setSubscriptionChannelUrl(subscription.channel_url);
          return;
        }
        // Subscribed - or the probe itself failed (success: false). In both cases the
        // publish request below is authoritative and surfaces any real problem.
      }

      // Request write access so the bot can reliably send DM notifications.
      // If permission was already given, Telegram proceeds silently without any modal.
      // requestTelegramWriteAccess never rejects and settles within its own timeout (telegram.ts).
      await requestTelegramWriteAccess(activeWebApp);

      await submitPublishRequest(
        {
          init_data: currentInitData,
          direction_hint: direction,
          text,
          start_param: launchParam,
        },
        requestKey,
      );

      activeWebApp?.disableClosingConfirmation?.();
      setSubscriptionRequired(false);
      setSubscriptionCheckFailed(false);
      setScreen("success");
    } catch (requestError) {
      if (requestError instanceof ApiError && requestError.kind === "subscription_required") {
        if (recheck) {
          if (recheck === "manual") {
            setSubscriptionCheckFailed(true);
          }
        } else {
          setSubscriptionChannelUrl(requestError.channelUrl || DEFAULT_CHANNEL_URL);
          setSubscriptionRequired(true);
          setSubscriptionCheckFailed(false);
          setScreen("form");
        }
        return;
      }

      setSubscriptionRequired(false);
      setError(getUserFacingApiError(requestError));
      // A final failure is remembered by the backend under this key and would simply be
      // replayed; see requiresNewIdempotencyKey.
      setRetryNeedsNewIdempotencyKey(requiresNewIdempotencyKey(requestError));
      setScreen("error");
    } finally {
      submitInFlightRef.current = false;
      if (recheck) {
        setIsCheckingSubscription(false);
      }
    }
  }

  // Always points at the latest performSubmit. Listeners registered once (like
  // visibilitychange below) go through it, so they can never submit stale
  // text / direction / idempotency key from an old render.
  const submitRef = useRef(performSubmit);
  useEffect(() => {
    submitRef.current = performSubmit;
  });

  // Auto-recheck subscription silently when user returns to the Mini App
  // (e.g. after swiping down to subscribe in the channel).
  // If still not subscribed, we stay quiet and do NOT show the warning message
  // until the user explicitly taps "Я подписался".
  useEffect(() => {
    if (!subscriptionRequired || screen !== "form") return;

    const handleVisibilityChange = () => {
      if (document.visibilityState === "visible") {
        void submitRef.current({ recheck: "auto" });
      }
    };

    document.addEventListener("visibilitychange", handleVisibilityChange);
    return () => document.removeEventListener("visibilitychange", handleVisibilityChange);
  }, [subscriptionRequired, screen]);

  // Forget the application that was just sent. Without this the submitted text (and its
  // idempotency key) would come back if the user starts a new application with the same role.
  function resetDraft() {
    setDirection(null);
    setText("");
    setTextTruncated(false);
    setError(null);
    setSubscriptionRequired(false);
    setSubscriptionCheckFailed(false);
    setRetryNeedsNewIdempotencyKey(false);
    setIdempotencyKey(createIdempotencyKey());
  }

  // What the button under the form does: send, or, while the subscription is awaited,
  // check it ("Я подписался").
  function submit() {
    void performSubmit({ recheck: subscriptionRequired ? "manual" : undefined });
  }

  // Leaving the form for the start screen: whatever it was complaining about is forgotten.
  function dismissProblems() {
    setError(null);
    setSubscriptionRequired(false);
    setSubscriptionCheckFailed(false);
    setRetryNeedsNewIdempotencyKey(false);
  }

  return {
    direction,
    text,
    error,
    textTruncated,
    isCheckingSubscription,
    subscriptionRequired,
    subscriptionCheckFailed,
    subscriptionChannelUrl,
    chooseDirection,
    changeText,
    submit,
    retry: retrySubmission,
    editSubmission,
    resetDraft,
    dismissProblems,
  };
}

export type PublishFlow = ReturnType<typeof usePublishFlow>;
