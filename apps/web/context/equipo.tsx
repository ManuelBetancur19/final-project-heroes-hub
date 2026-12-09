"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useReducer,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { equipoReducer } from "../../../packages/dominio/equipoReducer";
import type { Accion } from "../../../packages/dominio/equipoReducer";
import { useSesion } from "./sesion";

type ValorEquipo = {
  ids: number[];
  despachar: (accion: Accion) => void;
  ocupado: boolean;
  idEnCambio: number | null;
};

const EquipoContext = createContext<ValorEquipo | null>(null);

// Comparte los IDs seleccionados entre las tarjetas y el panel de equipo.
export function EquipoProveedor({ children }: { children: ReactNode }) {
  const { sesion } = useSesion();
  const [ids, despachar] = useReducer(equipoReducer, []);
  const [cambio, setCambio] = useState<{ ocupado: boolean; id: number | null }>({ ocupado: false, id: null });
  const bloqueoRef = useRef(false);
  const temporizadorRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const despacharProtegido = useCallback(
    (accion: Accion) => {
      // No deja alterar la selección desde un control o llamada fuera del flujo de acceso.
      if (accion.tipo !== "vaciar" && !sesion) return;
      if (bloqueoRef.current && accion.tipo !== "vaciar") return;
      if (accion.tipo === "añadir" || accion.tipo === "retirar" || accion.tipo === "cargar") {
        bloqueoRef.current = true;
        const id = accion.tipo === "añadir" || accion.tipo === "retirar" ? accion.id : null;
        setCambio({ ocupado: true, id });
        if (temporizadorRef.current) clearTimeout(temporizadorRef.current);
        temporizadorRef.current = setTimeout(() => {
          bloqueoRef.current = false;
          setCambio({ ocupado: false, id: null });
          temporizadorRef.current = null;
        }, 420);
      }
      despachar(accion);
    },
    [sesion],
  );

  useEffect(() => {
    // Cada sesión empieza con selección limpia; evita arrastrar IDs tras salir/cambiar de cuenta.
    if (!sesion) despachar({ tipo: "vaciar" });
  }, [sesion]);

  useEffect(() => () => {
    if (temporizadorRef.current) clearTimeout(temporizadorRef.current);
  }, []);

  return (
    <EquipoContext.Provider value={{ ids, despachar: despacharProtegido, ocupado: cambio.ocupado, idEnCambio: cambio.id }}>
      {children}
    </EquipoContext.Provider>
  );
}

export function useEquipo() {
  const valor = useContext(EquipoContext);
  if (!valor) throw new Error("useEquipo se usa dentro de <EquipoProveedor>.");
  return valor;
}
