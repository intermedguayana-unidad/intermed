import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

// POST /api/pacientes/:id/informes — el médico redacta un informe nuevo
export const dynamic = "force-dynamic";

export async function POST(req: Request, { params }: { params: { id: string } }) {
  try {
    const session = await getServerSession(authOptions);
    if (!session) return NextResponse.json({ error: "No autorizado" }, { status: 401 });

    const rol = (session.user as any).rol;
    if (rol !== "MEDICO" && rol !== "ADMIN") {
      return NextResponse.json({ error: "Solo un médico puede redactar informes" }, { status: 403 });
    }

    const medico = await prisma.medico.findUnique({ where: { usuarioId: (session.user as any).id } });
    if (!medico) return NextResponse.json({ error: "Tu cuenta no tiene una ficha de médico asociada" }, { status: 400 });

    const body = await req.json();

    if (!body.titulo || !body.contenido) {
      return NextResponse.json({ error: "El título y el contenido del informe son obligatorios" }, { status: 400 });
    }

    const informe = await prisma.informe.create({
      data: {
        pacienteId: params.id,
        medicoId: medico.id,
        titulo: body.titulo,
        contenido: body.contenido,
        diagnostico: body.diagnostico || null,
        planTerapeutico: body.planTerapeutico || null,
        medicamentos: body.medicamentos || null,
        duracionTratamiento: body.duracionTratamiento || null,
        indicacionesAdministracion: body.indicacionesAdministracion || null,
        recomendaciones: body.recomendaciones || null,
      },
    });

    return NextResponse.json(informe, { status: 201 });
  } catch (err: any) {
    console.error("Error al crear informe:", err);
    return NextResponse.json({ error: "Ocurrió un error guardando el informe. Intenta de nuevo." }, { status: 500 });
  }
}
