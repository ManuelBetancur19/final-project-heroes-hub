import { notFound } from "next/navigation";
import { FormacionMision } from "../../../components/FormacionMision";

type Props = { params: Promise<{ id: string }> };

// Carga héroes en el servidor y deja en el cliente la búsqueda y selección.
export default async function Formacion({ params }: Props) {
  const { id } = await params;
  const misionId = Number(id);
  if (!Number.isSafeInteger(misionId) || misionId < 1) notFound();

  return (
    <main className="pagina tema-formacion">
      <FormacionMision misionId={misionId} />
    </main>
  );
}
