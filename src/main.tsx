import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "./styles/tokens.css";
import "./styles/app.css";
import { NavProvider } from "./navigation/nav";
import { StoreProvider } from "./navigation/store";
import { Workspace } from "./layouts/Workspace";

createRoot(document.getElementById("root")!).render(
  <StrictMode><StoreProvider><NavProvider><Workspace /></NavProvider></StoreProvider></StrictMode>
);
