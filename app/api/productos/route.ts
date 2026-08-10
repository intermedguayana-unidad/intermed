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
    if (!["PERSONAL", "ADMIN", "MEDICO", "ESTETICISTA"].includes(rol)) {
      return NextResponse.json({ error: "No autorizado" }, { status: 403 });
    }

    const { searchParams } = new URL(req.url);
    const categoria = searchParams.get("categoria");
    const soloActivos = searchParams.get("activos") !== "false";

    const productos = await prisma.producto.findMany({
      where: {
        categoria: (categoria as any) || undefined,
        activo: soloActivos ? true : undefined,
      },
      orderBy: { nombre: "asc" },
    });

    return NextResponse.json(productos);
  } catch (err: any) {
    console.error("Error al listar productos:", err);
    return NextResponse.json({ error: "Error al cargar productos" }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session) return NextResponse.json({ error: "No autorizado" }, { status: 401 });
    const rol = (session.user as any).rol;
    if (!["PERSONAL", "ADMIN"].includes(rol)) {
      return NextResponse.json({ error: "No autorizado" }, { status: 403 });
    }

    const body = await req.json();
    if (!body.nombre || !body.categoria || body.precio === undefined) {
      return NextResponse.json({ error: "Nombre, categoría y precio son obligatorios" }, { status: 400 });
    }

    const producto = await prisma.producto.create({
      data: {
        nombre: body.nombre,
        categoria: body.categoria,
        precio: body.precio,
        precioMayor: body.precioMayor ? Number(body.precioMayor) : null,
        cantidadMinimaMayor: body.cantidadMinimaMayor ? Number(body.cantidadMinimaMayor) : 12,
        unidad: body.unidad || "unidad",
        stockActual: body.stockActual ? Number(body.stockActual) : 0,
        stockMinimo: body.stockMinimo ? Number(body.stockMinimo) : 5,
        notas: body.notas || null,
      },
    });

    // Si se cargó con stock inicial, deja registro del movimiento de entrada
    if (producto.stockActual > 0) {
      await prisma.movimientoStock.create({
        data: {
          productoId: producto.id,
          tipo: "ENTRADA",
          cantidad: producto.stockActual,
          motivo: "Carga inicial de inventario",
          registradoPor: (session.user as any).name || null,
        },
      });
    }

    return NextResponse.json(producto, { status: 201 });
  } catch (err: any) {
    console.error("Error al crear producto:", err);
    return NextResponse.json({ error: "Error al guardar el producto" }, { status: 500 });
  }
}
