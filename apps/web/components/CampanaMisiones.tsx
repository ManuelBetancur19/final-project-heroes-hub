"use client";

import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { useSesion } from "../context/sesion";
import type {
  LugarCatalogo,
  MisionCatalogo,
} from "../lib/catalogoServidor";
import {
  listarTodasMisiones,
  type MisionAPI,
} from "../lib/operaciones";
import { TarjetaMision } from "./TarjetaMision";

type DatosCampana = { misiones: MisionCatalogo[]; error: string };
type CargaMisionesCuenta = {
  token: string;
  misiones: MisionCatalogo[];
  error: string;
};
type PropsProveedor = {
  misionesPublicas: MisionCatalogo[];
  children: ReactNode;
};
type PropsLista = {
  lugares: LugarCatalogo[];
  grillaClassName: string;
  vacioClassName: string;
};

const CampanaContext = createContext<DatosCampana | null>(null);

function esMisionAPI(valor: unknown): valor is MisionAPI {
  if (typeof valor !== "object" || valor === null || Array.isArray(valor)) {
    return false;
  }

  const mision = valor as Record<string, unknown>;
  return (
    typeof mision.id === "number" &&
    Number.isInteger(mision.id) &&
    mision.id > 0 &&
    typeof mision.nombre === "string" &&
    typeof mision.lugarId === "number" &&
    Number.isInteger(mision.lugarId) &&
    typeof mision.presupuesto === "number" &&
    Number.isFinite(mision.presupuesto) &&
    typeof mision.objetivo === "number" &&
    Number.isFinite(mision.objetivo) &&
    Array.isArray(mision.rolesRequeridos) &&
    mision.rolesRequeridos.every((rol) => typeof rol === "string")
  );
}

function useDatosCampana(): DatosCampana {
  const datos = useContext(CampanaContext);
  if (!datos) {
    throw new Error("Los datos de campaña requieren CampanaProveedor.");
  }
  return datos;
}

// Une el catálogo público del servidor con las misiones de la sesión, cargadas una sola vez.
export function CampanaProveedor({
  misionesPublicas,
  children,
}: PropsProveedor) {
  const { sesion, cargandoSesion, limpiarSiNoAutorizado } = useSesion();
  const token = sesion?.token;
  const [cargaCuenta, setCargaCuenta] =
    useState<CargaMisionesCuenta | null>(null);

  useEffect(() => {
    let cancelado = false;
    if (cargandoSesion || !token) return;
    const tokenSesion = token;

    async function cargarMisionesCuenta() {
      try {
        const recibidas: unknown[] = await listarTodasMisiones(tokenSesion);
        if (cancelado) return;

        const validas = recibidas.filter(esMisionAPI);
        const misiones = validas.map((mision) => ({
          id: mision.id,
          nombre: mision.nombre,
          lugarId: mision.lugarId,
          presupuesto: mision.presupuesto,
          objetivo: mision.objetivo,
          rolesRequeridos: mision.rolesRequeridos,
        }));
        setCargaCuenta({
          token: tokenSesion,
          misiones,
          error:
            validas.length === recibidas.length
              ? ""
              : "Algunas misiones de la cuenta tienen un formato inválido.",
        });
      } catch (errorRecibido) {
        if (cancelado) return;
        limpiarSiNoAutorizado(errorRecibido);
        setCargaCuenta({
          token: tokenSesion,
          misiones: [],
          error:
            errorRecibido instanceof Error
              ? `No se pudieron actualizar las misiones de tu cuenta: ${errorRecibido.message}`
              : "No se pudieron actualizar las misiones de tu cuenta.",
        });
      }
    }

    void cargarMisionesCuenta();
    return () => {
      cancelado = true;
    };
  }, [cargandoSesion, limpiarSiNoAutorizado, token]);

  const datos = useMemo(() => {
    const cuentaActual =
      token && cargaCuenta?.token === token ? cargaCuenta : null;
    const porId = new Map<number, MisionCatalogo>(
      misionesPublicas.map((mision) => [mision.id, mision]),
    );

    if (cuentaActual && !cargandoSesion) {
      for (const mision of cuentaActual.misiones) {
        const existente = porId.get(mision.id);
        porId.set(mision.id, existente ? { ...mision, ...existente } : mision);
      }
    }

    return {
      misiones: [...porId.values()].sort((a, b) => a.id - b.id),
      error: cuentaActual?.error ?? "",
    };
  }, [cargaCuenta, cargandoSesion, misionesPublicas, token]);

  return (
    <CampanaContext.Provider value={datos}>{children}</CampanaContext.Provider>
  );
}

export function ResumenCampana({ agentes }: { agentes: number }) {
  const { misiones } = useDatosCampana();
  return (
    <>
      {agentes} {agentes === 1 ? "agente" : "agentes"} · {misiones.length}{" "}
      {misiones.length === 1 ? "misión" : "misiones"}
    </>
  );
}

export function CampanaMisiones({
  lugares,
  grillaClassName,
  vacioClassName,
}: PropsLista) {
  const { misiones, error } = useDatosCampana();

  return (
    <>
      {error && (
        <p className={vacioClassName} role="status">
          {error} Se muestran las misiones públicas disponibles.
        </p>
      )}
      {misiones.length === 0 ? (
        <p className={vacioClassName} role="status">
          La API no tiene misiones disponibles por ahora.
        </p>
      ) : (
        <ul className={grillaClassName}>
          {misiones.map((mision) => (
            <TarjetaMision
              key={mision.id}
              mision={mision}
              lugar={lugares.find((lugar) => lugar.id === mision.lugarId)}
            />
          ))}
        </ul>
      )}
    </>
  );
}
