"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";
import { cerrarSesion } from "../lib/autenticacion";
import { useSesion } from "../context/sesion";

const enlaces = [
  { href: "/", texto: "Campaña" },
  { href: "/catalogo", texto: "Catálogo" },
  { href: "/equipos", texto: "Mis equipos" },
];

// Muestra la navegación y permite cerrar la sesión de la API.
export function Cabecera() {
  const ruta = usePathname();
  const router = useRouter();
  const { sesion, limpiarSesion, limpiarSiNoAutorizado } = useSesion();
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
    <header className="cabecera-app">
      <Link href="/" className="marca">
        NEXO
      </Link>
      <nav aria-label="Principal">
        {enlaces.map((enlace) => (
          <Link
            key={enlace.href}
            href={enlace.href}
            aria-current={actual(enlace.href)}
          >
            {enlace.texto}
          </Link>
        ))}
        {sesion?.usuario.rol === "coordinador" && (
          <Link href="/coordinacion" aria-current={actual("/coordinacion")}>
            Coordinación
          </Link>
        )}
      </nav>

      {sesion ? (
        <div className="sesion-app">
          <span>{sesion.usuario.usuario}</span>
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
        <Link href="/ingresar" className="boton-primario">
          Ingresar
        </Link>
      )}

      {errorSalida && <p role="alert">{errorSalida}</p>}
    </header>
  );
}
