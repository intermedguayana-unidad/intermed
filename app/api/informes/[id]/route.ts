import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export async function GET(req: Request, { params }: { params: { id: string } }) {
  try {
    const session = await getServerSession(authOptions);
    if (!session) return NextResponse.json({ error: "No autorizado" }, { status: 401 });

    const informe = await prisma.informe.findUnique({
      where: { id: params.id },
      include: { paciente: true, medico: { include: { usuario: true } } },
    });

    if (!informe) return NextResponse.json({ error: "No encontrado" }, { status: 404 });

    const rol = (session.user as any).rol;
    if (rol === "PACIENTE" && informe.paciente.usuarioId !== (session.user as any).id) {
      return NextResponse.json({ error: "No autorizado" }, { status: 403 });
    }

    return NextResponse.json(informe);
  } catch (err: any) {
    console.error("Error al cargar informe:", err);
    return NextResponse.json({ error: "Ocurrió un error cargando el informe. Intenta de nuevo." }, { status: 500 });
  }
}
