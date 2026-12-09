import { FiltrosCatalogo } from "../../components/FiltrosCatalogo";
import { ActualizarCatalogo } from "../../components/ActualizarCatalogo";
import Link from "next/link";
import { obtenerCatalogoPublico } from "../../lib/catalogoPublico";

type Props = { searchParams: Promise<{ pagina?: string }> };

// Carga la página solicitada en el servidor y entrega sus héroes al filtro cliente.
export default async function Catalogo({ searchParams }: Props) {
  const parametros = await searchParams;
  const pagina = Number(parametros.pagina ?? "1");
  const datos = await obtenerCatalogoPublico(pagina);

  return (
    <main className="pagina">
      <p className="kicker">Arsenal de héroes</p>
      <h1>Catálogo</h1>
      <p>
        {datos.count} héroes en el catálogo · Página {pagina}
      </p>
      <ActualizarCatalogo pagina={pagina} />
      <FiltrosCatalogo heroes={datos.results} />
      <nav aria-label="Páginas del catálogo" className="paginacion">
        {datos.previous && (
          <Link href={`/catalogo?pagina=${pagina - 1}`}>← Página anterior</Link>
        )}
        {datos.next && (
          <Link href={`/catalogo?pagina=${pagina + 1}`}>
            Página siguiente →
          </Link>
        )}
      </nav>
    </main>
  );
}
