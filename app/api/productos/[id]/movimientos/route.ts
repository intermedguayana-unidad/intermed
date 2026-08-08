import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

// POST /api/productos/:id/movimientos — registra entrada, salida o ajuste de inventario
export async function POST(req: Request, { params }: { params: { id: string } }) {
  try {
    const session = await getServerSession(authOptions);
    if (!session) return NextResponse.json({ error: "No autorizado" }, { status: 401 });
    const rol = (session.user as any).rol;
    if (!["PERSONAL", "ADMIN", "MEDICO", "ESTETICISTA"].includes(rol)) {
      return NextResponse.json({ error: "No autorizado" }, { status: 403 });
    }

    const body = await req.json();
    const { tipo, cantidad, motivo } = body;

    if (!tipo || !cantidad || cantidad <= 0) {
      return NextResponse.json({ error: "Tipo y cantidad (mayor a 0) son obligatorios" }, { status: 400 });
    }

    const producto = await prisma.producto.findUnique({ where: { id: params.id } });
    if (!producto) return NextResponse.json({ error: "Producto no encontrado" }, { status: 404 });

    let nuevoStock = producto.stockActual;
    if (tipo === "ENTRADA") nuevoStock += Number(cantidad);
    else if (tipo === "SALIDA") nuevoStock -= Number(cantidad);
    else if (tipo === "AJUSTE") nuevoStock = Number(cantidad); // en ajuste, "cantidad" es el nuevo total

    if (nuevoStock < 0) {
      return NextResponse.json({ error: `No hay suficiente stock. Disponible: ${producto.stockActual}` }, { status: 400 });
    }

    const [movimiento] = await prisma.$transaction([
      prisma.movimientoStock.create({
        data: {
          productoId: params.id,
          tipo,
          cantidad: tipo === "AJUSTE" ? Math.abs(Number(cantidad) - producto.stockActual) : Number(cantidad),
          motivo: motivo || null,
          registradoPor: (session.user as any).name || null,
        },
      }),
      prisma.producto.update({ where: { id: params.id }, data: { stockActual: nuevoStock } }),
    ]);

    return NextResponse.json({ ok: true, stockActual: nuevoStock, movimiento }, { status: 201 });
  } catch (err: any) {
    console.error("Error al registrar movimiento de stock:", err);
    return NextResponse.json({ error: "Error al registrar el movimiento" }, { status: 500 });
  }
}

// GET /api/productos/:id/movimientos — historial de movimientos de un producto
export async function GET(req: Request, { params }: { params: { id: string } }) {
  try {
    const session = await getServerSession(authOptions);
    if (!session) return NextResponse.json({ error: "No autorizado" }, { status: 401 });

    const movimientos = await prisma.movimientoStock.findMany({
      where: { productoId: params.id },
      orderBy: { fecha: "desc" },
      take: 50,
    });

    return NextResponse.json(movimientos);
  } catch (err: any) {
    return NextResponse.json({ error: "Error al cargar movimientos" }, { status: 500 });
  }
}
