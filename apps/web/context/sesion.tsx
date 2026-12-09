"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";
import {
  obtenerUsuarioActual,
  type Sesion,
} from "../lib/autenticacion";

type ValorSesion = {
  sesion: Sesion | null;
  cargandoSesion: boolean;
  guardarSesion: (sesion: Sesion) => void;
  limpiarSesion: () => void;
  limpiarSiNoAutorizado: (error: unknown) => boolean;
};

const CLAVE_SESION = "nexo.sesion";
const SesionContext = createContext<ValorSesion | null>(null);

function esSesionGuardada(valor: unknown): valor is Sesion {
  if (typeof valor !== "object" || valor === null) return false;
  const registro = valor as Record<string, unknown>;
  if (typeof registro.token !== "string" || !registro.token) return false;
  if (typeof registro.expiraEn !== "string") return false;
  if (typeof registro.usuario !== "object" || registro.usuario === null) return false;
  const usuario = registro.usuario as Record<string, unknown>;
  return (
    Number.isInteger(usuario.id) &&
    typeof usuario.usuario === "string" &&
    (usuario.rol === "operador" || usuario.rol === "coordinador")
  );
}

// Restaura la sesión dentro de la pestaña y confirma el usuario con /auth/me.
export function SesionProveedor({ children }: { children: ReactNode }) {
  const [sesion, setSesion] = useState<Sesion | null>(null);
  const [cargandoSesion, setCargandoSesion] = useState(true);

  const guardarSesion = useCallback((nuevaSesion: Sesion) => {
    setSesion(nuevaSesion);
    try {
      window.sessionStorage.setItem(CLAVE_SESION, JSON.stringify(nuevaSesion));
    } catch {
      // La app sigue usando la sesión en memoria si el navegador bloquea el almacenamiento.
    }
  }, []);

  const limpiarSesion = useCallback(() => {
    setSesion(null);
    try {
      window.sessionStorage.removeItem(CLAVE_SESION);
    } catch {
      // No impide limpiar el Context si el almacenamiento del navegador no está disponible.
    }
  }, []);

  const limpiarSiNoAutorizado = useCallback(
    (error: unknown) => {
      if (
        typeof error === "object" &&
        error !== null &&
        "status" in error &&
        error.status === 401
      ) {
        limpiarSesion();
        return true;
      }
      return false;
    },
    [limpiarSesion],
  );

  useEffect(() => {
    let cancelado = false;

    async function restaurarSesion() {
      let valorGuardado: string | null = null;
      try {
        valorGuardado = window.sessionStorage.getItem(CLAVE_SESION);
      } catch {
        // Sigue como visitante si el navegador bloquea sessionStorage.
      }

      if (!valorGuardado) {
        if (!cancelado) setCargandoSesion(false);
        return;
      }

      let sesionGuardada: Sesion;
      try {
        const datos: unknown = JSON.parse(valorGuardado);
        if (!esSesionGuardada(datos)) throw new Error("Sesión guardada inválida.");
        sesionGuardada = datos;
      } catch {
        try {
          window.sessionStorage.removeItem(CLAVE_SESION);
        } catch {
          // Ignora errores del almacenamiento; la sesión inválida no se carga en memoria.
        }
        if (!cancelado) setCargandoSesion(false);
        return;
      }

      try {
        const usuario = await obtenerUsuarioActual(sesionGuardada.token);
        if (!cancelado) guardarSesion({ ...sesionGuardada, usuario });
      } catch (error) {
        if (cancelado) return;
        if (limpiarSiNoAutorizado(error)) return;

        // Un fallo de red no descarta una sesión que el servidor todavía no pudo revisar.
        setSesion(sesionGuardada);
      } finally {
        if (!cancelado) setCargandoSesion(false);
      }
    }

    void restaurarSesion();
    return () => {
      cancelado = true;
    };
  }, [guardarSesion, limpiarSiNoAutorizado]);

  return (
    <SesionContext.Provider
      value={{ sesion, cargandoSesion, guardarSesion, limpiarSesion, limpiarSiNoAutorizado }}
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
