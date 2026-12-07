import { ArrowRight, Check, MapPin } from "lucide-react";
import type { DirectionHint } from "../../api";

const batumiSkylineSrc = `${import.meta.env.BASE_URL}batumi-skyline.png`;

interface SuccessScreenProps {
  direction: DirectionHint | null;
  onOpenAccount: () => void;
  onClose: () => void;
}

/** Screen 3: the application is accepted. */
export function SuccessScreen({ direction, onOpenAccount, onClose }: SuccessScreenProps) {
  return (
    <main id="main-content" className="app-shell" tabIndex={-1}>
      <section className="success-screen" aria-labelledby="success-heading-title">
        <div className="success-badge-circle" aria-hidden="true">
          <Check className="app-icon app-icon--xl" strokeWidth={2.8} />
        </div>

        <h1 id="success-heading-title" className="success-title" tabIndex={-1}>Заявка принята!</h1>

        <div className="success-description-block">
          <p>
            {direction === "offer"
              ? "Мы сохранили параметры объекта и подключаем поиск клиентов."
              : "Мы сохранили ваши критерии и уже ведём подбор."}
          </p>
          <p>
            Мы пришлём уведомление, как только появятся первые совпадения.
          </p>
        </div>

        <div className="batumi-skyline-wrapper">
          <img
            src={batumiSkylineSrc}
            alt="Панорама города Батуми"
            width={269}
            height={130}
            className="batumi-skyline-img"
          />
          <div className="location-city-capsule" aria-hidden="true">
            <MapPin className="app-icon app-icon--xs" />
            <span>Батуми</span>
            <ArrowRight className="app-icon app-icon--xs" />
          </div>
        </div>

        <div className="success-actions-group">
          <button className="pill-cta-btn" type="button" onClick={onOpenAccount}>
            Мои заявки <ArrowRight className="app-icon app-icon--sm btn-arrow" />
          </button>
          <button
            className="secondary-pill-btn"
            type="button"
            onClick={onClose}
            aria-label="Закрыть приложение"
          >
            Закрыть
          </button>
        </div>
      </section>
    </main>
  );
}
