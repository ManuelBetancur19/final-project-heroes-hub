import Link from "next/link";
import { FormacionCatalogo } from "../../../components/FormacionCatalogo";
import { Pendiente } from "../../../components/Pendiente";
import { obtenerHeroes } from "../../../lib/servicios";

type Props = { params: Promise<{ id: string }> };

// Carga héroes en el servidor y deja en el cliente la búsqueda y selección.
export default async function Formacion({ params }: Props) {
  const { id } = await params;
  const misionId = Number(id);
  const datos = await obtenerHeroes(1);

  return (
    <main className="pagina tema-formacion">
      <Link href="/">← Volver a la campaña</Link>
      <p className="kicker">Cuartel de operaciones</p>
      <h1>Formación · misión {id}</h1>
      <Pendiente pasos={[22, 12]} titulo="Briefing de la misión">
        Consulta la misión con consultarMision por GraphQL y muestra su briefing en un diálogo accesible.
      </Pendiente>
      <FormacionCatalogo heroes={datos.results} misionId={misionId} />
    </main>
  );
}
