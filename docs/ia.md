# Registro de uso de IA

Los prompts siguientes están resumidos de las conversaciones de trabajo. No se compartieron credenciales ni datos personales. Revisé las sugerencias y ejecuté las comprobaciones indicadas antes de integrarlas.

## Uso 1 · Normalización de IDs

Prompt: completar `normalizarIds(valor)` según el contrato del paso y explicar qué incumple `valor.map(Number).filter(Boolean)`.

Fragmento recibido:

```ts
if (!Array.isArray(valor)) return [];

const idsValidos: number[] = [];
const idsVistos = new Set<number>();

for (const id of valor) {
  if (
    typeof id !== "number" ||
    !Number.isInteger(id) ||
    id <= 0 ||
    idsVistos.has(id)
  ) continue;

  idsVistos.add(id);
  idsValidos.push(id);
}
```

Revisión humana: confirmé que la función no convierte strings ni booleanos, descarta cero, negativos, decimales y valores no finitos, mantiene el orden y construye un resultado nuevo sin mutar la entrada. La conecté a la lectura de la selección guardada en `localStorage`; el formulario conserva su propia validación.

Prueba: el editor del taller mostró «Pruebas superadas» en tres grupos. En local, `npx vitest run` pasó 8 pruebas y `npm run typecheck` terminó sin errores.

## Uso 2 · Carga asíncrona del catálogo

Prompt: ayudar a conectar `cargarJSON` con el hook del catálogo, incluyendo cancelación con `AbortController`, validación con Zod, estados de carga y reintento.

Fragmento recibido:

```ts
cargarJSON<unknown>(url, controller.signal)
  .then((datos) => {
    const resultado = catalogoSchema.safeParse(datos);
    if (!resultado.success) throw new Error("Catálogo inválido");
    setHeroes(resultado.data.heroes);
  });
```

Revisión humana: mantuve `unknown` para no tratar el JSON como confiable solo por el genérico de TypeScript. La respuesta se valida en ejecución con Zod antes de guardarla; la limpieza del efecto cancela la petición al salir de la vista.

Prueba: las pruebas del paso de `cargarJSON` y la integración del catálogo fueron reportadas como correctas en la plataforma y en el navegador.

## Uso 3 · Operaciones GraphQL

Prompt: implementar una consulta de misión y la mutación autenticada para asignar un equipo; manejar errores GraphQL incluso si HTTP responde 200.

Fragmento recibido:

```ts
fetch(API_GRAPHQL, {
  method: "POST",
  headers: {
    "Content-Type": "application/json",
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  },
  body: JSON.stringify({ query, variables }),
});
```

Revisión humana: confirmé que la consulta envía variables, que solo la mutación autenticada lleva el token, y que las respuestas con `errors` se muestran como error en lugar de tratarse como éxito. No agregué resolvers ni un backend.

Prueba: la integración de consulta y asignación fue comprobada en la aplicación y `npx tsc --noEmit` terminó correctamente, según la comprobación del proyecto registrada en `docs/evidencias.md`.

## Sugerencia rechazada

Propuesta: `valor.map(Number).filter(Boolean)`.

Motivo: `Number` convierte valores que el contrato exige rechazar; por ejemplo, convierte `"2"` en `2` y `true` en `1`. `filter(Boolean)` elimina cero, pero deja pasar negativos, decimales y duplicados. La propuesta tampoco verifica que el valor recibido sea un arreglo. Se reemplazó por validación explícita con `Array.isArray`, `typeof`, `Number.isInteger` y `Set`.
