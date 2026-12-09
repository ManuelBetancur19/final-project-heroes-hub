"use server";

import { revalidatePath } from "next/cache";

// Descarta la portada cacheada para que la próxima navegación consulte misiones nuevas.
export async function invalidarCampana(): Promise<void> {
  revalidatePath("/");
}
