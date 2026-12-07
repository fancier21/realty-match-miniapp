import { AlertCircle, Bell, ChevronDown, ExternalLink } from "lucide-react";

interface SubscriptionBannerProps {
  /** The Mini App was opened from the channel itself: the person only has to subscribe there. */
  isFromChannel: boolean;
  /** The last check did not find the subscription. */
  checkFailed: boolean;
  onOpenChannel: () => void;
}

/** Inline banner (instead of a popup): the application is sent once the person is subscribed. */
export function SubscriptionBanner({ isFromChannel, checkFailed, onOpenChannel }: SubscriptionBannerProps) {
  return (
    <div className="subscription-inline-banner" role="alert">
      <div className="subscription-banner-header">
        <Bell className="app-icon app-icon--sm subscription-banner-icon" />
        <span className="subscription-banner-title">
          Для отправки подпишитесь на канал <strong>@RealtyMatch</strong>
        </span>
      </div>

      {isFromChannel ? (
        <div className="subscription-banner-hint" role="note">
          <div className="subscription-hint-arrow-wrap" aria-hidden="true">
            <ChevronDown className="app-icon app-icon--sm subscription-hint-arrow" />
          </div>
          <span>
            Свернуть и нажать <strong>«Подписаться»</strong> внизу канала.
            После подписки вернитесь сюда — заявка отправится автоматически.
          </span>
        </div>
      ) : (
        <button
          type="button"
          className="subscription-channel-link"
          onClick={onOpenChannel}
        >
          Открыть канал @RealtyMatch
          <ExternalLink className="app-icon app-icon--xs" />
        </button>
      )}

      {checkFailed && (
        <div className="subscription-banner-warning">
          <AlertCircle className="app-icon app-icon--sm subscription-warning-icon" />
          <span>
            Подписка пока не найдена. Убедитесь, что вы нажали «Подписаться» в канале, и попробуйте снова.
          </span>
        </div>
      )}
    </div>
  );
}
