import type { Heroe } from "../../../packages/dominio/tipos";

export type CalcularMedia = (
  fuerza: number,
  inteligencia: number,
  velocidad: number,
) => number;

export type ModuloPotencia = {
  media: CalcularMedia;
  duracionCargaMs: number;
  bytesTransferencia: number | null;
};

// Calcula la media en JavaScript para usarla como fallback.
export const mediaJavaScript: CalcularMedia = (
  fuerza,
  inteligencia,
  velocidad,
) => (fuerza + inteligencia + velocidad) / 3;

// Carga el módulo WebAssembly y mide la descarga más su compilación.
export async function cargarModuloPotencia(
  url = "/potencia.wasm",
): Promise<ModuloPotencia> {
  const inicio = performance.now();
  const respuesta = await fetch(url);

  if (!respuesta.ok) {
    throw new Error(`No se pudo cargar WebAssembly: HTTP ${respuesta.status}`);
  }

  const cabeceraLongitud = respuesta.headers.get("content-length");
  const bytesTransferencia = cabeceraLongitud ? Number(cabeceraLongitud) : null;

  // La respuesta debe servirse con Content-Type application/wasm.
  const { instance } = await WebAssembly.instantiateStreaming(
    Promise.resolve(respuesta),
    {},
  );
  const funcionMedia: unknown = instance.exports.media;

  if (typeof funcionMedia !== "function") {
    throw new Error('El módulo WASM no exporta la función "media".');
  }

  return {
    media: funcionMedia as CalcularMedia,
    duracionCargaMs: performance.now() - inicio,
    bytesTransferencia:
      bytesTransferencia !== null && Number.isFinite(bytesTransferencia)
        ? bytesTransferencia
        : null,
  };
}

// Suma las medias individuales y redondea solo al final.
export function calcularPotencia(equipo: Heroe[], media = mediaJavaScript) {
  const sumaMedias = equipo.reduce(
    (total, heroe) =>
      total + media(heroe.fuerza, heroe.inteligencia, heroe.velocidad),
    0,
  );

  return Math.round(sumaMedias);
}
