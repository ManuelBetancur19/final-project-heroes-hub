import { useEffect, useState, type FormEvent } from "react";
import type { Heroe } from "../../../packages/dominio/tipos";
import { etiquetaMision } from "../../../packages/dominio/etiqueta";
import { filtrarHeroes } from "../../../packages/dominio/filtrar";
import { serializarFiltros } from "../../../packages/dominio/filtros";
import { resumirEquipo } from "../../../packages/dominio/resumir";
import {
  calcularPotencia,
  cargarModuloPotencia,
  mediaJavaScript,
  type ModuloPotencia,
} from "./calcularPotencia";
import { EstadoCatalogo } from "./components/estadoCatalogo/estadoCatalogo";
import { TarjetaHeroe } from "./components/tarjetaHero/TarjetaHero";
import { useCatalogoContext } from "./contexts/CatalogoContext";

// Usa la misión de ejemplo del taller; el presupuesto 0 se conserva.
const MISION_ACTUAL = {
  nombre: "Apagón en el puerto",
  presupuesto: 0,
};

// Lee los filtros guardados en la dirección de la página.
function leerFiltrosDeUrl() {
  const parametros = new URLSearchParams(window.location.search);

  return {
    nombre: parametros.get("nombre") ?? "",
    rol: parametros.get("rol") ?? "",
  };
}

