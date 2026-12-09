import { describe, expect, it } from "vitest";
import { normalizarDestinoAcceso } from "../apps/web/lib/rutasAcceso";

describe("normalizarDestinoAcceso", () => {
  it("conserva rutas internas del flujo de sesión", () => {
    expect(normalizarDestinoAcceso("/formacion/73")).toBe("/formacion/73");
    expect(normalizarDestinoAcceso("/equipos")).toBe("/equipos");
    expect(normalizarDestinoAcceso("/coordinacion")).toBe("/coordinacion");
  });

  it("rechaza destinos externos o rutas no previstas", () => {
    expect(normalizarDestinoAcceso("https://sitio.example")).toBe("/equipos");
    expect(normalizarDestinoAcceso("//sitio.example")).toBe("/equipos");
    expect(normalizarDestinoAcceso("/formacion/-1")).toBe("/equipos");
    expect(normalizarDestinoAcceso(["/formacion/2"])).toBe("/equipos");
    expect(normalizarDestinoAcceso(null)).toBe("/equipos");
  });
});
