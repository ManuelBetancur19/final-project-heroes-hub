import Link from "next/link";

// Vista 404 específica para IDs de héroe inválidos o inexistentes.
export default function HeroeNotFound() {
  return (
    <main className="pagina">
      <h1>Héroe no encontrado</h1>
      <p>El identificador no corresponde a un héroe disponible.</p>
      <Link href="/catalogo">Volver al catálogo</Link>
    </main>
  );
}
