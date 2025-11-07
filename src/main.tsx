import { Container } from "@chakra-ui/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { StrictMode, Suspense } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter, Route, Routes } from "react-router";
import { registerSW } from 'virtual:pwa-register'

import Navbar from "./components/navbar.tsx";
import { Provider } from "./components/ui/provider.tsx";
import { ToastProvider } from "./contexts/ToastContext.tsx";
import ExhibitionsList from "./views/ExhibitionsList.tsx";
import LeadForm from "./views/LeadForm.tsx";
import LeadList from "./views/LeadList.tsx";
import ThanksView from "./views/ThanksView.tsx";

const queryClient = new QueryClient()

const updateSW = registerSW({
  immediate: true,            // active au plus vite
  onNeedRefresh() { updateSW(true); location.reload(); }, // auto-refresh si nouveau SW
})

console.log("ESIEA CRM App - Version "+import.meta.env.VITE_APP_VERSION+" with namespace "+import.meta.env.VITE_UUID_NAMESPACE);
document.getElementById("loader")?.classList.add("fade-out");

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <BrowserRouter>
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
  </StrictMode>
);


