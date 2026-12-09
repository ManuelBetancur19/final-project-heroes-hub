import { z } from "zod";

// Valida el nombre y los IDs que forman un equipo.
export const equipoSchema = z.object({
  nombre: z.string().trim().min(3).max(60),
  integrantes: z
    .array(z.number().int().positive())
    .min(2)
    .max(4)
    .refine((ids) => new Set(ids).size === ids.length, {
      message: "No se permiten integrantes repetidos.",
    }),
});

// Convierte FormData a valores tipados y devuelve el resultado discriminado de Zod.
export function leerFormulario(form: FormData) {
  const nombre = form.get("nombre");

  const datos = {
    nombre: typeof nombre === "string" ? nombre : "",
    integrantes: form
      .getAll("integrantes")
      .map((valor) => (typeof valor === "string" ? Number(valor) : Number.NaN)),
  };

  return equipoSchema.safeParse(datos);
}
