import { Container } from "@chakra-ui/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { StrictMode, Suspense } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter, Route, Routes } from "react-router";
import { registerSW } from "virtual:pwa-register";

import Navbar from "./components/navbar.tsx";
import { Provider } from "./components/ui/provider.tsx";
import { ToastProvider } from "./contexts/ToastContext.tsx";
import { getDBPromise } from "./store/db.ts";
import { checkAppVersion } from "./utils/sw-version-check.ts";
import ExhibitionsList from "./views/ExhibitionsList.tsx";
import {LeadForm} from "./views/LeadForm.tsx";
import LeadList from "./views/LeadList.tsx";
import ThanksView from "./views/ThanksView.tsx";

//about app version
let about = `ESIEA CRM App - Version ${import.meta.env.VITE_APP_VERSION}`;
if (import.meta.env.VITE_APP_VERSION.includes("dev")) {
  about += ` with namespace ${import.meta.env.VITE_UUID_NAMESPACE}`;
}
console.log(about);

// Purge old caches if redirected from root
if (location.search.startsWith("?r=")) {
  const keys = await caches.keys();
  for (const key of keys) {
    if (key.includes("workbox-precache") || key.includes("workbox-cache")) {
      console.log("[SW] Purging old cache:", key);
      await caches.delete(key);
    }
  }
  history.replaceState(null, "", "/app/");
}

//set up service worker with auto update
if (location.pathname.startsWith("/app")) {
  console.log("[SW] Auto-update configured.");

  const updateSW = registerSW({
    immediate: true,
    onNeedRefresh() {
      checkAppVersion(import.meta.env.VITE_APP_VERSION).then((hasNewVersion) => {
        if (hasNewVersion) {
          updateSW(true);
          location.reload();
        } else {
          console.log("[SW] No new version — skip reload.");
        }
      });
    },
  });

  //FIXME : should be button available for user to click
  setInterval(() => {
    if (navigator.onLine) {
      checkAppVersion(import.meta.env.VITE_APP_VERSION).then((hasNewVersion) => {
        if (hasNewVersion) {
          console.log("[SW] New version detected, updating...");
          updateSW(true);
          location.reload();
        } else {
          console.log("[SW] No new version on interval check.");
        }
      });
    }
  }, 60 * 5 * 1000); // toutes les 5 minutes
}

document.getElementById("loader")?.classList.add("fade-out");

// Expose DB for testing (E2E tests need access to IndexedDB)
// Call getDBPromise and store the result immediately
const initDb = async () => {
  (window as any).__DB_PROMISE = await getDBPromise();
  //console.log("[TEST] DB exposed at window.__DB_PROMISE");
};
initDb().catch(err => console.error("[TEST] Failed to init DB:", err));

// Expose phone normalization helper for tests
// We import it dynamically inside the function to avoid module loading issues
(window as any).__normalizePhone = (phone: string) => {
  if (!phone) return phone;
  try {
    // Access the normalization function from window context
    // This uses a runtime import approach that's been pre-loaded
    const libs = (window as any).__LIBS || {};
    if (libs.parsePhoneNumberFromString) {
      const parsed = libs.parsePhoneNumberFromString(phone, "FR");
      return parsed ? parsed.formatInternational() : phone;
    }
    return phone;
  } catch (e) {
    console.error("[TEST] Failed to normalize phone:", e);
    return phone;
  }
};

// Pre-load the library to ensure it's available synchronously
(async () => {
  try {
    const { parsePhoneNumberFromString } = await import("libphonenumber-js");
    (window as any).__LIBS = { parsePhoneNumberFromString };
  } catch (e) {
    console.error("[TEST] Failed to pre-load libphonenumber-js:", e);
  }
})();
const queryClient = new QueryClient();
createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <BrowserRouter basename="/app">
      <QueryClientProvider client={queryClient}>
        <Provider>
          <ToastProvider>
            <Container pt={5}>
              <Navbar />
              <Suspense fallback={<h1>ESIEA</h1>}>
                <Routes>
                  <Route path="/" element={<ExhibitionsList />} />
                  <Route path="/prospects/:exhibitionId" element={<LeadList />} />
                  <Route path="/prospects/new/:exhibitionId" element={<LeadForm />} />
                  <Route path="/thanks/:exhibitionId" element={<ThanksView />} />
                </Routes>
              </Suspense>
            </Container>
          </ToastProvider>
        </Provider>
      </QueryClientProvider>
    </BrowserRouter>
  </StrictMode>,
);
