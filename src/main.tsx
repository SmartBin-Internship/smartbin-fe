import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "leaflet/dist/leaflet.css";
import "./index.css";
import App from "./App.tsx";
import "./i18n";
import { Providers } from "./contexts/Providers";
import { migrateLegacyHashRoute } from "./utils/legacyHashRedirect.ts";

migrateLegacyHashRoute();

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <Providers>
      <App />
    </Providers>
  </StrictMode>,
);
