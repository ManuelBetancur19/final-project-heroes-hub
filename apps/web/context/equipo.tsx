"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useReducer,
  type ReactNode,
} from "react";
import { equipoReducer } from "../../../packages/dominio/equipoReducer";
import { useSesion } from "./sesion";

type AccionEquipo =
  | { tipo: "añadir"; id: number }
  | { tipo: "retirar"; id: number }
  | { tipo: "vaciar" };

type ValorEquipo = {
  ids: number[];
  despachar: (accion: AccionEquipo) => void;
};

const EquipoContext = createContext<ValorEquipo | null>(null);

// Comparte los IDs seleccionados entre las tarjetas y el panel de equipo.
export function EquipoProveedor({ children }: { children: ReactNode }) {
  const { sesion } = useSesion();
  const [ids, despachar] = useReducer(equipoReducer, []);
  const despacharProtegido = useCallback(
    (accion: AccionEquipo) => {
      // No deja alterar la selección desde un control o llamada fuera del flujo de acceso.
      if (accion.tipo !== "vaciar" && !sesion) return;
      despachar(accion);
    },
    [sesion],
  );

  useEffect(() => {
    // Cada sesión empieza con selección limpia; evita arrastrar IDs tras salir/cambiar de cuenta.
    if (!sesion) despachar({ tipo: "vaciar" });
  }, [sesion]);

  return (
    <EquipoContext.Provider value={{ ids, despachar: despacharProtegido }}>
      {children}
    </EquipoContext.Provider>
  );
}

export function useEquipo() {
  const valor = useContext(EquipoContext);
  if (!valor) throw new Error("useEquipo se usa dentro de <EquipoProveedor>.");
  return valor;
}
