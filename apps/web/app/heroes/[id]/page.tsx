import Link from "next/link";
import { notFound } from "next/navigation";
import type { Heroe } from "../../../../../packages/dominio/tipos";
import { obtenerHeroe } from "../../../lib/servicios";

type Props = { params: Promise<{ id: string }> };
type ErrorConStatus = Error & { status?: number };

// Muestra el expediente cargado desde la API para el ID de la ruta.
export default async function ExpedienteHeroe({ params }: Props) {
  const { id } = await params;
  const idNumerico = Number(id);

  if (!Number.isInteger(idNumerico) || idNumerico <= 0) {
    notFound();
  }

  let heroe: Heroe;

  try {
    heroe = await obtenerHeroe(idNumerico);
  } catch (error) {
    // Un ID válido que no existe también debe mostrar la página 404 de esta ruta.
    if ((error as ErrorConStatus).status === 404) {
      notFound();
    }
    throw error;
  }

  const estadisticas = [
    ["Fuerza", heroe.fuerza],
    ["Inteligencia", heroe.inteligencia],
    ["Velocidad", heroe.velocidad],
  ] as const;

  return (
    <main className="pagina">
      <Link href="/catalogo">← Volver al catálogo</Link>
      <p className="kicker">Expediente de héroe</p>
      <h1>{heroe.nombre}</h1>
      {heroe.arte?.retrato && (
        // El arte llega desde la API y se muestra como imagen decorativa.
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={heroe.arte.retrato}
          alt={`Retrato de ${heroe.nombre}`}
          width="240"
        />
      )}
      <p>Rol: {heroe.rol}</p>
      <p>Coste: {heroe.coste} créditos</p>
      <h2>Estadísticas</h2>
      <dl>
        {estadisticas.map(([nombre, valor]) => (
          <div key={nombre}>
            <dt>{nombre}</dt>
            <dd>{valor}</dd>
          </div>
        ))}
      </dl>
    </main>
  );
}
