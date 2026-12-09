/**
 * Convierte un hexadecimal #rrggbb a sus canales RGB linealizados.
 * La forma estricta evita que valores incompletos o con alfa se interpreten
 * como un color válido para el cálculo WCAG.
 */
function canalesLinealizados(hex: string): [number, number, number] {
  if (!/^#[0-9a-fA-F]{6}$/.test(hex)) {
    throw new Error("El color debe tener el formato #rrggbb");
  }

  const canales = [
    Number.parseInt(hex.slice(1, 3), 16),
    Number.parseInt(hex.slice(3, 5), 16),
    Number.parseInt(hex.slice(5, 7), 16),
  ];

  const [rojo, verde, azul] = canales.map((valor) => {
    const canal = valor / 255;

    // WCAG convierte cada componente sRGB a luz lineal antes de ponderarlo.
    return canal <= 0.04045 ? canal / 12.92 : ((canal + 0.055) / 1.055) ** 2.4;
  });

  return [rojo, verde, azul];
}

/** Calcula la luminancia relativa WCAG 2.2 de un color hexadecimal. */
export function luminancia(hex: string): number {
  const [rojo, verde, azul] = canalesLinealizados(hex);

  return 0.2126 * rojo + 0.7152 * verde + 0.0722 * azul;
}

/** Calcula la razón de contraste sin redondear para comparar umbrales. */
function razonContraste(colorA: string, colorB: string): number {
  const luminanciaA = luminancia(colorA);
  const luminanciaB = luminancia(colorB);
  const mayor = Math.max(luminanciaA, luminanciaB);
  const menor = Math.min(luminanciaA, luminanciaB);

  return (mayor + 0.05) / (menor + 0.05);
}

/** Devuelve la razón de contraste redondeada a dos decimales. */
export function contraste(colorA: string, colorB: string): number {
  return Math.round(razonContraste(colorA, colorB) * 100) / 100;
}

/** Comprueba el umbral AA: 4.5:1 normal o 3:1 para texto grande. */
export function cumpleAA(
  texto: string,
  fondo: string,
  grande = false,
): boolean {
  return razonContraste(texto, fondo) >= (grande ? 3 : 4.5);
}
