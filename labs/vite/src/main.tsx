import React from "react";
import ReactDOM from "react-dom/client";
import { App } from "./App";
import { CatalogoProvider } from "./contexts/CatalogoContext";
import "../../../packages/estilos/primitivos.css";
import "../../../packages/estilos/escalas.css";
import "../../../packages/estilos/semanticos.css";
import "../../../packages/estilos/base.css";

// Guarda la dirección base común de la API.
const API_BASE_URL =
  import.meta.env.VITE_API_URL ||
  "https://frontend-ucaldas-yanethm.fly.dev/api/nexo/v1";

ReactDOM.createRoot(document.getElementById("root")!).render(
  <React.StrictMode>
    <CatalogoProvider url={`${API_BASE_URL}/catalogo`}>
      <App />
    </CatalogoProvider>
  </React.StrictMode>,
);
