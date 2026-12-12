import { ArrowRight, Check, Home, Search, ShieldCheck } from "lucide-react";
import { useRef, type ChangeEvent, type FormEvent, type MouseEvent } from "react";
import type { DirectionHint } from "../../api";
import { useI18n } from "../../i18n/context";
import type { Message } from "../../i18n/types";
import { SCREEN_CONTENT_ID } from "../../screen";
import { getInitData, openTelegramLink, type TelegramWebApp } from "../../telegram";
import { SubscriptionBanner } from "./SubscriptionBanner";
import { useKeyboardInset } from "./useKeyboardInset";
import { MAX_TAGS, MAX_TEXT_LENGTH, countTags, countUnicodeCharacters } from "./validation";

interface FormScreenProps {
  webApp: TelegramWebApp | null;
  direction: DirectionHint | null;
  text: string;
  error: Message | null;
  /** The text was cut to the limit while it was typed or pasted. */
  textTruncated: boolean;
  /** The request is on the way: the form stays, but cannot be sent again. */
  isSubmitting: boolean;
  isCheckingSubscription: boolean;
  subscriptionRequired: boolean;
  subscriptionCheckFailed: boolean;
  subscriptionChannelUrl: string;
  onTextChange: (value: string) => void;
  onSubmit: () => void;
}

