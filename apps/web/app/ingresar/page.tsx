import { FormularioAcceso } from "../../components/FormularioAcceso";
import { normalizarDestinoAcceso } from "../../lib/rutasAcceso";

// La interacción de acceso ocurre en cliente y guarda la sesión en el Context.
export default async function Ingresar({
  searchParams,
}: {
  searchParams: Promise<{ returnTo?: string | string[] }>;
}) {
  const parametros = await searchParams;
  const returnTo = normalizarDestinoAcceso(parametros.returnTo);

  return (
    <main className="pagina">
      <FormularioAcceso returnTo={returnTo} />
    </main>
  );
}
