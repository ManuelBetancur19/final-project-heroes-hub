import { z } from "zod";

// Comprueba los campos que debe tener cada héroe.
export const heroeSchema = z.object({
  id: z.number(),
  nombre: z.string(),
  rol: z.string(),
  coste: z.number(),
  fuerza: z.number(),
  inteligencia: z.number(),
  velocidad: z.number(),
  poder: z.string().optional(),
  descripcion: z.string().optional(),

  // El retrato es opcional, pero se valida si viene en la respuesta.
  arte: z
    .object({
      retrato: z.string(),
      cuerpoCompleto: z.string().optional(),
      columna: z.number(),
      fila: z.number(),
      columnas: z.number(),
      filas: z.number(),
    })
    .optional(),
});

// Comprueba que el catálogo tenga una lista de héroes.
export const catalogoSchema = z.object({
  heroes: z.array(heroeSchema),
});
