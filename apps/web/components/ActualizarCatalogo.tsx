"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { actualizarCatalogo } from "../app/catalogo/actions";

// Permite invalidar y volver a cargar la página pública actual del catálogo.
export function ActualizarCatalogo({ pagina }: { pagina: number }) {
  const router = useRouter();
  const [actualizando, setActualizando] = useState(false);
  const [mensaje, setMensaje] = useState("");
  const [error, setError] = useState("");

  async function actualizar() {
    setActualizando(true);
    setMensaje("");
    setError("");
    const inicio = performance.now();

    try {
      const resultado = await actualizarCatalogo(pagina);
      const duracionMs = performance.now() - inicio;
      console.info(
        `[catálogo] actualización completa, página ${pagina}: ${duracionMs.toFixed(2)} ms`,
      );
      setMensaje(
        `Catálogo actualizado: ${resultado.cantidad} héroes. La solicitud tardó ${duracionMs.toFixed(2)} ms.`,
      );
      router.refresh();
    } catch (errorRecibido) {
      setError(
        errorRecibido instanceof Error
          ? errorRecibido.message
          : "No se pudo actualizar el catálogo.",
      );
    } finally {
      setActualizando(false);
    }
  }

  return (
    <div className="actualizar-catalogo">
      <button type="button" onClick={actualizar} disabled={actualizando}>
        {actualizando ? "Actualizando…" : "Actualizar"}
      </button>
      {mensaje && <p role="status">{mensaje}</p>}
      {error && <p role="alert">{error}</p>}
    </div>
  );
}
