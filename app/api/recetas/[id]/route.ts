import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export async function GET(req: Request, { params }: { params: { id: string } }) {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: "No autorizado" }, { status: 401 });

  const receta = await prisma.receta.findUnique({
    where: { id: params.id },
    include: {
      paciente: true,
      medico: { include: { usuario: true } },
    },
  });

  if (!receta) return NextResponse.json({ error: "No encontrada" }, { status: 404 });

  const rol = (session.user as any).rol;
  if (rol === "PACIENTE" && receta.paciente.usuarioId !== (session.user as any).id) {
    return NextResponse.json({ error: "No autorizado" }, { status: 403 });
  }

  return NextResponse.json(receta);
}
