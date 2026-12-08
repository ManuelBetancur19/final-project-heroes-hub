// Serializa nombre y rol para compartirlos en una URL.
export function serializarFiltros(nombre: string, rol: string): string {
  // URLSearchParams codifica espacios, ñ, & y también conserva filtros vacíos.
  const parametros = new URLSearchParams({ nombre, rol });

  return parametros.toString();
}
