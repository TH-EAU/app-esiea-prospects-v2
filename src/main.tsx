import { Button, Container } from "@chakra-ui/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { StrictMode, Suspense } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter, Route, Routes } from "react-router";
import { registerSW } from 'virtual:pwa-register'

import { Provider } from "./components/ui/provider.tsx";
import { ToastProvider } from "./contexts/ToastContext.tsx";
import ExhibitionsList from "./views/ExhibitionsList.tsx";
import LeadForm from "./views/LeadForm.tsx";
import LeadList from "./views/LeadList.tsx";
import Navbar from "./components/navbar.tsx";



const queryClient = new QueryClient()

registerSW() // auto-update & offline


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
                </Routes>
              </Suspense>
            </Container>
          </ToastProvider>
        </Provider>
      </QueryClientProvider>
    </BrowserRouter>
  </StrictMode>
);
