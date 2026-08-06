import { NextResponse } from "next/server";

// Usa dolarapi.com — API pública, gratuita, de código abierto, sin necesidad de key.
// Trae la tasa oficial del Banco Central de Venezuela (BCV).
let cache: { tasa: number; fecha: string; obtenidaEn: number } | null = null;
const CACHE_MS = 5 * 60 * 1000; // 5 minutos

export async function GET() {
  try {
    if (cache && Date.now() - cache.obtenidaEn < CACHE_MS) {
      return NextResponse.json({ tasa: cache.tasa, fecha: cache.fecha, fuente: "BCV (caché)" });
    }

    const res = await fetch("https://ve.dolarapi.com/v1/dolares/oficial", {
      next: { revalidate: 300 },
    });

    if (!res.ok) throw new Error("No se pudo consultar la tasa");

    const data = await res.json();
    const tasa = data.promedio || data.venta || data.compra;

    if (!tasa) throw new Error("Respuesta inesperada del servicio de tasa");

    cache = { tasa, fecha: data.fechaActualizacion, obtenidaEn: Date.now() };

    return NextResponse.json({ tasa, fecha: data.fechaActualizacion, fuente: "BCV" });
  } catch (err: any) {
    console.error("Error al obtener tasa de cambio:", err);
    // Si falla el servicio externo, devolvemos la última tasa en caché aunque esté vencida,
    // para no dejar el formulario sin ningún valor de referencia.
    if (cache) {
      return NextResponse.json({ tasa: cache.tasa, fecha: cache.fecha, fuente: "BCV (última conocida)" });
    }
    return NextResponse.json({ error: "No se pudo obtener la tasa de cambio en este momento" }, { status: 503 });
  }
}
