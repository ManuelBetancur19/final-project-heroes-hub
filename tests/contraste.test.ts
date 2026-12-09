import { describe, expect, it } from "vitest";
import { contraste, cumpleAA, luminancia } from "../packages/estilos/contraste";

describe("contraste WCAG de la paleta NEXO", () => {
  it("calcula luminancia y da 21:1 para negro y blanco en cualquier orden", () => {
    expect(luminancia("#000000")).toBe(0);
    expect(luminancia("#ffffff")).toBe(1);
    expect(contraste("#000000", "#ffffff")).toBe(21);
    expect(contraste("#ffffff", "#000000")).toBe(21);
  });

  it("calcula los pares de texto y superficie con contraste AA", () => {
    const superficie = "#142426";
    const paresTexto = ["#eef1e8", "#c0d0c6", "#a4b5b3"];

    for (const texto of paresTexto) {
      expect(cumpleAA(texto, superficie)).toBe(true);
    }
  });

  it("comprueba los acentos lima y oro sobre fondo y con texto encima", () => {
    const fondo = "#0c181a";
    const textoSobreAcento = "#142320";
    const acentos = ["#c9ee85", "#dfc48a"];

    for (const acento of acentos) {
      expect(cumpleAA(acento, fondo)).toBe(true);
      expect(cumpleAA(textoSobreAcento, acento)).toBe(true);
    }

    expect(contraste("#c9ee85", fondo)).toBe(13.82);
  });

  it("distingue el contraste de texto normal y grande", () => {
    expect(cumpleAA("#777777", "#ffffff")).toBe(false);
    expect(cumpleAA("#777777", "#ffffff", true)).toBe(true);
  });

  it("rechaza colores que no tengan exactamente el formato #rrggbb", () => {
    for (const invalido of ["#fff", "fff", "#gggggg", "#ffffff00", "#12345"]) {
      expect(() => luminancia(invalido)).toThrow(Error);
    }
  });

  it("identifica que el borde normal ofrece 1.71:1 sobre el fondo", () => {
    expect(contraste("#304243", "#0c181a")).toBe(1.71);
  });
});
