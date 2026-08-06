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
    if (!["PERSONAL", "ADMIN", "MEDICO"].includes(rol)) {
      return NextResponse.json({ error: "No autorizado" }, { status: 403 });
    }

    const body = await req.json();
    const data: any = {};
    if (body.estado) data.estado = body.estado;
    if ("notas" in body) data.notas = body.notas || null;

    const solicitud = await prisma.solicitudCita.update({ where: { id: params.id }, data });
    return NextResponse.json(solicitud);
  } catch (err: any) {
    return NextResponse.json({ error: "Error al actualizar la solicitud" }, { status: 500 });
  }
}
