import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

// GET /api/reportes/ingresos-por-medico?desde=&hasta=&medicoId=
export async function GET(req: Request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session) return NextResponse.json({ error: "No autorizado" }, { status: 401 });
    const rol = (session.user as any).rol;
    if (!["PERSONAL", "ADMIN"].includes(rol)) return NextResponse.json({ error: "No autorizado" }, { status: 403 });

    const { searchParams } = new URL(req.url);
    const desde = searchParams.get("desde");
    const hasta = searchParams.get("hasta");
    const medicoId = searchParams.get("medicoId");

    const pagos = await prisma.pago.findMany({
      where: {
        estado: { not: "ANULADA" },
        medicoId: medicoId || undefined,
        fecha: {
          gte: desde ? new Date(desde) : undefined,
          lte: hasta ? new Date(hasta + "T23:59:59") : undefined,
        },
      },
      include: { medico: { include: { usuario: { select: { nombre: true } } } } },
    });

    // Agrupa por médico
    const porMedico: Record<string, { medicoId: string; nombre: string; totalFacturado: number; totalCobrado: number; cantidadFacturas: number }> = {};

    for (const p of pagos) {
      const key = p.medicoId || "sin-asignar";
      const nombre = p.medico?.usuario.nombre || "Sin médico asignado";
      if (!porMedico[key]) {
        porMedico[key] = { medicoId: key, nombre, totalFacturado: 0, totalCobrado: 0, cantidadFacturas: 0 };
      }
      porMedico[key].totalFacturado += Number(p.total);
      porMedico[key].totalCobrado += p.estado === "PAGADA" ? Number(p.total) : 0;
      porMedico[key].cantidadFacturas += 1;
    }

    const resultado = Object.values(porMedico).sort((a, b) => b.totalFacturado - a.totalFacturado);

    return NextResponse.json(resultado);
  } catch (err: any) {
    console.error("Error en reporte por médico:", err);
    return NextResponse.json({ error: "Error al generar el reporte" }, { status: 500 });
  }
}
