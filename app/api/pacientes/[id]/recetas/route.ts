import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

// POST /api/pacientes/:id/recetas — el médico emite una receta nueva
export const dynamic = "force-dynamic";

export async function POST(req: Request, { params }: { params: { id: string } }) {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: "No autorizado" }, { status: 401 });

  const rol = (session.user as any).rol;
  if (rol !== "MEDICO" && rol !== "ADMIN") {
    return NextResponse.json({ error: "Solo un médico puede emitir recetas" }, { status: 403 });
  }

  const medico = await prisma.medico.findUnique({ where: { usuarioId: (session.user as any).id } });
  if (!medico) return NextResponse.json({ error: "Tu cuenta no tiene una ficha de médico asociada" }, { status: 400 });

  const body = await req.json();

  if (!body.medicamentos || body.medicamentos.length === 0) {
    return NextResponse.json({ error: "Agrega al menos un medicamento" }, { status: 400 });
  }

  const receta = await prisma.receta.create({
    data: {
      pacienteId: params.id,
      medicoId: medico.id,
      indicaciones: body.indicaciones || "",
      medicamentos: body.medicamentos,
      notas: body.notas || null,
    },
  });

  return NextResponse.json(receta, { status: 201 });
}
