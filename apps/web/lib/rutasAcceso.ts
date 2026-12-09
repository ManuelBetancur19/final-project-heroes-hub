// El destino tras el login solo admite rutas internas conocidas; evita open redirects.
export function normalizarDestinoAcceso(valor: unknown): string {
  if (typeof valor !== "string") return "/equipos";
  if (valor === "/equipos" || valor === "/coordinacion") return valor;
  if (/^\/formacion\/[1-9]\d*$/.test(valor)) return valor;
  return "/equipos";
}
