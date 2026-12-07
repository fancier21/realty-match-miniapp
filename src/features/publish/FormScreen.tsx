import { ArrowRight, Check, Home, Search, ShieldCheck } from "lucide-react";
import { useRef, type ChangeEvent, type CSSProperties, type FormEvent } from "react";
import type { DirectionHint } from "../../api";
import { SCREEN_CONTENT_ID } from "../../screen";
import { getInitData, openTelegramLink, type TelegramWebApp } from "../../telegram";
import { SubscriptionBanner } from "./SubscriptionBanner";
import { useKeyboardInset } from "./useKeyboardInset";
import { MAX_TEXT_LENGTH, countTags, countUnicodeCharacters } from "./validation";

interface FormScreenProps {
  webApp: TelegramWebApp | null;
  direction: DirectionHint | null;
  text: string;
  error: string | null;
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
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);
  const submitButtonRef = useRef<HTMLButtonElement | null>(null);
  const bottomAnchorRef = useRef<HTMLDivElement | null>(null);

  // The form is the same while it is sent, so its keyboard state (and the focus on the
  // button) is kept; the "screen" is only what the keyboard handling tells the two apart by.
  const screen = isSubmitting ? "submitting" : "form";

  // Do not call webApp.expand() anywhere: Telegram should control the native
  // bottom sheet itself so the user can minimize it with a vertical swipe.
  const { isKeyboardOpen, keyboardHeight, handleTextareaFocus, handleTextareaBlur, dismissKeyboard } =
    useKeyboardInset({
      active: screen === "form",
      resetKey: screen,
      webApp,
      textareaRef,
      submitButtonRef,
      bottomAnchorRef,
    });
  const isInsideTelegram = getInitData(webApp).length > 0;

  const charCount = countUnicodeCharacters(text);
  const tagCount = countTags(text);
  const isSubmitBusy = screen === "submitting" || isCheckingSubscription;

  // Detect whether the Mini App was opened from the channel itself
  const isFromChannel = webApp?.initDataUnsafe?.chat_type === "channel";

  function handleSubmitButtonPress() {
    // aria-disabled (not `disabled`) keeps focus on the button, so the click itself must be guarded.
    if (isSubmitBusy) {
      return;
    }
    dismissKeyboard();
    onSubmit();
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
      className={`form-screen ${isKeyboardOpen ? "keyboard-open" : ""}`}
      style={{ "--keyboard-height": `${keyboardHeight}px` } as CSSProperties}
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
          {direction === "demand" ? "Ищу недвижимость" : "Предлагаю недвижимость"}
        </h1>
        <p className="form-subtitle">
          {direction === "demand"
            ? "Расскажите, что именно вы ищете и в каких параметрах."
            : "Расскажите, что именно вы предлагаете и в каких параметрах."}
        </p>
      </div>

      {!isInsideTelegram && (
        <div className="context-notice-badge" role="status">
          Для отправки откройте приложение внутри Telegram.
        </div>
      )}

      <form onSubmit={handleSubmit} noValidate aria-label="Форма создания заявки">
        <div className="smart-textarea-card">
          <label htmlFor="application-text" className="visually-hidden">
            {direction === "demand"
              ? "Опишите параметры поиска недвижимости"
              : "Опишите параметры предлагаемой недвижимости"}
          </label>

          <textarea
            ref={textareaRef}
            id="application-text"
            name="text"
            value={text}
            onChange={handleTextChange}
            onFocus={handleTextareaFocus}
            onBlur={handleTextareaBlur}
            placeholder={
              direction === "demand"
                ? "Например:\nСниму квартиру 1+1 в Батуми, 50–60 м², не выше 3-го этажа. Рассматриваю долгосрочную аренду до $500 в месяц или посуточную до $50 в сутки."
                : "Например:\nСдаю квартиру 1+1 в Батуми, 60 м², на 12 этаже, светлая, с балконом. Долгосрочно — $700 в месяц, посуточно — $50 в сутки."
            }
            rows={5}
            aria-required="true"
            aria-invalid={Boolean(error)}
            aria-describedby={error ? "form-error-msg text-counters" : "text-counters"}
            readOnly={screen === "submitting"}
          />

          {/* Not a live region: it would be re-announced on every keystroke. The text is read once,
              as the textarea's description. aria-label on a plain <span> is ignored, hence the hidden text. */}
          <div id="text-counters" className="textarea-counters-row">
            <span id="text-count">
              <span aria-hidden="true">
                {charCount} / {MAX_TEXT_LENGTH}
              </span>
              <span className="visually-hidden">
                Символов: {charCount} из {MAX_TEXT_LENGTH}.
              </span>
            </span>
            <span id="text-tags">
              <span aria-hidden="true">{tagCount} / 100</span>
              <span className="visually-hidden">
                Распознано ключевых параметров: {tagCount} из 100.
              </span>
            </span>
          </div>
          <p className="textarea-limit-note" role="status">
            {textTruncated ? `Текст сокращён до ${MAX_TEXT_LENGTH} символов.` : ""}
          </p>
        </div>

        {error && (
          <p id="form-error-msg" className="form-error-text" role="alert">
            {error}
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

        <button
          ref={submitButtonRef}
          className="pill-cta-btn"
          type="button"
          aria-disabled={isSubmitBusy}
          aria-busy={isSubmitBusy}
          aria-label={
            isCheckingSubscription
              ? "Проверяем подписку…"
              : screen === "submitting"
              ? "Отправляем заявку..."
              : subscriptionRequired
              ? "Я подписался, отправить"
              : "Продолжить"
          }
          onClick={handleSubmitButtonPress}
        >
          {isCheckingSubscription ? (
            "Проверяем подписку…"
          ) : screen === "submitting" ? (
            "Отправляем…"
          ) : subscriptionRequired ? (
            <>
              Я подписался, отправить <Check className="app-icon app-icon--sm btn-arrow" />
            </>
          ) : (
            <>
              Продолжить <ArrowRight className="app-icon app-icon--sm btn-arrow" />
            </>
          )}
        </button>

        {/* Spacer anchor to ensure breathing room between the button and keyboard */}
        <div
          ref={bottomAnchorRef}
          className="keyboard-scroll-anchor"
          aria-hidden="true"
        />

        <div className="privacy-shield-badge">
          <ShieldCheck className="app-icon app-icon--sm" />
          <span>Ваша заявка будет обработана в приватном режиме</span>
        </div>
      </form>
    </section>
  );
}
