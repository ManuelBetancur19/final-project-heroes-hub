// Informa mientras Next.js prepara los datos de una página.
export default function Loading() {
  return (
    <main className="pagina">
      <p role="status" aria-live="polite">
        Cargando página…
      </p>
    </main>
  );
}
