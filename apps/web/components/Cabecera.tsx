"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";
import { cerrarSesion } from "../lib/autenticacion";
import { useSesion } from "../context/sesion";
import { useEquipo } from "../context/equipo";
import styles from "./Cabecera.module.css";

const enlaces = [
  { href: "/", texto: "Campaña" },
  { href: "/catalogo", texto: "Catálogo" },
  { href: "/equipos", texto: "Mis equipos" },
];

// Muestra la navegación y permite cerrar la sesión de la API.
export function Cabecera() {
  const ruta = usePathname();
  const router = useRouter();
  const { sesion, cargandoSesion, limpiarSesion, limpiarSiNoAutorizado } = useSesion();
  const { ids } = useEquipo();
  const [saliendo, setSaliendo] = useState(false);
  const [errorSalida, setErrorSalida] = useState("");
  const actual = (href: string) => (ruta === href ? "page" : undefined);

  async function salir() {
    if (!sesion || saliendo) return;

    setSaliendo(true);
    setErrorSalida("");
    try {
      await cerrarSesion(sesion.token);
      limpiarSesion();
      router.push("/");
      router.refresh();
    } catch (errorRecibido) {
      if (limpiarSiNoAutorizado(errorRecibido)) {
        setErrorSalida("La sesión ya no es válida. Se cerró el acceso.");
      } else {
        // Conserva la sesión para que se pueda reintentar si falla la conexión.
        setErrorSalida(
          errorRecibido instanceof Error
            ? errorRecibido.message
            : "No se pudo cerrar sesión.",
        );
      }
    } finally {
      setSaliendo(false);
    }
  }

  return (
    <header className={styles.cabecera}>
      <div className={styles.interior}>
        <Link
          href="/"
          className={styles.marca}
          aria-label="NEXO Operations Network"
        >
          <span className={styles.nombreMarca}>NEXO</span>
          <span className={styles.submarca}>OPERATIONS NETWORK</span>
        </Link>

        <nav aria-label="Principal" className={styles.navegacion}>
          {enlaces.map((enlace) => (
            <Link
              key={enlace.href}
              href={enlace.href}
              className={styles.enlace}
              aria-current={actual(enlace.href)}
            >
              {enlace.texto}
              {enlace.href === "/equipos" && (
                <span
                  className={styles.contador}
                  aria-label={`${ids.length} héroes`}
                >
                  {ids.length}
                </span>
              )}
            </Link>
          ))}
          {sesion?.usuario.rol === "coordinador" && (
            <Link
              href="/coordinacion"
              className={styles.enlace}
              aria-current={actual("/coordinacion")}
            >
              Coordinación
            </Link>
          )}
          <Link
            href="https://frontend-ucaldas-yanethm.fly.dev/modulo-6/reto-nexo"
            className={`${styles.enlace} ${styles.enlaceReto}`}
            target="_blank"
            rel="noreferrer"
          >
            El reto <span aria-hidden="true">↗</span>
          </Link>
        </nav>

        {cargandoSesion ? (
          <div className={styles.sesion} role="status" aria-live="polite">
            Comprobando sesión…
          </div>
        ) : sesion ? (
          <div className={styles.sesion}>
            <span className={styles.usuario}>{sesion.usuario.usuario}</span>
            <button
              type="button"
              className="boton-primario"
              onClick={() => void salir()}
              disabled={saliendo}
            >
              {saliendo
                ? "Saliendo…"
                : errorSalida
                  ? "Reintentar salida"
                  : "Salir"}
            </button>
          </div>
        ) : (
          <div className={styles.sesion}>
            <Link
              href="/ingresar"
              className={`boton-primario ${styles.botonAcceso}`}
            >
              Ingresar
            </Link>
          </div>
        )}
      </div>

      {errorSalida && (
        <p className={styles.error} role="alert">
          {errorSalida}
        </p>
      )}
    </header>
  );
}
