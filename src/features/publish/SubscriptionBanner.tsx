import { AlertCircle, Bell, ChevronDown, ExternalLink } from "lucide-react";
import { useI18n } from "../../i18n/context";
import { RichText } from "../../i18n/Text";

interface SubscriptionBannerProps {
  /** The Mini App was opened from the channel itself: the person only has to subscribe there. */
  isFromChannel: boolean;
  /** The last check did not find the subscription. */
  checkFailed: boolean;
  onOpenChannel: () => void;
}

/** Inline banner (instead of a popup): the application is sent once the person is subscribed. */
export function SubscriptionBanner({ isFromChannel, checkFailed, onOpenChannel }: SubscriptionBannerProps) {
  const { t } = useI18n();
  return (
    <div className="subscription-inline-banner" role="alert">
      <div className="subscription-banner-header">
        <Bell className="app-icon app-icon--sm subscription-banner-icon" />
        <span className="subscription-banner-title">
          <RichText text={t("subscription.title")} />
        </span>
      </div>

      {isFromChannel ? (
        <div className="subscription-banner-hint" role="note">
          <div className="subscription-hint-arrow-wrap" aria-hidden="true">
            <ChevronDown className="app-icon app-icon--sm subscription-hint-arrow" />
          </div>
          <span>
            <RichText text={t("subscription.hint")} />
          </span>
        </div>
      ) : (
        <button
          type="button"
          className="subscription-channel-link"
          onClick={onOpenChannel}
        >
          {t("subscription.openChannel")}
          <ExternalLink className="app-icon app-icon--xs" />
        </button>
      )}

      {checkFailed && (
        <div className="subscription-banner-warning">
          <AlertCircle className="app-icon app-icon--sm subscription-warning-icon" />
          <span>{t("subscription.notFound")}</span>
        </div>
      )}
    </div>
  );
}
