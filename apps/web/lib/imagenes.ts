import { API_NEXO } from "./config";

// Las imágenes oficiales de la referencia se sirven en el mismo dominio que la API.
const origenNexo = new URL(API_NEXO).origin;

export const IMAGEN_PORTADA_NEXO = `${origenNexo}/imagenes/nexo/guardianes.png`;
export const IMAGEN_MISION_NEXO = `${origenNexo}/imagenes/nexo/ciudad-misiones.png`;
