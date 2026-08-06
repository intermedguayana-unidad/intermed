import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

// POST /api/solicitudes-cita — pública, cualquiera puede solicitar (ej. desde Instagram)
export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { nombre, telefono, email, motivo, fechaPreferida, origen } = body;

    if (!nombre || !telefono) {
      return NextResponse.json({ error: "Nombre y teléfono son obligatorios" }, { status: 400 });
    }

    const solicitud = await prisma.solicitudCita.create({
      data: {
        nombre,
        telefono,
        email: email || null,
        motivo: motivo || null,
        fechaPreferida: fechaPreferida ? new Date(fechaPreferida) : null,
        origen: origen || "web",
      },
    });

    return NextResponse.json({ ok: true, id: solicitud.id }, { status: 201 });
  } catch (err: any) {
    console.error("Error solicitud de cita:", err);
    return NextResponse.json({ error: "No se pudo enviar tu solicitud. Intenta de nuevo." }, { status: 500 });
  }
}

// GET /api/solicitudes-cita — para el personal, ver las solicitudes recibidas
export async function GET() {
  try {
    const session = await getServerSession(authOptions);
    if (!session) return NextResponse.json({ error: "No autorizado" }, { status: 401 });
    const rol = (session.user as any).rol;
    if (!["PERSONAL", "ADMIN", "MEDICO"].includes(rol)) {
      return NextResponse.json({ error: "No autorizado" }, { status: 403 });
    }

    const solicitudes = await prisma.solicitudCita.findMany({
      orderBy: { creadoEn: "desc" },
    });

    return NextResponse.json(solicitudes);
  } catch (err: any) {
    return NextResponse.json({ error: "Error al cargar solicitudes" }, { status: 500 });
  }
}
