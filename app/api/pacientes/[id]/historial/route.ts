import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

// POST /api/pacientes/:id/historial — el médico agrega una entrada de consulta
// Nunca se sobrescribe una entrada anterior: cada consulta queda como registro permanente.
export const dynamic = "force-dynamic";

export async function POST(req: Request, { params }: { params: { id: string } }) {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: "No autorizado" }, { status: 401 });

  const rol = (session.user as any).rol;
  if (rol !== "MEDICO" && rol !== "ADMIN") {
    return NextResponse.json(
      { error: "Solo un médico puede registrar entradas en el historial" },
      { status: 403 }
    );
  }

  const medico = await prisma.medico.findUnique({
    where: { usuarioId: (session.user as any).id },
  });

  if (!medico) {
    return NextResponse.json(
      { error: "Tu cuenta no tiene una ficha de médico asociada" },
      { status: 400 }
    );
  }

  const body = await req.json();

  if (!body.motivoConsulta) {
    return NextResponse.json(
      { error: "El motivo de consulta es obligatorio" },
      { status: 400 }
    );
  }

  const entrada = await prisma.entradaHistorial.create({
    data: {
      pacienteId: params.id,
      medicoId: medico.id,
      motivoConsulta: body.motivoConsulta,
      sintomas: body.sintomas || null,
      diagnostico: body.diagnostico || null,
      tratamiento: body.tratamiento || null,
      observaciones: body.observaciones || null,
      signosVitales: body.signosVitales || undefined,
    },
    include: { medico: { include: { usuario: true } } },
  });

  return NextResponse.json(entrada, { status: 201 });
}