export function App() {
  // Guarda el export WASM cuando termina de cargar; mientras tanto se usa JS.
  const [moduloPotencia, setModuloPotencia] = useState<ModuloPotencia | null>(
    null,
  );
  const [estadoWasm, setEstadoWasm] = useState<
    "cargando" | "wasm" | "fallback"
  >("cargando");
  const [errorWasm, setErrorWasm] = useState("");
  const [mediciones, setMediciones] = useState<{
    javascriptMs: number;
    wasmMs: number | null;
  } | null>(null);

  // Inicializa los filtros a partir de la URL actual.
  const [filtros, setFiltros] = useState(leerFiltrosDeUrl);

  // Mantiene los valores editables del formulario antes de aplicarlos.
  const [filtrosFormulario, setFiltrosFormulario] = useState(leerFiltrosDeUrl);

  // Muestra un mensaje si el formulario recibe un valor inesperado.
  const [errorFormulario, setErrorFormulario] = useState("");

  // Guarda el héroe cuya tarjeta se pulsó.
  const [heroeSeleccionado, setHeroeSeleccionado] = useState<Heroe | null>(
    null,
  );

  // Controla si se muestra el detalle de la misión.
  const [detalleAbierto, setDetalleAbierto] = useState(false);

  // Actualiza los filtros si se navega con atrás o adelante.
  useEffect(() => {
    const sincronizarFiltros = () => {
      const filtrosUrl = leerFiltrosDeUrl();
      setFiltros(filtrosUrl);
      setFiltrosFormulario(filtrosUrl);
      setErrorFormulario("");
    };

    window.addEventListener("popstate", sincronizarFiltros);
    return () => window.removeEventListener("popstate", sincronizarFiltros);
  }, []);

  // Obtiene el catálogo y sus estados compartidos por Context.
  const { heroes, error, cargando, reintentar, idsEquipo, dispatchEquipo } =
    useCatalogoContext();

  // Carga WASM una vez y conserva el fallback si la descarga o compilación falla.
  useEffect(() => {
    let componenteActivo = true;

    cargarModuloPotencia()
      .then((modulo) => {
        if (!componenteActivo) return;
        setModuloPotencia(modulo);
        setEstadoWasm("wasm");
        setErrorWasm("");
      })
      .catch((error: unknown) => {
        if (!componenteActivo) return;
        setModuloPotencia(null);
        setEstadoWasm("fallback");
        setErrorWasm(
          error instanceof Error
            ? `${error.message} Se usará el cálculo de JavaScript.`
            : "No se pudo cargar WASM. Se usará el cálculo de JavaScript.",
        );
      });

    return () => {
      componenteActivo = false;
    };
  }, []);

  // Calcula la etiqueta de la misión.
  const etiqueta = etiquetaMision(MISION_ACTUAL);

  // Deriva los héroes del equipo a partir del catálogo y los IDs locales.
  const equipo = heroes.filter((heroe) => idsEquipo.includes(heroe.id));

  // Calcula el resumen del equipo actual.
  const resumen = resumirEquipo(equipo);
  const potenciaJavaScript = calcularPotencia(equipo, mediaJavaScript);
  const potenciaWasm = moduloPotencia
    ? calcularPotencia(equipo, moduloPotencia.media)
    : null;
  const potencia = potenciaWasm ?? potenciaJavaScript;

  // Filtra primero por nombre y luego por rol si se eligió uno.
  const heroesPorNombre = filtrarHeroes(heroes, filtros.nombre);
  const heroesFiltrados = filtros.rol
    ? heroesPorNombre.filter((heroe) => heroe.rol === filtros.rol)
    : heroesPorNombre;

  // Obtiene las opciones de rol disponibles en el catálogo.
  const rolesDisponibles = [...new Set(heroes.map((heroe) => heroe.rol))];

  // Crea el enlace con los filtros actuales codificados.
  const consulta = serializarFiltros(filtros.nombre, filtros.rol);
  const enlace = `${window.location.pathname}?${consulta}${window.location.hash}`;

  // Lee y valida los valores del formulario antes de aplicarlos a los filtros.
  const aplicarFiltros = (evento: FormEvent<HTMLFormElement>) => {
    evento.preventDefault();

    // FormData permite leer los campos del formulario por su atributo name.
    const datosFormulario = new FormData(evento.currentTarget);
    const nombre = datosFormulario.get("nombre");
    const rol = datosFormulario.get("rol");

    // Los campos deben ser texto; un File o un campo ausente no es válido aquí.
    if (typeof nombre !== "string" || typeof rol !== "string") {
      setErrorFormulario("Revisa los filtros e inténtalo de nuevo.");
      return;
    }

    // Los valores vacíos se aceptan para permitir quitar los filtros.
    setErrorFormulario("");
    setFiltros({ nombre, rol });
  };

  // Envía el ID del héroe elegido al reducer y actualiza la selección visible.
  const onReclutar = (heroe: Heroe) => {
    dispatchEquipo({ tipo: "añadir", id: heroe.id });
    setHeroeSeleccionado(heroe);
  };

  // Busca el héroe seleccionado por el componente de estado del catálogo.
  const onSeleccionarHeroe = (id: number) => {
    const heroe = heroes.find((heroeActual) => heroeActual.id === id);

    if (heroe) {
      setHeroeSeleccionado(heroe);
    }
  };

  // Fuerza una petición a una ruta inexistente para comprobar el fallback.
  const probarCargaFallida = async () => {
    setErrorWasm("");

    try {
      await cargarModuloPotencia("/potencia-no-disponible.wasm");
      setErrorWasm("La ruta de prueba existe; no se activó el fallback.");
    } catch (error: unknown) {
      setModuloPotencia(null);
      setEstadoWasm("fallback");
      setErrorWasm(
        error instanceof Error
          ? `Carga fallida comprobada: ${error.message}. Se usa JavaScript.`
          : "Carga fallida comprobada. Se usa JavaScript.",
      );
    }
  };

  // Mide por separado el cálculo JS y WASM para el equipo actual.
  const medirCalculos = () => {
    const inicioJavaScript = performance.now();
    calcularPotencia(equipo, mediaJavaScript);
    const javascriptMs = performance.now() - inicioJavaScript;

    if (!moduloPotencia) {
      setMediciones({ javascriptMs, wasmMs: null });
      return;
    }

    const inicioWasm = performance.now();
    calcularPotencia(equipo, moduloPotencia.media);
    const wasmMs = performance.now() - inicioWasm;

    setMediciones({ javascriptMs, wasmMs });
  };

  return (
    <main>
      <header>
        <p className="kicker">RETO 04 / MI LABORATORIO</p>
        <h1>NEXO</h1>
        <p>Tu central empieza aquí. Completa cada paso y mira cómo crece.</p>

        {/* Muestra cuántos héroes hay en el equipo. */}
        <p>Equipo: {idsEquipo.length}/4 héroes</p>

        {/* Muestra el nombre y el presupuesto de la misión. */}
        <section className="superficie" aria-labelledby="titulo-mision">
          <h2 id="titulo-mision">{etiqueta.nombre}</h2>
          <p>Presupuesto: {etiqueta.presupuesto} créditos</p>

          {/* Abre o cierra el detalle dentro de esta página. */}
          <button
            className="boton-primario"
            aria-expanded={detalleAbierto}
            aria-controls="detalle-mision"
            onClick={() => setDetalleAbierto((abierto) => !abierto)}
          >
            {detalleAbierto ? "Cerrar detalle" : "Ver detalle"}
          </button>

          {detalleAbierto && (
            <section
              className="superficie"
              id="detalle-mision"
              aria-label="Detalle de la misión"
            >
              <h3>{etiqueta.nombre}</h3>
              <p>Presupuesto: {etiqueta.presupuesto} créditos</p>
            </section>
          )}
        </section>
      </header>

      <>
        <section
          className="superficie"
          aria-labelledby="selector-catalogo-titulo"
        >
          <h2 id="selector-catalogo-titulo">Selector rápido de héroes</h2>

          {/* Muestra carga, error, lista vacía o botones para seleccionar héroes. */}
          <EstadoCatalogo
            estado={cargando ? "cargando" : error ? "error" : "listo"}
            heroes={heroesFiltrados.map(({ id, nombre }) => ({ id, nombre }))}
            error={error}
            onReintentar={reintentar}
            onSeleccionar={onSeleccionarHeroe}
          />
        </section>

        {/* Muestra el coste y la potencia del equipo local. */}
        <section className="superficie" aria-labelledby="equipo-titulo">
          <h2 id="equipo-titulo">Equipo</h2>
          <p>Coste: {resumen.coste} créditos</p>
          <p>Potencia: {potencia}</p>
          <p>Roles: {resumen.roles.join(", ") || "Ninguno"}</p>
          <section
            className="estado-wasm superficie"
            aria-labelledby="titulo-wasm"
          >
            <h3 id="titulo-wasm">Cálculo de potencia</h3>
            <p>
              Método activo:{" "}
              {estadoWasm === "cargando"
                ? "JavaScript mientras carga WASM"
                : estadoWasm === "wasm"
                  ? "WebAssembly"
                  : "JavaScript fallback"}
            </p>
            {moduloPotencia && (
              <>
                <p>
                  Paridad JS/WASM:{" "}
                  {potenciaJavaScript === potenciaWasm ? "coincide" : "revisar"}
                </p>
                <p>
                  Descarga y compilación:{" "}
                  {moduloPotencia.duracionCargaMs.toFixed(2)} ms
                </p>
                <p>
                  Bytes reportados por HTTP:{" "}
                  {moduloPotencia.bytesTransferencia ?? "no informado"}
                </p>
              </>
            )}
            <p>
              Las mediciones dependen del tamaño del equipo; WASM no se asume
              más rápido.
            </p>
            <button
              className="boton-primario"
              type="button"
              onClick={medirCalculos}
              disabled={estadoWasm === "cargando"}
            >
              Medir cálculo JS y WASM
            </button>
            {mediciones && (
              <p role="status">
                Cálculo actual: JavaScript {mediciones.javascriptMs.toFixed(4)}{" "}
                ms
                {mediciones.wasmMs === null
                  ? " · WASM no disponible; se midió el fallback."
                  : ` · WASM ${mediciones.wasmMs.toFixed(4)} ms.`}
              </p>
            )}
            {errorWasm && <p role="alert">{errorWasm}</p>}
            <button
              className="boton-primario"
              type="button"
              onClick={() => void probarCargaFallida()}
            >
              Probar carga fallida y fallback
            </button>
          </section>

          {/* Cada botón retira el héroe del equipo mediante el reducer. */}
          {equipo.map((heroe) => (
            <p key={heroe.id}>
              {heroe.nombre}
              <button
                className="boton-primario"
                onClick={() =>
                  dispatchEquipo({ tipo: "retirar", id: heroe.id })
                }
              >
                Retirar
              </button>
            </p>
          ))}

          {/* Vacía el equipo si tiene integrantes. */}
          {idsEquipo.length > 0 && (
            <button
              className="boton-primario"
              onClick={() => dispatchEquipo({ tipo: "vaciar" })}
            >
              Vaciar equipo
            </button>
          )}
        </section>

        <form className="buscador superficie" onSubmit={aplicarFiltros}>
          <label htmlFor="buscar-heroe">Buscar héroe por nombre</label>

          {/* Guarda el texto en el formulario hasta pulsar Aplicar filtros. */}
          <input
            id="buscar-heroe"
            name="nombre"
            type="search"
            value={filtrosFormulario.nombre}
            onChange={(evento) =>
              setFiltrosFormulario((actuales) => ({
                ...actuales,
                nombre: evento.target.value,
              }))
            }
          />

          <label htmlFor="filtrar-rol">Filtrar por rol</label>
          <select
            id="filtrar-rol"
            name="rol"
            value={filtrosFormulario.rol}
            onChange={(evento) =>
              setFiltrosFormulario((actuales) => ({
                ...actuales,
                rol: evento.target.value,
              }))
            }
          >
            <option value="">Todos los roles</option>
            {rolesDisponibles.map((rol) => (
              <option key={rol} value={rol}>
                {rol}
              </option>
            ))}
          </select>

          <button className="boton-primario" type="submit">
            Aplicar filtros
          </button>

          {errorFormulario && <p role="alert">{errorFormulario}</p>}
        </form>

        {/* Enlace para compartir los filtros actuales. */}
        <a href={enlace}>Compartir filtros</a>

        <h2>{heroesFiltrados.length} héroes encontrados</h2>

        {/* Muestra el héroe cuya tarjeta se pulsó. */}
        {heroeSeleccionado && (
          <p role="status">Seleccionaste a {heroeSeleccionado.nombre}</p>
        )}

        {/* Conserva las tarjetas para consultar datos y reclutar héroes. */}
        {!cargando && !error && (
          <div className="catalogo">
            {heroesFiltrados.map((heroe) => (
              <TarjetaHeroe
                key={heroe.id}
                heroe={heroe}
                onReclutar={onReclutar}
              />
            ))}
          </div>
        )}
      </>
    </main>
  );
}
