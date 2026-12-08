import { FiltrosCatalogo } from "../../components/FiltrosCatalogo";
import { EnlaceHeroe } from "../../components/EnlaceHeroe";
import { Pendiente } from "../../components/Pendiente";

// Catálogo completo. Componente de servidor: carga los datos y pasa los héroes a un
// componente cliente que filtra.
export default function Catalogo() {
  return (
    <main className="pagina">
      <p className="kicker">Arsenal de héroes</p>
      <h1>Catálogo</h1>
      <FiltrosCatalogo />
      <section aria-labelledby="ejemplo-enlace-heroe">
        <h2 id="ejemplo-enlace-heroe">Ejemplo de enlace dinámico</h2>
        <p>
          <EnlaceHeroe heroe={{ id: 73, nombre: "Órbita" }} />
        </p>
      </section>
      <Pendiente pasos={[16, 17, 25]} titulo="Lista de héroes">
        Carga los 18 héroes (cargarCatalogoServidor o recorriendo las páginas con obtenerHeroes) y
        dibuja {"heroes.map((heroe) => <TarjetaHeroe key={heroe.id} heroe={heroe} />)"}. Usa la caché
        del paso 25 para no repetir peticiones.
      </Pendiente>
    </main>
  );
}
