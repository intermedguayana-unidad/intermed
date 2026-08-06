import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export async function GET(req: Request, { params }: { params: { id: string } }) {
  try {
    const session = await getServerSession(authOptions);
    if (!session) return NextResponse.json({ error: "No autorizado" }, { status: 401 });
    const rol = (session.user as any).rol;
    if (!["PERSONAL", "ADMIN", "MEDICO"].includes(rol)) return NextResponse.json({ error: "No autorizado" }, { status: 403 });

    const pago = await prisma.pago.findUnique({
      where: { id: params.id },
      include: {
        paciente: { select: { nombreCompleto: true, cedula: true, direccion: true, telefono: true, email: true } },
        abonos: { orderBy: { fecha: "desc" } },
      },
    });

    if (!pago) return NextResponse.json({ error: "No encontrado" }, { status: 404 });
    return NextResponse.json(pago);
  } catch (err: any) {
    return NextResponse.json({ error: "Error al cargar la factura." }, { status: 500 });
  }
}

export async function PATCH(req: Request, { params }: { params: { id: string } }) {
  try {
    const session = await getServerSession(authOptions);
    if (!session) return NextResponse.json({ error: "No autorizado" }, { status: 401 });
    const rol = (session.user as any).rol;
    if (!["PERSONAL", "ADMIN"].includes(rol)) return NextResponse.json({ error: "No autorizado" }, { status: 403 });

    const body = await req.json();
    const data: any = {};
    if (body.estado) data.estado = body.estado;
    if ("fechaRecordatorio" in body) {
      data.fechaRecordatorio = body.fechaRecordatorio ? new Date(body.fechaRecordatorio) : null;
    }

    const pago = await prisma.pago.update({ where: { id: params.id }, data });
    return NextResponse.json(pago);
  } catch (err: any) {
    return NextResponse.json({ error: "Error al actualizar la factura." }, { status: 500 });
  }
}
