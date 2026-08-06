import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session) return NextResponse.json({ error: "No autorizado" }, { status: 401 });
    const rol = (session.user as any).rol;
    if (!["PERSONAL", "ADMIN"].includes(rol)) return NextResponse.json({ error: "No autorizado" }, { status: 403 });

    const { searchParams } = new URL(req.url);
    const desde = searchParams.get("desde");
    const hasta = searchParams.get("hasta");
    const estado = searchParams.get("estado");
    const soloDeudas = searchParams.get("deudas") === "1";

    const pagos = await prisma.pago.findMany({
      where: {
        fecha: {
          gte: desde ? new Date(desde) : undefined,
          lte: hasta ? new Date(hasta + "T23:59:59") : undefined,
        },
        estado: soloDeudas ? { in: ["PENDIENTE", "PARCIAL"] } : ((estado as any) || undefined),
      },
      orderBy: soloDeudas ? { fechaRecordatorio: "asc" } : { fecha: "desc" },
      include: {
        paciente: { select: { nombreCompleto: true, cedula: true, email: true, telefono: true } },
        abonos: { orderBy: { fecha: "desc" } },
      },
    });

    return NextResponse.json(pagos);
  } catch (err: any) {
    return NextResponse.json({ error: "Error al cargar pagos" }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session) return NextResponse.json({ error: "No autorizado" }, { status: 401 });
    const rol = (session.user as any).rol;
    if (!["PERSONAL", "ADMIN"].includes(rol)) return NextResponse.json({ error: "No autorizado" }, { status: 403 });

    const body = await req.json();
    const { pacienteId, lineas, descuento = 0, iva = 0, metodo, abonoInicial = 0, fechaRecordatorio, notas, tasaCambio } = body;

    if (!pacienteId || !lineas?.length || !metodo) {
      return NextResponse.json({ error: "Paciente, líneas de factura y método son obligatorios" }, { status: 400 });
    }

    const subtotal = lineas.reduce((acc: number, l: any) => acc + (l.cantidad * l.precioUnit), 0);
    const descuentoNum = Number(descuento);
    const ivaNum = Number(iva);
    const baseIva = subtotal - descuentoNum;
    const ivaMonro = +(baseIva * ivaNum / 100).toFixed(2);
    const total = +(baseIva + ivaMonro).toFixed(2);
    const concepto = lineas.map((l: any) => l.descripcion).join(", ");
    const abonoInicialNum = Math.max(0, Number(abonoInicial) || 0);

    // Estado inicial según cuánto se abonó de una vez
    let estado: "PENDIENTE" | "PARCIAL" | "PAGADA" = "PENDIENTE";
    if (abonoInicialNum >= total - 0.01) estado = "PAGADA";
    else if (abonoInicialNum > 0) estado = "PARCIAL";

    const ultima = await prisma.pago.findFirst({ orderBy: { numeroFactura: "desc" }, select: { numeroFactura: true } });
    const ultimoNum = ultima ? parseInt(ultima.numeroFactura.replace("F-", ""), 10) : 0;
    const numeroFactura = `F-${String(ultimoNum + 1).padStart(4, "0")}`;

    const pago = await prisma.pago.create({
      data: {
        numeroFactura, pacienteId, lineas, estado,
        subtotal, descuento: descuentoNum, iva: ivaNum, ivaMonro, total,
        monto: total, concepto, metodo, notas: notas || null,
        tasaCambio: tasaCambio ? Number(tasaCambio) : null,
        fechaRecordatorio: fechaRecordatorio ? new Date(fechaRecordatorio) : null,
        abonos: abonoInicialNum > 0 ? { create: [{ monto: abonoInicialNum, metodo, notas: "Abono inicial al crear la factura" }] } : undefined,
      },
      include: {
        paciente: { select: { nombreCompleto: true, cedula: true, email: true, telefono: true } },
        abonos: true,
      },
    });

    return NextResponse.json(pago, { status: 201 });
  } catch (err: any) {
    console.error("Error pago:", err);
    return NextResponse.json({ error: "Error al registrar la factura. Intenta de nuevo." }, { status: 500 });
  }
}
