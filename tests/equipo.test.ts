import { describe, expect, it } from "vitest";
import { equipoReducer } from "../packages/dominio/equipoReducer";
import { probarReducer } from "./equipo.contrato";

// Adapta las acciones del contrato al tipo concreto del reducer del dominio.
const reducerParaContrato = (
  estado: number[],
  accion: { tipo: string; id?: number },
): number[] => {
  if (accion.tipo === "vaciar") {
    return equipoReducer(estado, { tipo: "vaciar" });
  }

  if (
    (accion.tipo === "añadir" || accion.tipo === "retirar") &&
    typeof accion.id === "number"
  ) {
    return equipoReducer(estado, { tipo: accion.tipo, id: accion.id });
  }

  return estado;
};

describe("equipoReducer", () => {
  it("cumple el contrato completo del equipo", () => {
    expect(probarReducer(reducerParaContrato)).toBe(true);
  });

  it("añade un ID sin modificar el arreglo original", () => {
    const equipo = [1, 2];
    const copiaOriginal = [...equipo];

    const resultado = equipoReducer(equipo, { tipo: "añadir", id: 3 });

    expect(resultado).toEqual([1, 2, 3]);
    expect(equipo).toEqual(copiaOriginal);
  });

  it("rechaza IDs repetidos y un quinto integrante", () => {
    expect(equipoReducer([1, 2], { tipo: "añadir", id: 2 })).toEqual([1, 2]);
    expect(equipoReducer([1, 2, 3, 4], { tipo: "añadir", id: 5 })).toEqual([
      1, 2, 3, 4,
    ]);
  });

  it("retira un ID y puede vaciar el equipo", () => {
    const despuesDeRetirar = equipoReducer([1, 2, 3], {
      tipo: "retirar",
      id: 2,
    });

    expect(despuesDeRetirar).toEqual([1, 3]);
    expect(equipoReducer(despuesDeRetirar, { tipo: "vaciar" })).toEqual([]);
  });
});
