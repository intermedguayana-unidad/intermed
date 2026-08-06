import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export async function GET(req: Request, { params }: { params: { id: string } }) {
  try {
    const session = await getServerSession(authOptions);
    if (!session) return NextResponse.json({ error: "No autorizado" }, { status: 401 });

    const historia = await prisma.historiaEstetica.findUnique({
      where: { id: params.id },
      include: {
        paciente: true,
        esteticista: { include: { usuario: true } },
      },
    });

    if (!historia) return NextResponse.json({ error: "No encontrada" }, { status: 404 });

    const rol = (session.user as any).rol;
    if (rol === "PACIENTE" && historia.paciente.usuarioId !== (session.user as any).id) {
      return NextResponse.json({ error: "No autorizado" }, { status: 403 });
    }
    if (!["ESTETICISTA", "ADMIN", "PACIENTE"].includes(rol)) {
      return NextResponse.json({ error: "No autorizado" }, { status: 403 });
    }

    return NextResponse.json(historia);
  } catch (err: any) {
    console.error("Error al cargar historia estética:", err);
    return NextResponse.json({ error: "Error al cargar la ficha." }, { status: 500 });
  }
}
