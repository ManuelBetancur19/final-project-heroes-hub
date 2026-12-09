import { existsSync, readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import {
  revisarEntrega,
  type EvidenciaEntrega,
} from "../packages/dominio/revisarEntrega";

function crearEvidencias(): EvidenciaEntrega[] {
  return Array.from({ length: 29 }, (_, indice) => ({
    paso: indice + 1,
    ruta: `src/paso-${indice + 1}.ts`,
    simbolo: `funcionPaso${indice + 1}`,
    prueba: `Prueba del paso ${indice + 1}`,
  }));
}

describe("revisarEntrega", () => {
  it("acepta 29 evidencias completas, sin duplicados", () => {
    expect(revisarEntrega(crearEvidencias())).toEqual({
      lista: true,
      faltantes: [],
    });
  });

  it("marca ausencias y campos vacíos, en orden ascendente", () => {
    const evidencias = crearEvidencias().filter(({ paso }) => paso !== 2);
    evidencias[0] = { ...evidencias[0], prueba: "   " };
    evidencias[1] = { ...evidencias[1], ruta: "\n" };

    expect(revisarEntrega(evidencias)).toEqual({
      lista: false,
      faltantes: [1, 2, 3],
    });
  });

  it("considera pendiente un paso duplicado", () => {
    const evidencias = crearEvidencias();
    evidencias.push({ ...evidencias[18] });

    expect(revisarEntrega(evidencias).faltantes).toEqual([19]);
  });

  it("ignora pasos fuera del rango 1–29", () => {
    const evidencias = [
      ...crearEvidencias(),
      { paso: 0, ruta: "x", simbolo: "x", prueba: "x" },
      { paso: 30, ruta: "x", simbolo: "x", prueba: "x" },
    ];

    expect(revisarEntrega(evidencias)).toEqual({
      lista: true,
      faltantes: [],
    });
  });
});

describe("índice de evidencias del proyecto", () => {
  it("incluye 29 filas únicas con rutas que existen", () => {
    const documento = readFileSync(
      resolve(process.cwd(), "docs/evidencias.md"),
      "utf8",
    );
    const inicio = documento.indexOf("## Índice comprobable de evidencias");
    expect(inicio).toBeGreaterThanOrEqual(0);

    const tabla = documento.slice(inicio);
    const evidencias = tabla
      .split(/\r?\n/)
      .filter((linea) => /^\|\s*\d+\s*\|/.test(linea))
      .map((linea) => {
        const [paso, ruta, simbolo, prueba] = linea
          .split("|")
          .slice(1, 5)
          .map((celda) => celda.replaceAll("`", "").trim());
        return {
          paso: Number(paso),
          ruta,
          simbolo,
          prueba,
        };
      });

    expect(evidencias).toHaveLength(29);
    expect(revisarEntrega(evidencias)).toEqual({ lista: true, faltantes: [] });

    for (const evidencia of evidencias) {
      expect(existsSync(resolve(process.cwd(), evidencia.ruta))).toBe(true);
    }
  });
});
