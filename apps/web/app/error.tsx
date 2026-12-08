"use client";

// Next.js pasa el error y la acción para volver a intentar renderizar la ruta.
type Props = {
  error: Error & { digest?: string };
  reset: () => void;
};

export default function ErrorPage({ error, reset }: Props) {
  return (
    <main className="pagina" role="alert">
      <h1>Ocurrió un error</h1>
      <p>{error.message || "No pudimos mostrar esta página."}</p>
      <button type="button" onClick={reset}>
        Reintentar
      </button>
    </main>
  );
}
