import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

// POST /api/pagos/:id/abonos — registrar un abono contra una factura
export const dynamic = "force-dynamic";

export async function POST(req: Request, { params }: { params: { id: string } }) {
  try {
    const session = await getServerSession(authOptions);
    if (!session) return NextResponse.json({ error: "No autorizado" }, { status: 401 });
    const rol = (session.user as any).rol;
    if (!["PERSONAL", "ADMIN"].includes(rol)) return NextResponse.json({ error: "No autorizado" }, { status: 403 });

    const body = await req.json();
    const { monto, metodo, notas } = body;

    if (!monto || monto <= 0 || !metodo) {
      return NextResponse.json({ error: "Monto y método son obligatorios" }, { status: 400 });
    }

    const factura = await prisma.pago.findUnique({
      where: { id: params.id },
      include: { abonos: true },
    });
    if (!factura) return NextResponse.json({ error: "Factura no encontrada" }, { status: 404 });
    if (factura.estado === "ANULADA") {
      return NextResponse.json({ error: "No se pueden registrar abonos en una factura anulada" }, { status: 400 });
    }

    const totalAbonadoActual = factura.abonos.reduce((acc, a) => acc + Number(a.monto), 0);
    const total = Number(factura.total);
    const saldoActual = total - totalAbonadoActual;

    if (monto > saldoActual + 0.01) {
      return NextResponse.json(
        { error: `El abono ($${monto.toFixed(2)}) es mayor que el saldo pendiente ($${saldoActual.toFixed(2)})` },
        { status: 400 }
      );
    }

    const abono = await prisma.abono.create({
      data: { pagoId: params.id, monto, metodo, notas: notas || null },
    });

    const nuevoTotalAbonado = totalAbonadoActual + Number(monto);
    const nuevoEstado = nuevoTotalAbonado >= total - 0.01 ? "PAGADA" : "PARCIAL";

    await prisma.pago.update({
      where: { id: params.id },
      data: { estado: nuevoEstado },
    });

    return NextResponse.json({ abono, nuevoEstado, saldoPendiente: Math.max(0, total - nuevoTotalAbonado) }, { status: 201 });
  } catch (err: any) {
    console.error("Error al registrar abono:", err);
    return NextResponse.json({ error: "Error al registrar el abono. Intenta de nuevo." }, { status: 500 });
  }
}
