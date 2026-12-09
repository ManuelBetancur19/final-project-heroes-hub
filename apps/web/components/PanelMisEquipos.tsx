"use client";

import {
  useCallback,
  useEffect,
  useMemo,
  useState,
  type FormEvent,
} from "react";
import type { Heroe } from "../../../packages/dominio/tipos";
import { MAX_HEROES_EQUIPO } from "../../../packages/dominio/equipoReducer";
import { useSesion } from "../context/sesion";
import { useEquipo } from "../context/equipo";
import {
  actualizarAsignacion,
  actualizarEquipo,
  crearAsignacion,
  eliminarAsignacion,
  eliminarEquipo,
  listarAsignaciones,
  listarEquipos,
  listarTodasMisiones,
  obtenerAsignacion,
  obtenerEquipo,
  reemplazarAsignacion,
  reemplazarEquipo,
  type MisionAPI,
} from "../lib/operaciones";
import { obtenerTodosHeroes } from "../lib/servicios";
import { interpretarEquipo, type Equipo } from "../lib/respuestaEquipo";
import { RetratoHeroe } from "./RetratoHeroe";
import { EditorEquipo } from "./EditorEquipo";
import styles from "./GestionOperaciones.module.css";

type Asignacion = { id: number; equipoId: number; misionId: number };
type Vista = "equipos" | "crear" | "asignaciones";
type Orden = "nombre" | "coste" | "potencia";

function esObjeto(valor: unknown): valor is Record<string, unknown> {
  return typeof valor === "object" && valor !== null && !Array.isArray(valor);
}

function interpretarAsignacion(valor: unknown): Asignacion | null {
  if (
    !esObjeto(valor) ||
    typeof valor.id !== "number" ||
    !Number.isInteger(valor.id) ||
    typeof valor.equipoId !== "number" ||
    !Number.isInteger(valor.equipoId) ||
    typeof valor.misionId !== "number" ||
    !Number.isInteger(valor.misionId)
  ) {
    return null;
  }
  return {
    id: valor.id,
    equipoId: valor.equipoId,
    misionId: valor.misionId,
  };
}

