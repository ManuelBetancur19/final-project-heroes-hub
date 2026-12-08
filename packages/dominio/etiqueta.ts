export function etiquetaMision(mision?: {
  nombre?: string | null;
  presupuesto?: number | null;
}) {
  // Usa un objeto vacío si no se recibió una misión.
  const { nombre, presupuesto } = mision ?? {};

  // Los valores por defecto se aplican solo ante null o undefined.
  return {
    nombre: nombre ?? "Sin misión",
    presupuesto: presupuesto ?? 100,
  };
}
