import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { registerSW } from 'virtual:pwa-register'

import { Provider } from "@/components/ui/provider";

import App from "./App.tsx";

const queryClient = new QueryClient()

registerSW() // auto-update & offline

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <QueryClientProvider client={queryClient}>
    <Provider>
      <App />
    </Provider>
    </QueryClientProvider>
  </StrictMode>
);
