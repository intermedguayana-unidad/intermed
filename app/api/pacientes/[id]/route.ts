import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

async function puedeVerPaciente(session: any, pacienteId: string) {
  const rol = session.user.rol;
  // El paciente NO usa esta vista interna (con historial clínico completo) — tiene su propia
  // vista simplificada en /mi-expediente, que solo expone informes y recetas.
  return ["MEDICO", "PERSONAL", "ADMIN", "ESTETICISTA"].includes(rol);
}

// GET /api/pacientes/:id — expediente completo con historial, recetas y citas
export const dynamic = "force-dynamic";

export async function GET(req: Request, { params }: { params: { id: string } }) {
  try {
    const session = await getServerSession(authOptions);
    if (!session) return NextResponse.json({ error: "No autorizado" }, { status: 401 });

    if (!(await puedeVerPaciente(session, params.id))) {
      return NextResponse.json({ error: "No autorizado" }, { status: 403 });
    }

    const paciente = await prisma.paciente.findUnique({
      where: { id: params.id },
      include: {
        entradas: {
          orderBy: { fecha: "desc" },
          include: { medico: { include: { usuario: true } } },
        },
        recetas: {
          orderBy: { fecha: "desc" },
          include: { medico: { include: { usuario: true } } },
        },
        ordenesExamen: {
          orderBy: { fecha: "desc" },
          include: { medico: { include: { usuario: true } } },
        },
        informes: {
          orderBy: { fecha: "desc" },
          include: { medico: { include: { usuario: true } } },
        },
        historiasEsteticas: {
          orderBy: { fecha: "desc" },
          include: { esteticista: { include: { usuario: true } } },
        },
        citas: { orderBy: { fechaHora: "desc" } },
      },
    });

    if (!paciente) return NextResponse.json({ error: "No encontrado" }, { status: 404 });

    return NextResponse.json(paciente);
  } catch (err: any) {
    console.error("Error al cargar expediente:", err);
    const mensaje =
      err?.code === "P1001"
        ? "No se pudo conectar a la base de datos. Si usas Neon en el plan gratuito, puede haberse 'dormido' — espera unos segundos y reintenta."
        : "Ocurrió un error cargando el expediente. Intenta de nuevo.";
    return NextResponse.json({ error: mensaje }, { status: 500 });
  }
}

// PATCH /api/pacientes/:id — actualizar datos generales (no clínicos por consulta)
export async function PATCH(req: Request, { params }: { params: { id: string } }) {
  try {
    const session = await getServerSession(authOptions);
    if (!session) return NextResponse.json({ error: "No autorizado" }, { status: 401 });

    const rol = (session.user as any).rol;
    if (!["MEDICO", "PERSONAL", "ADMIN"].includes(rol)) {
      return NextResponse.json({ error: "No autorizado" }, { status: 403 });
    }

    const body = await req.json();

    // Solo se permite editar estos campos desde aquí (nunca numeroHistoria, id, usuarioId, etc.)
    const campos = [
      "nombreCompleto", "cedula", "ocupacion", "genero", "telefono", "email", "direccion",
      "tipoSangre", "alergias", "antecedentesPersonales", "enfermedadesCronicas",
      "antecedentesQuirurgicos", "habitosTabaquicos", "medicamentosActuales",
      "antecedentesFamiliares", "contactoEmergenciaNombre", "contactoEmergenciaTelefono",
    ];
    const data: any = {};
    for (const campo of campos) {
      if (campo in body) data[campo] = body[campo] || null;
    }
    if ("fechaNacimiento" in body && body.fechaNacimiento) {
      data.fechaNacimiento = new Date(body.fechaNacimiento);
    }

    const paciente = await prisma.paciente.update({
      where: { id: params.id },
      data,
    });

    return NextResponse.json(paciente);
  } catch (err: any) {
    console.error("Error al actualizar paciente:", err);
    const mensaje =
      err?.code === "P2002"
        ? "Ya existe otro paciente registrado con esa cédula."
        : "Ocurrió un error guardando los cambios. Intenta de nuevo.";
    return NextResponse.json({ error: mensaje }, { status: 500 });
  }
}
