// Props mínimas que necesita el enlace para mostrar y ubicar un héroe.
type Props = {
  heroe: { id: number; nombre: string };
};

// Construye la ruta de detalle y rechaza IDs que no sean enteros positivos.
export function rutaHeroe(id: number): string {
  if (!Number.isInteger(id) || id <= 0) {
    throw new Error("El ID del héroe debe ser un entero positivo");
  }

  return `/heroes/${id}`;
}

// Enlaza el nombre visible con la página de detalle del héroe.
export function EnlaceHeroe({ heroe }: Props) {
  return <a href={rutaHeroe(heroe.id)}>{heroe.nombre}</a>;
}
