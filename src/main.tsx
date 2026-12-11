import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import App from "./app";
import { ErrorBoundary } from "./ErrorBoundary";
import { loadInitialLanguage } from "./i18n/browser";
import { I18nProvider } from "./i18n/I18nProvider";
import { initializeTelegramWebApp } from "./telegram";
import "./index.css";

const webApp = initializeTelegramWebApp();
const rootElement = document.getElementById("root");

if (!rootElement) {
  throw new Error("Mini App root element is missing");
}

// The first screen is drawn in the right language at once, not in one and then another: the
// catalog of that language (a small file for any but English) is fetched before the first render.
void loadInitialLanguage(webApp).then((initial) => {
  createRoot(rootElement).render(
    <StrictMode>
      <I18nProvider webApp={webApp} initial={initial}>
        <ErrorBoundary webApp={webApp}>
          <App webApp={webApp} />
        </ErrorBoundary>
      </I18nProvider>
    </StrictMode>,
  );
});
