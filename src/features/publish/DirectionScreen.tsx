import { Heart, Home, Search } from "lucide-react";
import type { DirectionHint } from "../../api";
import { useI18n } from "../../i18n/context";
import { BreakLines } from "../../i18n/Text";
import { splitLines } from "../../i18n/translate";
import { SCREEN_CONTENT_ID } from "../../screen";

const batumiCardSrc = `${import.meta.env.BASE_URL}batumi-eu-square.jpeg`;
const batumiCardAvifSrc = `${import.meta.env.BASE_URL}batumi-eu-square.avif`;

/**
 * The photo on the cards: the AVIF (under a third of the JPEG's weight) where the browser can show
 * it, the JPEG anywhere else. The three cards show one file, so it is fetched once.
 */
function CardPhoto({ alt }: { alt: string }) {
  return (
    <picture>
      <source srcSet={batumiCardAvifSrc} type="image/avif" />
      <img src={batumiCardSrc} alt={alt} loading="eager" fetchPriority="high" />
    </picture>
  );
}

interface DirectionScreenProps {
  onChoose: (direction: DirectionHint) => void;
}

/** Screen 1: welcome, and the choice of the role: looking for a property or offering one. */
export function DirectionScreen({ onChoose }: DirectionScreenProps) {
  const { t } = useI18n();
  return (
    <section id={SCREEN_CONTENT_ID} tabIndex={-1} className="welcome-screen" aria-labelledby="welcome-hero-title">
      {/* Card Deck: Fan of multiple cards (top card slightly askew) */}
      <div className="card-deck-container">
        <div className="card-deck-fan">
          {/* Card 1: Bottom layer (rotated left) */}
          <div className="card-layer card-layer-1" aria-hidden="true">
            <CardPhoto alt="" />
            <div className="card-layer-overlay" />
          </div>

          {/* Card 2: Middle layer (rotated slightly left) */}
          <div className="card-layer card-layer-2" aria-hidden="true">
            <CardPhoto alt="" />
            <div className="card-layer-overlay" />
          </div>

          {/* Card 3: Top layer (already slightly askew with interactive heart) */}
          <div className="card-layer card-layer-top">
            <CardPhoto alt={t("direction.photoAlt")} />
            <span
              className="card-floating-heart"
              aria-hidden="true"
            >
              <Heart className="app-icon app-icon--md" fill="currentColor" />
            </span>
          </div>
        </div>
      </div>

      {/* Typography */}
      <h1 id="welcome-hero-title" className="hero-title" tabIndex={-1}>
        <BreakLines text={t("direction.title")} />
      </h1>

      <p className="hero-subtitle">
        <BreakLines text={t("direction.subtitle")} />
      </p>

      {/* Actions: Roles */}
      <div className="role-actions-row">
        <button
          className="role-action-item"
          type="button"
          onClick={() => onChoose("demand")}
          aria-label={t("direction.demand.aria")}
        >
          <div className="role-circle-btn" aria-hidden="true">
            <Search className="app-icon app-icon--lg" strokeWidth={2} />
          </div>
          <span className="role-action-label">
            {splitLines(t("direction.demand.label")).map((line) => (
              <span key={line}>{line}</span>
            ))}
          </span>
        </button>

        <button
          className="role-action-item"
          type="button"
          onClick={() => onChoose("offer")}
          aria-label={t("direction.offer.aria")}
        >
          <div className="role-circle-btn" aria-hidden="true">
            <Home className="app-icon app-icon--lg" strokeWidth={1.9} />
          </div>
          <span className="role-action-label">
            {splitLines(t("direction.offer.label")).map((line) => (
              <span key={line}>{line}</span>
            ))}
          </span>
        </button>
      </div>
    </section>
  );
}