// Gestiona equipos, catálogo y asignaciones mediante los servicios autenticados.
export function PanelMisEquipos() {
  const { sesion, limpiarSiNoAutorizado } = useSesion();
  const { despachar } = useEquipo();
  const [vista, setVista] = useState<Vista>("equipos");
  const [equipos, setEquipos] = useState<Equipo[]>([]);
  const [asignaciones, setAsignaciones] = useState<Asignacion[]>([]);
  const [heroes, setHeroes] = useState<Heroe[]>([]);
  const [misiones, setMisiones] = useState<MisionAPI[]>([]);
  const [cargando, setCargando] = useState(true);
  const [busy, setBusy] = useState("");
  const [error, setError] = useState("");
  const [aviso, setAviso] = useState("");
  const [busqueda, setBusqueda] = useState("");
  const [rolActivo, setRolActivo] = useState("Todos");
  const [orden, setOrden] = useState<Orden>("nombre");
  const [nombresEditados, setNombresEditados] = useState<
    Record<number, string>
  >({});
  const [misionEditada, setMisionEditada] = useState<Record<number, string>>(
    {},
  );
  const [equipoConsultado, setEquipoConsultado] = useState<Equipo | null>(null);
  const [asignacionConsultada, setAsignacionConsultada] =
    useState<Asignacion | null>(null);
  const [equipoPorBorrar, setEquipoPorBorrar] = useState<number | null>(null);
  const [asignacionPorBorrar, setAsignacionPorBorrar] = useState<number | null>(
    null,
  );
  const [equipoParaAsignar, setEquipoParaAsignar] = useState("");
  const [misionParaAsignar, setMisionParaAsignar] = useState("");

  const cargarDatos = useCallback(async () => {
    if (!sesion) return;
    setCargando(true);
    setError("");
    const resultados = await Promise.allSettled([
      listarEquipos(sesion.token),
      listarAsignaciones(sesion.token),
      obtenerTodosHeroes(),
      listarTodasMisiones(sesion.token),
    ]);

    const errores: string[] = [];
    const resultadoEquipos = resultados[0];
    if (resultadoEquipos.status === "fulfilled") {
      const interpretados = resultadoEquipos.value.map(interpretarEquipo);
      const validos = interpretados.flatMap((item) =>
        item.ok ? [item.equipo] : [],
      );
      setEquipos(validos);
      if (validos.length !== interpretados.length) {
        errores.push("Algunos equipos recibidos tienen un formato inválido.");
      }
    } else {
      limpiarSiNoAutorizado(resultadoEquipos.reason);
      errores.push(
        resultadoEquipos.reason instanceof Error
          ? resultadoEquipos.reason.message
          : "No se pudieron cargar los equipos.",
      );
    }

    const resultadoAsignaciones = resultados[1];
    if (resultadoAsignaciones.status === "fulfilled") {
      const validas = resultadoAsignaciones.value.flatMap((item) => {
        const asignacion = interpretarAsignacion(item);
        return asignacion ? [asignacion] : [];
      });
      setAsignaciones(validas);
      if (validas.length !== resultadoAsignaciones.value.length) {
        errores.push(
          "Algunas asignaciones recibidas tienen un formato inválido.",
        );
      }
    } else {
      limpiarSiNoAutorizado(resultadoAsignaciones.reason);
      errores.push(
        resultadoAsignaciones.reason instanceof Error
          ? resultadoAsignaciones.reason.message
          : "No se pudieron cargar las asignaciones.",
      );
    }

    const resultadoHeroes = resultados[2];
    if (resultadoHeroes.status === "fulfilled") {
      setHeroes(resultadoHeroes.value);
    } else {
      errores.push(
        resultadoHeroes.reason instanceof Error
          ? resultadoHeroes.reason.message
          : "No se pudo cargar el catálogo de héroes.",
      );
    }

    const resultadoMisiones = resultados[3];
    if (resultadoMisiones.status === "fulfilled") {
      setMisiones(resultadoMisiones.value);
    } else {
      limpiarSiNoAutorizado(resultadoMisiones.reason);
      errores.push(
        resultadoMisiones.reason instanceof Error
          ? resultadoMisiones.reason.message
          : "No se pudieron cargar las misiones.",
      );
    }

    setError(errores.join(" "));
    setCargando(false);
  }, [limpiarSiNoAutorizado, sesion]);

  useEffect(() => {
    void Promise.resolve().then(cargarDatos);
  }, [cargarDatos]);

  const roles = useMemo(
    () => [...new Set(equipos.flatMap((equipo) => equipo.roles))],
    [equipos],
  );
  const equiposVisibles = useMemo(() => {
    const termino = busqueda.trim().toLocaleLowerCase();
    return equipos
      .filter((equipo) => {
        const nombres = equipo.integrantes
          .map((id) => heroes.find((heroe) => heroe.id === id)?.nombre ?? "")
          .join(" ");
        const coincideTexto =
          !termino ||
          [equipo.nombre, nombres, ...equipo.roles]
            .join(" ")
            .toLocaleLowerCase()
            .includes(termino);
        const coincideRol =
          rolActivo === "Todos" || equipo.roles.includes(rolActivo);
        return coincideTexto && coincideRol;
      })
      .sort((a, b) => {
        if (orden === "coste") return a.coste - b.coste;
        if (orden === "potencia") return b.potencia - a.potencia;
        return a.nombre.localeCompare(b.nombre, "es");
      });
  }, [busqueda, equipos, heroes, orden, rolActivo]);

  async function ejecutarAccion(
    clave: string,
    exito: string,
    accion: () => Promise<unknown>,
  ): Promise<boolean> {
    if (!sesion) return false;
    setBusy(clave);
    setError("");
    setAviso("");
    try {
      await accion();
      setAviso(exito);
      await cargarDatos();
      return true;
    } catch (errorRecibido) {
      limpiarSiNoAutorizado(errorRecibido);
      setError(
        errorRecibido instanceof Error
          ? errorRecibido.message
          : "La operación no se pudo completar.",
      );
      return false;
    } finally {
      setBusy("");
    }
  }

  async function consultarEquipo(id: number) {
    if (!sesion) return;
    setBusy("equipo-" + id);
    setError("");
    try {
      const resultado = interpretarEquipo(
        await obtenerEquipo(sesion.token, id),
      );
      if (!resultado.ok) throw new Error(resultado.error);
      setEquipoConsultado(resultado.equipo);
    } catch (errorRecibido) {
      limpiarSiNoAutorizado(errorRecibido);
      setError(
        errorRecibido instanceof Error
          ? errorRecibido.message
          : "No se pudo consultar el equipo.",
      );
    } finally {
      setBusy("");
    }
  }

  async function consultarAsignacion(id: number) {
    if (!sesion) return;
    setBusy("asignacion-" + id);
    setError("");
    try {
      const resultado = interpretarAsignacion(
        await obtenerAsignacion(sesion.token, id),
      );
      if (!resultado)
        throw new Error(
          "La respuesta de la asignación tiene un formato inválido.",
        );
      setAsignacionConsultada(resultado);
    } catch (errorRecibido) {
      limpiarSiNoAutorizado(errorRecibido);
      setError(
        errorRecibido instanceof Error
          ? errorRecibido.message
          : "No se pudo consultar la asignación.",
      );
    } finally {
      setBusy("");
    }
  }

  async function crearVinculo(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault();
    if (!sesion) return;
    const equipoId = Number(equipoParaAsignar);
    const misionId = Number(misionParaAsignar);
    if (
      !Number.isInteger(equipoId) ||
      equipoId < 1 ||
      !Number.isInteger(misionId) ||
      misionId < 1
    ) {
      setError("Selecciona un equipo y una misión.");
      return;
    }
    const errorValidacion = validarEquipoMision(equipoId, misionId);
    if (errorValidacion) {
      setError(errorValidacion);
      return;
    }
    const creada = await ejecutarAccion(
      "crear-asignacion",
      "La asignación quedó registrada.",
      () => crearAsignacion(sesion.token, { equipoId, misionId }),
    );
    if (creada) {
      setEquipoParaAsignar("");
      setMisionParaAsignar("");
    }
  }

  function validarEquipoMision(
    equipoId: number,
    misionId: number,
  ): string | null {
    const equipo = equipos.find((item) => item.id === equipoId);
    const mision = misiones.find((item) => item.id === misionId);
    if (!equipo || !mision)
      return "Selecciona un equipo y una misión disponibles.";

    const integrantes = equipo.integrantes
      .map((id) => heroes.find((heroe) => heroe.id === id))
      .filter((heroe): heroe is Heroe => Boolean(heroe));
    if (integrantes.length !== equipo.integrantes.length) {
      return "No se puede asignar el equipo porque algunos héroes ya no están disponibles.";
    }
    if (integrantes.length < 2 || integrantes.length > MAX_HEROES_EQUIPO) {
      return "La misión requiere un equipo de dos a cuatro héroes.";
    }

    const coste = integrantes.reduce((total, heroe) => total + heroe.coste, 0);
    if (coste > mision.presupuesto) {
      return "El equipo supera el presupuesto de esta misión.";
    }
    const potencia = Math.round(
      integrantes.reduce(
        (total, heroe) =>
          total + (heroe.fuerza + heroe.inteligencia + heroe.velocidad) / 3,
        0,
      ),
    );
    if (potencia < mision.objetivo) {
      return "El equipo no alcanza la potencia mínima de esta misión.";
    }
    const rolesFaltantes = mision.rolesRequeridos.filter(
      (rol) => !integrantes.some((heroe) => heroe.rol === rol),
    );
    if (rolesFaltantes.length > 0) {
      return "Faltan los roles requeridos: " + rolesFaltantes.join(", ") + ".";
    }
    return null;
  }

  async function guardarMisionAsignacion(
    asignacion: Asignacion,
    operacion: "put" | "patch",
  ) {
    if (!sesion) return;
    const misionId = Number(
      misionEditada[asignacion.id] ?? asignacion.misionId,
    );
    const errorValidacion = validarEquipoMision(asignacion.equipoId, misionId);
    if (errorValidacion) {
      setError(errorValidacion);
      return;
    }
    await ejecutarAccion(
      operacion + "-asignacion-" + asignacion.id,
      operacion === "patch"
        ? "Asignación actualizada."
        : "Asignación reemplazada.",
      () =>
        operacion === "patch"
          ? actualizarAsignacion(sesion.token, asignacion.id, { misionId })
          : reemplazarAsignacion(sesion.token, asignacion.id, {
              equipoId: asignacion.equipoId,
              misionId,
            }),
    );
  }

  function cambiarVista(nuevaVista: Vista) {
    if (nuevaVista === "crear") despachar({ tipo: "vaciar" });
    setError("");
    setAviso("");
    setVista(nuevaVista);
  }

  if (!sesion) {
    return (
      <p role="status">
        Inicia sesión para consultar tus equipos y asignaciones.
      </p>
    );
  }

  return (
    <section
      className={styles.contenedor}
      aria-label="Gestión de equipos y asignaciones"
    >
      <header className={styles.cabecera}>
        <div>
          <h2>Tu espacio de operaciones</h2>
          <p>
            Organiza escuadrones, prepara nuevas formaciones y revisa las
            misiones asignadas.
          </p>
        </div>
        <button
          className={styles.botonSecundario}
          type="button"
          onClick={() => void cargarDatos()}
          disabled={cargando}
        >
          {cargando ? "Actualizando…" : "Actualizar"}
        </button>
      </header>

      <div className={styles.resumen} aria-label="Resumen de operaciones">
        <span>
          {equipos.length}{" "}
          {equipos.length === 1 ? "equipo guardado" : "equipos guardados"}
        </span>
        <span>{heroes.length} héroes disponibles</span>
        <span>
          {asignaciones.length}{" "}
          {asignaciones.length === 1
            ? "asignación activa"
            : "asignaciones activas"}
        </span>
      </div>

      <nav className={styles.pestanas} aria-label="Secciones de equipos">
        {(
          [
            ["equipos", "Equipos guardados", equipos.length],
            ["crear", "Crear equipo", null],
            ["asignaciones", "Asignaciones", asignaciones.length],
          ] as const
        ).map(([id, etiqueta, cantidad]) => (
          <button
            key={id}
            type="button"
            className={
              vista === id
                ? styles.pestana + " " + styles.pestanaActiva
                : styles.pestana
            }
            aria-current={vista === id ? "page" : undefined}
            onClick={() => cambiarVista(id)}
          >
            {etiqueta}
            {cantidad !== null ? " · " + cantidad : ""}
          </button>
        ))}
      </nav>

      {error && (
        <div className={styles.error} role="alert">
          {error}
        </div>
      )}
      {aviso && (
        <p className={styles.mensaje} role="status">
          {aviso}
        </p>
      )}
      {cargando && equipos.length === 0 && heroes.length === 0 ? (
        <p role="status" aria-live="polite">
          Cargando tus equipos y el catálogo…
        </p>
      ) : vista === "crear" ? (
        <EditorEquipo
          token={sesion.token}
          heroes={heroes}
          onCancelar={() => cambiarVista("equipos")}
          onGuardado={(equipo) => {
            setEquipos((anteriores) => [
              equipo,
              ...anteriores.filter((item) => item.id !== equipo.id),
            ]);
            setAviso("Equipo guardado. Ya puedes cargarlo en una formación.");
            setVista("equipos");
          }}
        />
      ) : vista === "equipos" ? (
        <section aria-labelledby="titulo-equipos-guardados">
          <header className={styles.encabezadoSeccion}>
            <div>
              <p className="kicker">Tu colección</p>
              <h2 id="titulo-equipos-guardados">Equipos creados</h2>
            </div>
            <button
              className="boton-primario"
              type="button"
              onClick={() => cambiarVista("crear")}
            >
              + Crear equipo
            </button>
          </header>

          <div className={styles.barraHerramientas}>
            <label>
              Buscar equipo o integrante
              <input
                type="search"
                value={busqueda}
                onChange={(evento) => setBusqueda(evento.target.value)}
                placeholder="Nombre del equipo, héroe o rol"
              />
            </label>
            <label>
              Ordenar por
              <select
                value={orden}
                onChange={(evento) => setOrden(evento.target.value as Orden)}
              >
                <option value="nombre">Nombre A–Z</option>
                <option value="coste">Menor coste</option>
                <option value="potencia">Mayor potencia</option>
              </select>
            </label>
          </div>
          <div
            className={styles.filtrosRoles}
            role="group"
            aria-label="Filtrar equipos por rol"
          >
            {["Todos", ...roles].map((filtro) => (
              <button
                key={filtro}
                type="button"
                className={rolActivo === filtro ? styles.filtroActivo : ""}
                aria-pressed={rolActivo === filtro}
                onClick={() => setRolActivo(filtro)}
              >
                {filtro}
              </button>
            ))}
          </div>

          {equiposVisibles.length === 0 ? (
            <div className={styles.vacio}>
              <h3>
                {equipos.length === 0
                  ? "Aún no tienes equipos guardados"
                  : "No hay equipos con esos filtros"}
              </h3>
              <p>
                {equipos.length === 0
                  ? "Crea un escuadrón con los héroes de la API y lo podrás reutilizar en cualquier formación."
                  : "Prueba otra búsqueda o cambia el rol."}
              </p>
              {equipos.length === 0 && (
                <button
                  className="boton-primario"
                  type="button"
                  onClick={() => cambiarVista("crear")}
                >
                  Crear mi primer equipo
                </button>
              )}
            </div>
          ) : (
            <div className={styles.listaEquipos}>
              {equiposVisibles.map((equipo) => {
                const heroePortada = equipo.integrantes
                  .map((id) => heroes.find((heroe) => heroe.id === id))
                  .find((heroe): heroe is Heroe => Boolean(heroe));
                return (
                  <article className={styles.tarjetaEquipo} key={equipo.id}>
                    <div className={styles.portadaEquipo}>
                      {heroePortada ? (
                        <div className={styles.retratoEquipo}>
                          <RetratoHeroe
                            arte={heroePortada.arte}
                            nombre={heroePortada.nombre}
                            cuerpoCompleto
                            sizes="(max-width: 700px) 60vw, 180px"
                          />
                        </div>
                      ) : (
                        <span className={styles.portadaVacia}>
                          Retrato no disponible
                        </span>
                      )}
                    </div>
                    <div className={styles.datosEquipo}>
                      <p className={styles.etiquetaEquipo}>
                        Escuadrón · {equipo.integrantes.length} unidades
                      </p>
                      <h3 className={styles.nombreEquipoCard}>
                        {equipo.nombre}
                      </h3>
                      <ul className={styles.integrantesEquipo}>
                        {equipo.integrantes.map((id) => {
                          const heroe = heroes.find((item) => item.id === id);
                          return (
                            <li key={id}>{heroe?.nombre ?? "Héroe " + id}</li>
                          );
                        })}
                      </ul>
                      <dl className={styles.metricasEquipo}>
                        <div>
                          <dt>Coste</dt>
                          <dd>{equipo.coste} cr.</dd>
                        </div>
                        <div>
                          <dt>Potencia</dt>
                          <dd>{equipo.potencia}</dd>
                        </div>
                        <div>
                          <dt>Integrantes</dt>
                          <dd>{equipo.integrantes.length}</dd>
                        </div>
                      </dl>
                      <div className={styles.rolesEquipo}>
                        <span>Roles</span>
                        {equipo.roles.map((rol) => (
                          <span className={styles.rolEquipo} key={rol}>
                            {rol}
                          </span>
                        ))}
                      </div>
                      <details className={styles.accionesCard}>
                        <summary>Administrar equipo</summary>
                        <label>
                          Nombre del equipo
                          <input
                            value={nombresEditados[equipo.id] ?? equipo.nombre}
                            onChange={(evento) =>
                              setNombresEditados((actuales) => ({
                                ...actuales,
                                [equipo.id]: evento.target.value,
                              }))
                            }
                          />
                        </label>
                        <div className={styles.botonesAccion}>
                          <button
                            type="button"
                            disabled={busy !== ""}
                            onClick={() =>
                              void ejecutarAccion(
                                "patch-equipo-" + equipo.id,
                                "Nombre actualizado.",
                                () =>
                                  actualizarEquipo(sesion.token, equipo.id, {
                                    nombre: (
                                      nombresEditados[equipo.id] ??
                                      equipo.nombre
                                    ).trim(),
                                  }),
                              )
                            }
                          >
                            Guardar nombre (PATCH)
                          </button>
                          <button
                            type="button"
                            disabled={busy !== ""}
                            onClick={() =>
                              void ejecutarAccion(
                                "put-equipo-" + equipo.id,
                                "Equipo reemplazado.",
                                () =>
                                  reemplazarEquipo(sesion.token, equipo.id, {
                                    nombre: (
                                      nombresEditados[equipo.id] ??
                                      equipo.nombre
                                    ).trim(),
                                    integrantes: equipo.integrantes,
                                  }),
                              )
                            }
                          >
                            Reemplazar (PUT)
                          </button>
                          <button
                            type="button"
                            disabled={busy !== ""}
                            onClick={() => void consultarEquipo(equipo.id)}
                          >
                            {busy === "equipo-" + equipo.id
                              ? "Consultando…"
                              : "Consultar"}
                          </button>
                          {equipoPorBorrar === equipo.id ? (
                            <>
                              <span role="status">¿Eliminar este equipo?</span>
                              <button
                                type="button"
                                className={styles.botonPeligro}
                                disabled={busy !== ""}
                                onClick={() =>
                                  void ejecutarAccion(
                                    "delete-equipo-" + equipo.id,
                                    "Equipo eliminado.",
                                    () =>
                                      eliminarEquipo(sesion.token, equipo.id),
                                  ).then(() => setEquipoPorBorrar(null))
                                }
                              >
                                Confirmar eliminación
                              </button>
                              <button
                                type="button"
                                onClick={() => setEquipoPorBorrar(null)}
                              >
                                Cancelar
                              </button>
                            </>
                          ) : (
                            <button
                              type="button"
                              className={styles.botonPeligro}
                              onClick={() => setEquipoPorBorrar(equipo.id)}
                            >
                              Eliminar
                            </button>
                          )}
                        </div>
                        {equipoConsultado?.id === equipo.id && (
                          <div
                            className={styles.resultadoConsulta}
                            role="status"
                          >
                            <h4>Respuesta consultada</h4>
                            <p>
                              {equipoConsultado.nombre} ·{" "}
                              {equipoConsultado.integrantes.length} héroes ·{" "}
                              {equipoConsultado.coste} créditos
                            </p>
                          </div>
                        )}
                      </details>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </section>
      ) : (
        <section
          className={styles.seccionAsignaciones}
          aria-labelledby="titulo-asignaciones"
        >
          <header className={styles.encabezadoSeccion}>
            <div>
              <p className="kicker">Operaciones activas</p>
              <h2 id="titulo-asignaciones">Asignaciones</h2>
              <p>Una asignación vincula uno de tus equipos con una misión.</p>
            </div>
          </header>
          <form
            className={styles.formAsignacion}
            onSubmit={(evento) => void crearVinculo(evento)}
          >
            <h3>Asignar un equipo guardado</h3>
            <div className={styles.camposAsignacion}>
              <label>
                Equipo
                <select
                  required
                  value={equipoParaAsignar}
                  onChange={(evento) =>
                    setEquipoParaAsignar(evento.target.value)
                  }
                >
                  <option value="">Selecciona un equipo</option>
                  {equipos.map((equipo) => (
                    <option value={equipo.id} key={equipo.id}>
                      {equipo.nombre}
                    </option>
                  ))}
                </select>
              </label>
              <label>
                Misión
                <select
                  required
                  value={misionParaAsignar}
                  onChange={(evento) =>
                    setMisionParaAsignar(evento.target.value)
                  }
                >
                  <option value="">Selecciona una misión</option>
                  {misiones.map((mision) => (
                    <option value={mision.id} key={mision.id}>
                      {mision.nombre}
                    </option>
                  ))}
                </select>
              </label>
            </div>
            <button
              className="boton-primario"
              type="submit"
              disabled={
                busy !== "" || equipos.length === 0 || misiones.length === 0
              }
            >
              {busy === "crear-asignacion" ? "Asignando…" : "Crear asignación"}
            </button>
          </form>

          {asignaciones.length === 0 ? (
            <p className={styles.vacio} role="status">
              Todavía no hay equipos asignados a misiones.
            </p>
          ) : (
            <div className={styles.listaAsignaciones}>
              {asignaciones.map((asignacion) => {
                const equipo = equipos.find(
                  (item) => item.id === asignacion.equipoId,
                );
                const mision = misiones.find(
                  (item) => item.id === asignacion.misionId,
                );
                return (
                  <article
                    className={styles.tarjetaAsignacion}
                    key={asignacion.id}
                  >
                    <div className={styles.datosAsignacion}>
                      <p className={styles.etiquetaEquipo}>
                        Operación · asignación {asignacion.id}
                      </p>
                      <h3>
                        {mision?.nombre ?? "Misión " + asignacion.misionId}
                      </h3>
                      <p>
                        Equipo:{" "}
                        <strong>
                          {equipo?.nombre ?? "Equipo " + asignacion.equipoId}
                        </strong>
                      </p>
                      <p>
                        {equipo
                          ? equipo.integrantes.length +
                            " héroes · " +
                            equipo.potencia +
                            " potencia"
                          : "Los datos del equipo no están disponibles."}
                      </p>
                      <details className={styles.accionesAsignacion}>
                        <summary>Administrar asignación</summary>
                        <label>
                          Misión
                          <select
                            value={
                              misionEditada[asignacion.id] ??
                              String(asignacion.misionId)
                            }
                            onChange={(evento) =>
                              setMisionEditada((actuales) => ({
                                ...actuales,
                                [asignacion.id]: evento.target.value,
                              }))
                            }
                          >
                            {misiones.map((item) => (
                              <option value={item.id} key={item.id}>
                                {item.nombre}
                              </option>
                            ))}
                          </select>
                        </label>
                        <div className={styles.botonesAccion}>
                          <button
                            type="button"
                            disabled={busy !== ""}
                            onClick={() =>
                              void guardarMisionAsignacion(asignacion, "patch")
                            }
                          >
                            Cambiar misión (PATCH)
                          </button>
                          <button
                            type="button"
                            disabled={busy !== ""}
                            onClick={() =>
                              void guardarMisionAsignacion(asignacion, "put")
                            }
                          >
                            Reemplazar (PUT)
                          </button>
                          <button
                            type="button"
                            disabled={busy !== ""}
                            onClick={() =>
                              void consultarAsignacion(asignacion.id)
                            }
                          >
                            {busy === "asignacion-" + asignacion.id
                              ? "Consultando…"
                              : "Consultar"}
                          </button>
                          {asignacionPorBorrar === asignacion.id ? (
                            <>
                              <span role="status">
                                ¿Eliminar esta asignación?
                              </span>
                              <button
                                type="button"
                                className={styles.botonPeligro}
                                disabled={busy !== ""}
                                onClick={() =>
                                  void ejecutarAccion(
                                    "delete-asignacion-" + asignacion.id,
                                    "Asignación eliminada.",
                                    () =>
                                      eliminarAsignacion(
                                        sesion.token,
                                        asignacion.id,
                                      ),
                                  ).then(() => setAsignacionPorBorrar(null))
                                }
                              >
                                Confirmar eliminación
                              </button>
                              <button
                                type="button"
                                onClick={() => setAsignacionPorBorrar(null)}
                              >
                                Cancelar
                              </button>
                            </>
                          ) : (
                            <button
                              type="button"
                              className={styles.botonPeligro}
                              onClick={() =>
                                setAsignacionPorBorrar(asignacion.id)
                              }
                            >
                              Eliminar
                            </button>
                          )}
                        </div>
                        {asignacionConsultada?.id === asignacion.id && (
                          <div
                            className={styles.resultadoConsulta}
                            role="status"
                          >
                            <h4>Respuesta consultada</h4>
                            <p>
                              Equipo {asignacionConsultada.equipoId} · Misión{" "}
                              {asignacionConsultada.misionId}
                            </p>
                          </div>
                        )}
                      </details>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </section>
      )}
    </section>
  );
}
