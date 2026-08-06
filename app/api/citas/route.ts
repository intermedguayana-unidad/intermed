import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

// GET /api/citas — lista de citas (filtrable por fecha)
export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: "No autorizado" }, { status: 401 });

  const rol = (session.user as any).rol;
  const { searchParams } = new URL(req.url);
  const desde = searchParams.get("desde");

  let where: any = {};

  if (rol === "PACIENTE") {
    const paciente = await prisma.paciente.findUnique({ where: { usuarioId: (session.user as any).id } });
    if (!paciente) return NextResponse.json([]);
    where.pacienteId = paciente.id;
  } else if (rol === "MEDICO") {
    const medico = await prisma.medico.findUnique({ where: { usuarioId: (session.user as any).id } });
    if (medico) where.medicoId = medico.id;
  }
  // PERSONAL y ADMIN ven todas las citas

  if (desde) where.fechaHora = { gte: new Date(desde) };

  const citas = await prisma.cita.findMany({
    where,
    orderBy: { fechaHora: "asc" },
    include: {
      paciente: { select: { nombreCompleto: true, telefono: true } },
      medico: { include: { usuario: { select: { nombre: true } } } },
    },
  });

  return NextResponse.json(citas);
}

// POST /api/citas — crear una cita nueva
export async function POST(req: Request) {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: "No autorizado" }, { status: 401 });

  const rol = (session.user as any).rol;
  const body = await req.json();

  let pacienteId = body.pacienteId;

  // Si es el propio paciente quien agenda, se ignora cualquier pacienteId enviado
  // y se usa el que corresponde a su cuenta.
  if (rol === "PACIENTE") {
    const paciente = await prisma.paciente.findUnique({ where: { usuarioId: (session.user as any).id } });
    if (!paciente) return NextResponse.json({ error: "No tienes un expediente asociado" }, { status: 400 });
    pacienteId = paciente.id;
  } else if (!["PERSONAL", "MEDICO", "ADMIN"].includes(rol)) {
    return NextResponse.json({ error: "No autorizado" }, { status: 403 });
  }

  if (!pacienteId || !body.medicoId || !body.fechaHora) {
    return NextResponse.json({ error: "Paciente, médico y fecha/hora son obligatorios" }, { status: 400 });
  }

  const cita = await prisma.cita.create({
    data: {
      pacienteId,
      medicoId: body.medicoId,
      fechaHora: new Date(body.fechaHora),
      motivo: body.motivo || null,
      estado: rol === "PACIENTE" ? "PENDIENTE" : (body.estado || "PENDIENTE"),
    },
    include: {
      paciente: { select: { nombreCompleto: true, telefono: true } },
      medico: { include: { usuario: { select: { nombre: true } } } },
    },
  });

  return NextResponse.json(cita, { status: 201 });
}
