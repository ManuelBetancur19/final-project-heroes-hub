import Link from "next/link";
import { FormacionCatalogo } from "../../../components/FormacionCatalogo";
import { obtenerHeroes } from "../../../lib/servicios";
import { consultarMision } from "../../../lib/consultas";

type Props = { params: Promise<{ id: string }> };

// Carga héroes en el servidor y deja en el cliente la búsqueda y selección.
export default async function Formacion({ params }: Props) {
  const { id } = await params;
  const misionId = Number(id);
  const [datos, mision] = await Promise.all([
    obtenerHeroes(1),
    consultarMision(misionId),
  ]);

  return (
    <main className="pagina tema-formacion">
      <Link href="/">← Volver a la campaña</Link>
      <p className="kicker">Cuartel de operaciones</p>
      <h1>Formación · misión {id}</h1>
      {mision ? (
        <section aria-labelledby="titulo-briefing">
          <h2 id="titulo-briefing">{mision.nombre}</h2>
          <p>Lugar: {mision.lugar.nombre}</p>
          <h3>Héroes de la misión</h3>
          {mision.heroes.length === 0 ? (
            <p>Esta misión no tiene héroes asociados.</p>
          ) : (
            <ul>
              {mision.heroes.map((heroe) => (
                <li key={heroe.id}>
                  {heroe.nombre} · {heroe.rol}
                </li>
              ))}
            </ul>
          )}
        </section>
      ) : (
        <p role="alert">No encontramos la misión solicitada.</p>
      )}
      <FormacionCatalogo heroes={datos.results} misionId={misionId} />
    </main>
  );
}
