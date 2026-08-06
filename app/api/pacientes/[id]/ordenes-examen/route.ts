import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

// POST /api/pacientes/:id/ordenes-examen — el médico emite una orden de exámenes nueva
export const dynamic = "force-dynamic";

export async function POST(req: Request, { params }: { params: { id: string } }) {
  try {
    const session = await getServerSession(authOptions);
    if (!session) return NextResponse.json({ error: "No autorizado" }, { status: 401 });

    const rol = (session.user as any).rol;
    if (rol !== "MEDICO" && rol !== "ADMIN") {
      return NextResponse.json({ error: "Solo un médico puede emitir órdenes de exámenes" }, { status: 403 });
    }

    const medico = await prisma.medico.findUnique({ where: { usuarioId: (session.user as any).id } });
    if (!medico) return NextResponse.json({ error: "Tu cuenta no tiene una ficha de médico asociada" }, { status: 400 });

    const body = await req.json();

    if (!body.examenes || body.examenes.length === 0) {
      return NextResponse.json({ error: "Agrega al menos un examen o estudio" }, { status: 400 });
    }

    const orden = await prisma.ordenExamen.create({
      data: {
        pacienteId: params.id,
        medicoId: medico.id,
        examenes: body.examenes,
        diagnosticoPresuntivo: body.diagnosticoPresuntivo || null,
        notas: body.notas || null,
      },
    });

    return NextResponse.json(orden, { status: 201 });
  } catch (err: any) {
    console.error("Error al crear orden de exámenes:", err);
    return NextResponse.json({ error: "Ocurrió un error guardando la orden. Intenta de nuevo." }, { status: 500 });
  }
}
