import { ChevronLeft, User } from "lucide-react";

interface AppHeaderProps {
  /**
   * An arrow back. Left out where Telegram shows its own back button in the header of the
   * Mini App (a second one would only double it) and on the screens that have nothing to go back to.
   */
  backButton?: { label: string; onClick: () => void };
  /** The round "Мои заявки" button on the right. */
  accountButton: {
    onClick: () => void;
    /** Drawn as pressed: this screen is the one the button stands for. */
    active?: boolean;
    /** Tells assistive technology the same: this is the current page. */
    current?: boolean;
  };
}

/** The header every screen has: the logo, the region, the way to "Мои заявки". */
export function AppHeader({ backButton, accountButton }: AppHeaderProps) {
  return (
    <header className="app-header">
      <div className="brand-header-left">
        {backButton && (
          <button
            className="header-back-btn"
            type="button"
            onClick={backButton.onClick}
            aria-label={backButton.label}
          >
            <ChevronLeft className="app-icon app-icon--md" />
          </button>
        )}
        <div className="brand-logo-text">
          <span>REALTY</span>
          <span>MATCH</span>
        </div>
      </div>

      <div className="brand-header-right">
        <span className="location-selector-pill">
          <span className="visually-hidden">Регион: </span>
          <span>Батуми</span>
          {/*<ChevronDown className="app-icon app-icon--xs chevron-icon" />*/}
        </span>

        <button
          className={accountButton.active ? "header-account-btn active" : "header-account-btn"}
          aria-current={accountButton.current ? "page" : undefined}
          type="button"
          onClick={accountButton.onClick}
          aria-label="Мои заявки и аккаунт"
          title="Мои заявки"
        >
          <User className="app-icon app-icon--md" />
        </button>
      </div>
    </header>
  );
}