/** Screen 2: the request form (while its request is sent it is the same, read-only, form). */
export function FormScreen({
  webApp,
  direction,
  text,
  error,
  textTruncated,
  isSubmitting,
  isCheckingSubscription,
  subscriptionRequired,
  subscriptionCheckFailed,
  subscriptionChannelUrl,
  onTextChange,
  onSubmit,
}: FormScreenProps) {
  const { t, tm } = useI18n();
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);
  const submitButtonRef = useRef<HTMLButtonElement | null>(null);

  // The form is the same while it is sent; `screen` is what the keyboard handling tells the two apart by.
  const screen = isSubmitting ? "submitting" : "form";

  // Do not call webApp.expand() anywhere: Telegram should control the native
  // bottom sheet itself so the user can minimize it with a vertical swipe.
  const { dismissKeyboard } = useKeyboardInset({
    active: screen === "form",
    webApp,
    textareaRef,
  });
  const isInsideTelegram = getInitData(webApp).length > 0;

  const charCount = countUnicodeCharacters(text);
  const tagCount = countTags(text);
  const isSubmitBusy = screen === "submitting" || isCheckingSubscription;

  // Detect whether the Mini App was opened from the channel itself
  const isFromChannel = webApp?.initDataUnsafe?.chat_type === "channel";

  const placeholder = t(direction === "demand" ? "form.placeholder.demand" : "form.placeholder.offer");

  function handleSubmitButtonPress() {
    // aria-disabled (not `disabled`) keeps focus on the button, so the click itself must be guarded.
    if (isSubmitBusy) {
      return;
    }
    dismissKeyboard();
    // A press that began on the button left the focus where it was (see handleSubmitButtonMouseDown);
    // it is the button's now, as after any click.
    submitButtonRef.current?.focus({ preventScroll: true });
    onSubmit();
  }

  // While the keyboard is up, pressing the button must not take the focus off the field: the
  // keyboard would close first, the page would move under the finger, and the click would be lost.
  function handleSubmitButtonMouseDown(event: MouseEvent<HTMLButtonElement>) {
    if (document.activeElement === textareaRef.current) {
      event.preventDefault();
    }
  }

  function handleTextChange(event: ChangeEvent<HTMLTextAreaElement>) {
    onTextChange(event.target.value);
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    handleSubmitButtonPress();
  }

  return (
    <section
      id={SCREEN_CONTENT_ID}
      tabIndex={-1}
      className="form-screen"
      aria-labelledby="form-heading-title"
    >
      <div className="form-header-block">
        <div className="form-role-icon" aria-hidden="true">
          {direction === "demand" ? (
            <Search className="app-icon app-icon--lg" strokeWidth={2} />
          ) : (
            <Home className="app-icon app-icon--lg" strokeWidth={1.9} />
          )}
        </div>
        <h1 id="form-heading-title" className="form-title" tabIndex={-1}>
          {direction === "demand" ? t("form.title.demand") : t("form.title.offer")}
        </h1>
        <p className="form-subtitle">
          {direction === "demand"
            ? t("form.subtitle.demand")
            : t("form.subtitle.offer")}
        </p>
      </div>

      {!isInsideTelegram && (
        <div className="context-notice-badge" role="status">
          {t("form.notInTelegram")}
        </div>
      )}

      <form className="form-body" onSubmit={handleSubmit} noValidate aria-label={t("form.ariaForm")}>
        {/* What can scroll when there is little room (the keyboard is up): the field, a message,
            the subscription notice. The button below it never does. */}
        <div className="form-fields">
          <div className="smart-textarea-card">
            <label htmlFor="application-text" className="visually-hidden">
              {direction === "demand"
                ? t("form.label.demand")
                : t("form.label.offer")}
            </label>

            {/* A textarea is as tall as its rows, whatever its placeholder is, so on a narrow screen
                the last lines of the placeholder were cut off. The invisible copy of the placeholder
                shares the grid cell with the field and gives it the height the placeholder needs. */}
            <div className="textarea-field">
              <textarea
                ref={textareaRef}
                id="application-text"
                name="text"
                value={text}
                onChange={handleTextChange}
                placeholder={placeholder}
                rows={5}
                aria-required="true"
                aria-invalid={Boolean(error)}
                aria-describedby={error ? "form-error-msg text-counters" : "text-counters"}
                readOnly={screen === "submitting"}
              />
              <div className="textarea-placeholder-size" aria-hidden="true">
                {placeholder}
              </div>
            </div>

            {/* Not a live region: it would be re-announced on every keystroke. The text is read once,
                as the textarea's description. aria-label on a plain <span> is ignored, hence the hidden text. */}
            <div id="text-counters" className="textarea-counters-row">
              <span id="text-count">
                <span aria-hidden="true">
                  {charCount} / {MAX_TEXT_LENGTH}
                </span>
                <span className="visually-hidden">
                  {t("form.charCountA11y", { count: charCount, max: MAX_TEXT_LENGTH })}
                </span>
              </span>
              <span id="text-tags">
                <span aria-hidden="true">{tagCount} / {MAX_TAGS}</span>
                <span className="visually-hidden">
                  {t("form.tagCountA11y", { count: tagCount, max: MAX_TAGS })}
                </span>
              </span>
            </div>
            <p className="textarea-limit-note" role="status">
              {textTruncated ? t("form.truncated", { max: MAX_TEXT_LENGTH }) : ""}
            </p>
          </div>

          {error && (
            <p id="form-error-msg" className="form-error-text" role="alert">
              {tm(error)}
            </p>
          )}

          {/* Inline subscription banner (replaces modal popup) */}
          {subscriptionRequired && (
            <SubscriptionBanner
              isFromChannel={isFromChannel}
              checkFailed={subscriptionCheckFailed}
              onOpenChannel={() => openTelegramLink(webApp, subscriptionChannelUrl)}
            />
          )}
        </div>

        <div className="form-footer">
          <button
            ref={submitButtonRef}
            className="pill-cta-btn"
            type="button"
            aria-disabled={isSubmitBusy}
            aria-busy={isSubmitBusy}
            aria-label={
              isCheckingSubscription
                ? t("form.submit.checking")
                : screen === "submitting"
                ? t("form.submit.sendingAria")
                : subscriptionRequired
                ? t("form.submit.subscribed")
                : t("form.submit.continue")
            }
            onMouseDown={handleSubmitButtonMouseDown}
            onClick={handleSubmitButtonPress}
          >
            {isCheckingSubscription ? (
              t("form.submit.checking")
            ) : screen === "submitting" ? (
              t("form.submit.sending")
            ) : subscriptionRequired ? (
              <>
                {t("form.submit.subscribed")} <Check className="app-icon app-icon--sm btn-arrow" />
              </>
            ) : (
              <>
                {t("form.submit.continue")} <ArrowRight className="app-icon app-icon--sm btn-arrow" />
              </>
            )}
          </button>

          <div className="privacy-shield-badge">
            <ShieldCheck className="app-icon app-icon--sm" />
            <span>{t("form.privacy")}</span>
          </div>
        </div>
      </form>
    </section>
  );
}
