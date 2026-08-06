import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export async function GET(req: Request, { params }: { params: { id: string } }) {
  try {
    const session = await getServerSession(authOptions);
    if (!session) return NextResponse.json({ error: "No autorizado" }, { status: 401 });

    const orden = await prisma.ordenExamen.findUnique({
      where: { id: params.id },
      include: { paciente: true, medico: { include: { usuario: true } } },
    });

    if (!orden) return NextResponse.json({ error: "No encontrada" }, { status: 404 });

    const rol = (session.user as any).rol;
    if (!["MEDICO", "PERSONAL", "ADMIN"].includes(rol)) {
      return NextResponse.json({ error: "No autorizado" }, { status: 403 });
    }

    return NextResponse.json(orden);
  } catch (err: any) {
    console.error("Error al cargar orden de exámenes:", err);
    return NextResponse.json({ error: "Ocurrió un error cargando la orden. Intenta de nuevo." }, { status: 500 });
  }
}
