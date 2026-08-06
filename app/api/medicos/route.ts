import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export async function GET() {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: "No autorizado" }, { status: 401 });

  const medicos = await prisma.medico.findMany({
    include: { usuario: { select: { nombre: true } } },
    orderBy: { usuario: { nombre: "asc" } },
  });

  return NextResponse.json(
    medicos.map((m) => ({ id: m.id, nombre: m.usuario.nombre, especialidad: m.especialidad }))
  );
}
