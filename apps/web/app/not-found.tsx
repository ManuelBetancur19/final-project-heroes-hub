import Link from "next/link";

// Vista general para las rutas que no existen.
export default function NotFound() {
  return (
    <main className="pagina">
      <h1>Página no encontrada</h1>
      <p>Revisa la dirección o vuelve al catálogo de héroes.</p>
      <Link href="/catalogo">Ir al catálogo</Link>
    </main>
  );
}
