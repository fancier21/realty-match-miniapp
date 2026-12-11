import { AppHeader } from "../../components/AppHeader";
import { SkipLink } from "../../components/SkipLink";
import { useI18n } from "../../i18n/context";
import type { TelegramWebApp } from "../../telegram";
import { DirectionScreen } from "./DirectionScreen";
import { FormScreen } from "./FormScreen";
import type { PublishFlow } from "./usePublishFlow";

interface PublishScreenProps {
  /** Where the flow is: the choice of the role, the form, or the form while its request is sent. */
  screen: "direction" | "form" | "submitting";
  flow: PublishFlow;
  webApp: TelegramWebApp | null;
  /** Draw an arrow back in the header: Telegram has no back button of its own here (a browser). */
  showBackButton: boolean;
  onOpenAccount: () => void;
  onBack: () => void;
}

/**
 * Screens 1 and 2 share the page: the header stays while the role is chosen and the form opens.
 */
export function PublishScreen({
  screen,
  flow,
  webApp,
  showBackButton,
  onOpenAccount,
  onBack,
}: PublishScreenProps) {
  const { t } = useI18n();
  return (
    <main id="main-content" className="app-shell" tabIndex={-1}>
      <SkipLink />

      {/* Top Header */}
      <AppHeader
        backButton={
          screen === "form" && showBackButton
            ? { label: t("nav.backToRole"), onClick: onBack }
            : undefined
        }
        accountButton={{ onClick: onOpenAccount }}
      />

      {screen === "direction" ? (
        <DirectionScreen onChoose={flow.chooseDirection} />
      ) : (
        <FormScreen
          webApp={webApp}
          direction={flow.direction}
          text={flow.text}
          error={flow.error}
          textTruncated={flow.textTruncated}
          isSubmitting={screen === "submitting"}
          isCheckingSubscription={flow.isCheckingSubscription}
          subscriptionRequired={flow.subscriptionRequired}
          subscriptionCheckFailed={flow.subscriptionCheckFailed}
          subscriptionChannelUrl={flow.subscriptionChannelUrl}
          onTextChange={flow.changeText}
          onSubmit={flow.submit}
        />
      )}
    </main>
  );
}
