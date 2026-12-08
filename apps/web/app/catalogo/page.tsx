import { FiltrosCatalogo } from "../../components/FiltrosCatalogo";
import type { Heroe } from "../../../../packages/dominio/tipos";
import { API_NEXO } from "../../lib/config";
import { cargarCatalogoServidor } from "../../lib/catalogoServidor";

type Registro = Record<string, unknown>;

// Comprueba que el valor recibido pueda leerse como un objeto.
function esRegistro(valor: unknown): valor is Registro {
  return typeof valor === "object" && valor !== null;
}

// Acepta una lista directa o una lista paginada dentro de results.
function extraerHeroes(datos: unknown): Heroe[] {
  if (!esRegistro(datos) || !("heroes" in datos)) {
    throw new Error("La respuesta del catálogo no contiene héroes");
  }

  const recursoHeroes = datos.heroes;
  const listaHeroes = Array.isArray(recursoHeroes)
    ? recursoHeroes
    : esRegistro(recursoHeroes) && Array.isArray(recursoHeroes.results)
      ? recursoHeroes.results
      : null;

  if (!listaHeroes) {
    throw new Error("La lista de héroes recibida no es válida");
  }

  // El contrato de la API define los elementos como héroes del dominio.
  return listaHeroes as Heroe[];
}

// Carga los datos en el servidor y pasa la lista al componente cliente.
export default async function Catalogo() {
  const datos = await cargarCatalogoServidor(API_NEXO);
  const heroes = extraerHeroes(datos);

  return (
    <main className="pagina">
      <p className="kicker">Arsenal de héroes</p>
      <h1>Catálogo</h1>
      <FiltrosCatalogo heroes={heroes} />
    </main>
  );
}
