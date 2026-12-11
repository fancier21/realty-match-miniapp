import { ArrowRight, Check, MapPin } from "lucide-react";
import type { DirectionHint } from "../../api";
import { useI18n } from "../../i18n/context";

const batumiSkylineSrc = `${import.meta.env.BASE_URL}batumi-skyline.png`;

interface SuccessScreenProps {
  direction: DirectionHint | null;
  onOpenAccount: () => void;
  onClose: () => void;
}

/** Screen 3: the application is accepted. */
export function SuccessScreen({ direction, onOpenAccount, onClose }: SuccessScreenProps) {
  const { t } = useI18n();
  return (
    <main id="main-content" className="app-shell" tabIndex={-1}>
      <section className="success-screen" aria-labelledby="success-heading-title">
        <div className="success-badge-circle" aria-hidden="true">
          <Check className="app-icon app-icon--xl" strokeWidth={2.8} />
        </div>

        <h1 id="success-heading-title" className="success-title" tabIndex={-1}>{t("success.title")}</h1>

        <div className="success-description-block">
          <p>
            {direction === "offer"
              ? t("success.description.offer")
              : t("success.description.demand")}
          </p>
          <p>{t("success.notify")}</p>
        </div>

        <div className="batumi-skyline-wrapper">
          <img
            src={batumiSkylineSrc}
            alt={t("success.skylineAlt")}
            width={269}
            height={130}
            className="batumi-skyline-img"
          />
          <div className="location-city-capsule" aria-hidden="true">
            <MapPin className="app-icon app-icon--xs" />
            <span>{t("common.city")}</span>
            <ArrowRight className="app-icon app-icon--xs" />
          </div>
        </div>

        <div className="success-actions-group">
          <button className="pill-cta-btn" type="button" onClick={onOpenAccount}>
            {t("common.myApplications")} <ArrowRight className="app-icon app-icon--sm btn-arrow" />
          </button>
          <button
            className="secondary-pill-btn"
            type="button"
            onClick={onClose}
            aria-label={t("common.closeApp")}
          >
            {t("common.close")}
          </button>
        </div>
      </section>
    </main>
  );
}
