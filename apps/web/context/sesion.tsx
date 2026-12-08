"use client";

import {
  createContext,
  useCallback,
  useContext,
  useState,
  type ReactNode,
} from "react";
import type { Sesion } from "../lib/autenticacion";

type ValorSesion = {
  sesion: Sesion | null;
  guardarSesion: (sesion: Sesion) => void;
  limpiarSesion: () => void;
  limpiarSiNoAutorizado: (error: unknown) => boolean;
};

const SesionContext = createContext<ValorSesion | null>(null);

// La API docente pide guardar el token solo en memoria: nada de localStorage
// ni cookies. Al recargar, la persona vuelve a iniciar sesión (paso 19).
export function SesionProveedor({ children }: { children: ReactNode }) {
  const [sesion, setSesion] = useState<Sesion | null>(null);
  const limpiarSesion = useCallback(() => setSesion(null), []);
  const limpiarSiNoAutorizado = useCallback((error: unknown) => {
    if (
      typeof error === "object" &&
      error !== null &&
      "status" in error &&
      error.status === 401
    ) {
      setSesion(null);
      return true;
    }
    return false;
  }, []);

  return (
    <SesionContext.Provider
      value={{
        sesion,
        guardarSesion: setSesion,
        limpiarSesion,
        limpiarSiNoAutorizado,
      }}
    >
      {children}
    </SesionContext.Provider>
  );
}

export function useSesion() {
  const valor = useContext(SesionContext);
  if (!valor) throw new Error("useSesion se usa dentro de <SesionProveedor>.");
  return valor;
}
