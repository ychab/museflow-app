import { StrictMode } from "react";
import { createRoot } from "react-dom/client";

import { App } from "./App.tsx";
import "./i18n/i18n.ts";
import { createQueryClient } from "./queryClient.ts";
import { createAppRouter } from "./router.ts";
import "./styles.css";

const root = document.createElement("div");
document.body.append(root);

createRoot(root).render(
  <StrictMode>
    <App router={createAppRouter()} queryClient={createQueryClient()} />
  </StrictMode>,
);
