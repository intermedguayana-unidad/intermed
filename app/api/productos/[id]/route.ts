import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export async function PATCH(req: Request, { params }: { params: { id: string } }) {
  try {
    const session = await getServerSession(authOptions);
    if (!session) return NextResponse.json({ error: "No autorizado" }, { status: 401 });
    const rol = (session.user as any).rol;
    if (!["PERSONAL", "ADMIN"].includes(rol)) {
      return NextResponse.json({ error: "No autorizado" }, { status: 403 });
    }

    const body = await req.json();
    const data: any = {};
    for (const campo of ["nombre", "categoria", "unidad", "notas"]) {
      if (campo in body) data[campo] = body[campo] || null;
    }
    if ("precio" in body) data.precio = body.precio;
    if ("precioMayor" in body) data.precioMayor = body.precioMayor ? Number(body.precioMayor) : null;
    if ("cantidadMinimaMayor" in body) data.cantidadMinimaMayor = Number(body.cantidadMinimaMayor);
    if ("stockMinimo" in body) data.stockMinimo = Number(body.stockMinimo);
    if ("activo" in body) data.activo = !!body.activo;

    const producto = await prisma.producto.update({ where: { id: params.id }, data });
    return NextResponse.json(producto);
  } catch (err: any) {
    console.error("Error al actualizar producto:", err);
    return NextResponse.json({ error: "Error al actualizar el producto" }, { status: 500 });
  }
}
