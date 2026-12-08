"use client";

import Link from "next/link";
import { useState, type FormEvent } from "react";
import type { Heroe } from "../../../packages/dominio/tipos";
import { useEquipo } from "../context/equipo";
import { useSesion } from "../context/sesion";
import { crearEquipo, listarEquipos } from "../lib/operaciones";

type Props = { misionId: number; heroes: Heroe[] };

// Permite revisar los integrantes y guardar el equipo con la sesión activa.
export function PanelEquipo({ misionId, heroes }: Props) {
  const { ids, despachar } = useEquipo();
  const { sesion, limpiarSiNoAutorizado } = useSesion();
  const [nombre, setNombre] = useState("");
  const [guardando, setGuardando] = useState(false);
  const [error, setError] = useState("");
  const [resultado, setResultado] = useState<unknown>(null);
  const [equiposActualizados, setEquiposActualizados] = useState<unknown[] | null>(null);

  const integrantes = heroes.filter((heroe) => ids.includes(heroe.id));

  async function guardar(datos: { nombre: string; integrantes: number[] }) {
    if (!sesion) return;

    setGuardando(true);
    setError("");
    setResultado(null);

    try {
      const respuesta = await crearEquipo(sesion.token, datos);
      setResultado(respuesta);
      try {
        // Confirma el cambio consultando nuevamente los equipos guardados.
        setEquiposActualizados(await listarEquipos(sesion.token));
      } catch (errorConsulta) {
        limpiarSiNoAutorizado(errorConsulta);
        setError(
          `El equipo se creó, pero no se pudo actualizar la lista: ${errorConsulta instanceof Error ? errorConsulta.message : "error de consulta"}`,
        );
      }
    } catch (errorRecibido) {
      // El servicio conserva el mensaje que entrega la API.
      limpiarSiNoAutorizado(errorRecibido);
      setError(errorRecibido instanceof Error ? errorRecibido.message : "No se pudo guardar el equipo.");
    } finally {
      setGuardando(false);
    }
  }

  function enviar(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault();
    void guardar({ nombre: nombre.trim(), integrantes: ids });
  }

  return (
    <aside className="panel-equipo" aria-label="Tu equipo">
      <p className="kicker">Misión {misionId} · {ids.length} de 4 héroes</p>
      <h2>Tu equipo</h2>

      {integrantes.length === 0 ? (
        <p>Recluta héroes para formar tu equipo.</p>
      ) : (
        <ul>
          {integrantes.map((heroe) => (
            <li key={heroe.id}>
              {heroe.nombre}{" "}
              <button
                type="button"
                onClick={() => despachar({ tipo: "retirar", id: heroe.id })}
                aria-label={`Retirar a ${heroe.nombre}`}
              >
                Retirar
              </button>
            </li>
          ))}
        </ul>
      )}

      {ids.length > 0 && (
        <button type="button" onClick={() => despachar({ tipo: "vaciar" })}>
          Vaciar equipo
        </button>
      )}

      <form onSubmit={enviar}>
        <label htmlFor="nombre-equipo">Nombre del equipo</label>
        <input
          id="nombre-equipo"
          name="nombre"
          value={nombre}
          onChange={(evento) => setNombre(evento.target.value)}
          required
          minLength={2}
          maxLength={60}
        />

        {!sesion && (
          <p role="status">
            Inicia sesión para guardar el equipo. <Link href="/ingresar">Ir a ingresar</Link>
          </p>
        )}

        {error && <p role="alert">{error}</p>}
        {resultado !== null && (
          <div role="status">
            <p>El equipo se guardó. Respuesta de la API:</p>
            <pre>{JSON.stringify(resultado, null, 2)}</pre>
          </div>
        )}
        {equiposActualizados !== null && (
          <div>
            <p>Lista de equipos actualizada desde la API:</p>
            <pre>{JSON.stringify(equiposActualizados, null, 2)}</pre>
          </div>
        )}

        <button
          type="submit"
          disabled={!sesion || ids.length === 0 || guardando}
        >
          {guardando ? "Guardando equipo…" : "Guardar equipo"}
        </button>
        {error && sesion && ids.length > 0 && (
          <button
            type="button"
            disabled={guardando}
            onClick={() => void guardar({ nombre: nombre.trim(), integrantes: ids })}
          >
            Reintentar
          </button>
        )}
      </form>
    </aside>
  );
}
