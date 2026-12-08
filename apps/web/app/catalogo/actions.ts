"use server";

import { revalidatePath } from "next/cache";
import {
  invalidarCatalogoPublico,
  obtenerCatalogoPublico,
} from "../../lib/catalogoPublico";

// Invalida y vuelve a cargar la página pública solicitada.
export async function actualizarCatalogo(pagina: number) {
  if (!Number.isInteger(pagina) || pagina < 1) {
    throw new Error("La página del catálogo no es válida.");
  }

  invalidarCatalogoPublico(pagina);
  const inicio = performance.now();
  const datos = await obtenerCatalogoPublico(pagina);
  const duracionMs = performance.now() - inicio;

  // Refresca el resultado de servidor de la ruta del catálogo.
  revalidatePath("/catalogo");
  console.info(
    `[catálogo] actualización manual página ${pagina}: ${duracionMs.toFixed(2)} ms`,
  );

  return { cantidad: datos.results.length, duracionMs };
}
