import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

// El paciente solo puede ver: sus informes (redactados para él) y sus recetas.
// NUNCA el historial clínico interno (diagnósticos, tratamientos por consulta) —
// eso es de uso exclusivo del personal médico.
export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const session = await getServerSession(authOptions);
    if (!session) return NextResponse.json({ error: "No autorizado" }, { status: 401 });

    const rol = (session.user as any).rol;
    if (rol !== "PACIENTE") return NextResponse.json({ error: "No autorizado" }, { status: 403 });

    const paciente = await prisma.paciente.findUnique({
      where: { usuarioId: (session.user as any).id },
      include: {
        recetas: { orderBy: { fecha: "desc" }, include: { medico: { include: { usuario: true } } } },
        informes: { orderBy: { fecha: "desc" }, include: { medico: { include: { usuario: true } } } },
      },
    });

    if (!paciente) return NextResponse.json({ error: "No tienes un expediente asociado todavía" }, { status: 404 });

    return NextResponse.json(paciente);
  } catch (err: any) {
    console.error("Error al cargar mi-paciente:", err);
    return NextResponse.json({ error: "Ocurrió un error cargando tu información. Intenta de nuevo." }, { status: 500 });
  }
}
