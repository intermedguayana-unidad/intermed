import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export async function PATCH(req: Request, { params }: { params: { id: string } }) {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: "No autorizado" }, { status: 401 });

  const rol = (session.user as any).rol;
  const body = await req.json();

  // Un paciente solo puede cancelar su propia cita, nada más
  if (rol === "PACIENTE") {
    const paciente = await prisma.paciente.findUnique({ where: { usuarioId: (session.user as any).id } });
    const cita = await prisma.cita.findUnique({ where: { id: params.id } });
    if (!paciente || !cita || cita.pacienteId !== paciente.id) {
      return NextResponse.json({ error: "No autorizado" }, { status: 403 });
    }
    if (body.estado !== "CANCELADA") {
      return NextResponse.json({ error: "Solo puedes cancelar tu cita" }, { status: 403 });
    }
  } else if (!["PERSONAL", "MEDICO", "ADMIN"].includes(rol)) {
    return NextResponse.json({ error: "No autorizado" }, { status: 403 });
  }

  const cita = await prisma.cita.update({
    where: { id: params.id },
    data: { estado: body.estado },
  });

  return NextResponse.json(cita);
}
