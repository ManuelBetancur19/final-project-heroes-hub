"use client";

import { useEffect, type ReactNode } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useSesion } from "../context/sesion";

type Props = {
  returnTo: string;
  rol?: "coordinador";
  children: ReactNode;
};

// Protege vistas privadas en el cliente; las escrituras siguen validadas por la API con Bearer.
export function ProteccionSesion({ returnTo, rol, children }: Props) {
  const router = useRouter();
  const { sesion, cargandoSesion } = useSesion();
  const destino = `/ingresar?returnTo=${encodeURIComponent(returnTo)}`;

  useEffect(() => {
    if (!cargandoSesion && !sesion) router.replace(destino);
  }, [cargandoSesion, destino, router, sesion]);

  if (cargandoSesion) {
    return <p role="status" aria-live="polite">Restaurando tu sesión…</p>;
  }

  if (!sesion) {
    return (
      <section role="status" aria-live="polite">
        <h1>Inicia sesión para continuar</h1>
        <p>La sesión se necesita para consultar y modificar tus recursos.</p>
        <Link className="boton-primario" href={destino}>
          Ir a ingresar
        </Link>
      </section>
    );
  }

  if (rol && sesion.usuario.rol !== rol) {
    return (
      <section role="alert">
        <h1>Acceso denegado</h1>
        <p>Esta vista requiere una cuenta coordinadora.</p>
        <Link href="/">Volver a la campaña</Link>
      </section>
    );
  }

  return children;
}
