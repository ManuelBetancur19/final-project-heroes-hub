"use client";

import { useMemo, useState, type FormEvent } from "react";
import type { Heroe } from "../../../packages/dominio/tipos";
import { useEquipo } from "../context/equipo";
import { crearEquipo } from "../lib/operaciones";
import { equipoSchema } from "../lib/formulario";
import { interpretarEquipo, type Equipo } from "../lib/respuestaEquipo";
import { TarjetaHeroe } from "./TarjetaHeroe";
import styles from "./GestionOperaciones.module.css";

type Props = {
  token: string;
  heroes: Heroe[];
  onGuardado: (equipo: Equipo) => void;
  onCancelar: () => void;
};
type Orden = "nombre" | "coste" | "potencia";

// Permite filtrar los héroes y crear un equipo persistido por la API.
export function EditorEquipo({ token, heroes, onGuardado, onCancelar }: Props) {
  const { ids, despachar } = useEquipo();
  const [nombre, setNombre] = useState("");
  const [busqueda, setBusqueda] = useState("");
  const [rol, setRol] = useState("Todos");
  const [orden, setOrden] = useState<Orden>("nombre");
  const [error, setError] = useState("");
  const [guardando, setGuardando] = useState(false);
  const roles = useMemo(
    () => [...new Set(heroes.map((heroe) => heroe.rol))],
    [heroes],
  );

  const heroesVisibles = useMemo(() => {
    const termino = busqueda.trim().toLocaleLowerCase();
    const lista = heroes.filter((heroe) => {
      const coincide =
        !termino ||
        [heroe.nombre, heroe.rol, heroe.poder ?? ""]
          .join(" ")
          .toLocaleLowerCase()
          .includes(termino);
      return coincide && (rol === "Todos" || heroe.rol === rol);
    });
    return lista.sort((a, b) => {
      if (orden === "coste") return a.coste - b.coste;
      if (orden === "potencia") {
        const potenciaA = a.fuerza + a.inteligencia + a.velocidad;
        const potenciaB = b.fuerza + b.inteligencia + b.velocidad;
        return potenciaB - potenciaA;
      }
      return a.nombre.localeCompare(b.nombre, "es");
    });
  }, [busqueda, heroes, orden, rol]);

  async function guardar(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault();
    setError("");
    const validacion = equipoSchema.safeParse({ nombre, integrantes: ids });
    if (!validacion.success) {
      setError(validacion.error.issues[0]?.message ?? "Revisa el equipo.");
      return;
    }

    setGuardando(true);
    try {
      const interpretado = interpretarEquipo(
        await crearEquipo(token, validacion.data),
      );
      if (!interpretado.ok) {
        setError(interpretado.error);
        return;
      }
      onGuardado(interpretado.equipo);
    } catch (errorRecibido) {
      setError(
        errorRecibido instanceof Error
          ? errorRecibido.message
          : "No se pudo guardar el equipo.",
      );
    } finally {
      setGuardando(false);
    }
  }

  return (
    <section
      className={styles.crearEquipo}
      aria-labelledby="titulo-crear-equipo"
    >
      <header className={styles.encabezadoSeccion}>
        <div>
          <p className="kicker">Nuevo escuadrón</p>
          <h2 id="titulo-crear-equipo">Elige a tus héroes</h2>
          <p>
            Selecciona entre dos y cuatro héroes. La selección se guardará en tu
            cuenta.
          </p>
        </div>
        <button
          type="button"
          className={styles.botonSecundario}
          onClick={onCancelar}
        >
          Volver a mis equipos
        </button>
      </header>

      <form className={styles.formCrear} onSubmit={guardar} noValidate>
        <div className={styles.nombreEquipo}>
          <label htmlFor="nombre-nuevo-equipo">Nombre del equipo</label>
          <input
            id="nombre-nuevo-equipo"
            value={nombre}
            onChange={(evento) => setNombre(evento.target.value)}
            minLength={3}
            maxLength={60}
            required
            placeholder="Ej. Centinelas del norte"
          />
        </div>
        <p
          className={styles.contadorSeleccion}
          role="status"
          aria-live="polite"
        >
          {ids.length} de 4 héroes seleccionados
        </p>
        <button
          className="boton-primario"
          type="submit"
          disabled={guardando || ids.length < 2}
        >
          {guardando ? "Guardando equipo…" : "Guardar equipo"}
        </button>
      </form>

      {error && (
        <p className={styles.error} role="alert">
          {error}
        </p>
      )}

      <div className={styles.controlesCatalogo}>
        <label>
          <span>Buscar héroe</span>
          <input
            type="search"
            value={busqueda}
            onChange={(evento) => setBusqueda(evento.target.value)}
            placeholder="Nombre, poder o rol"
          />
        </label>
        <label>
          <span>Ordenar por</span>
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
        aria-label="Filtrar héroes por rol"
      >
        {["Todos", ...roles].map((rolFiltro) => (
          <button
            key={rolFiltro}
            type="button"
            aria-pressed={rol === rolFiltro}
            className={rol === rolFiltro ? styles.filtroActivo : ""}
            onClick={() => setRol(rolFiltro)}
          >
            {rolFiltro}
          </button>
        ))}
      </div>

      {heroes.length === 0 ? (
        <p role="status">Cargando catálogo de héroes…</p>
      ) : heroesVisibles.length === 0 ? (
        <p className={styles.vacio} role="status">
          No hay héroes que coincidan con la búsqueda.
        </p>
      ) : (
        <div className={styles.grillaHeroes}>
          {heroesVisibles.map((heroe) => (
            <TarjetaHeroe key={heroe.id} heroe={heroe} />
          ))}
        </div>
      )}

      {ids.length > 0 && (
        <button
          type="button"
          className={styles.botonSecundario}
          onClick={() => despachar({ tipo: "vaciar" })}
        >
          Limpiar selección
        </button>
      )}
    </section>
  );
}
