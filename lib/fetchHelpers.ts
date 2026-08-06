// Lee el mensaje de error de una respuesta HTTP de forma segura.
// Si el servidor no devolvió JSON válido (ej. se cayó la conexión a la base de datos
// a mitad del proceso), esto evita que la app se rompa y en vez de eso muestra
// un mensaje genérico y entendible.
export async function leerError(res: Response, mensajePorDefecto: string): Promise<string> {
  try {
    const data = await res.json();
    return data?.error || mensajePorDefecto;
  } catch {
    return `${mensajePorDefecto} (código ${res.status}). Si el problema sigue, recarga la página e intenta de nuevo.`;
  }
}
