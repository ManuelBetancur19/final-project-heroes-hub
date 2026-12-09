import { describe, expect, it } from "vitest";
import { normalizarIds } from "../packages/dominio/normalizarIds";

describe("normalizarIds", () => {
  it("conserva solo enteros positivos numéricos únicos en orden", () => {
    expect(normalizarIds([2, "2", 0, -3, 1.5, true, 2, 9])).toEqual([2, 9]);
  });

  it("devuelve un arreglo vacío si la entrada no es un arreglo", () => {
    expect(normalizarIds(null)).toEqual([]);
    expect(normalizarIds({ ids: [2, 9] })).toEqual([]);
  });

  it("descarta NaN e infinitos", () => {
    expect(normalizarIds([Number.NaN, Number.POSITIVE_INFINITY, 4])).toEqual([
      4,
    ]);
  });

  it("no modifica la entrada", () => {
    const entrada: unknown[] = [5, 5, "8", 3];
    const copiaOriginal = [...entrada];

    expect(normalizarIds(entrada)).toEqual([5, 3]);
    expect(entrada).toEqual(copiaOriginal);
  });
});
