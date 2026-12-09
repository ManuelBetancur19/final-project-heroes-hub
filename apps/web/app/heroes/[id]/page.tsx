import Link from "next/link";
import { notFound } from "next/navigation";
import type { Heroe } from "../../../../../packages/dominio/tipos";
import { RetratoHeroe } from "../../../components/RetratoHeroe";
import { obtenerHeroe } from "../../../lib/servicios";
import styles from "./HeroeDetalle.module.css";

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
      <article className={styles.expediente}>
        <div className={styles.retrato}>
          <RetratoHeroe
            arte={heroe.arte}
            nombre={heroe.nombre}
            cuerpoCompleto
            sizes="(max-width: 768px) 90vw, 40vw"
          />
        </div>
        <div className={styles.contenido}>
          <p className="kicker">Expediente de héroe · ID {heroe.id}</p>
          <h1>{heroe.nombre}</h1>
          <p className={styles.rol}>{heroe.rol}</p>
          <p className={styles.coste}>{heroe.coste} créditos</p>
          <h2>Estadísticas</h2>
          <dl className={styles.estadisticas}>
            {estadisticas.map(([nombre, valor]) => (
              <div key={nombre}>
                <dt>{nombre}</dt>
                <dd>{valor}</dd>
              </div>
            ))}
          </dl>
        </div>
      </article>
    </main>
  );
}
