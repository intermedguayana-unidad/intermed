import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

// GET /api/pacientes — lista de pacientes (médico, personal, admin)
export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: "No autorizado" }, { status: 401 });

  const rol = (session.user as any).rol;
  if (!["MEDICO", "PERSONAL", "ADMIN", "ESTETICISTA"].includes(rol)) {
    return NextResponse.json({ error: "No autorizado" }, { status: 403 });
  }

  const { searchParams } = new URL(req.url);
  const q = searchParams.get("q") || "";
  const sinCuenta = searchParams.get("sinCuenta") === "1";

  const pacientes = await prisma.paciente.findMany({
    where: {
      ...(q ? { nombreCompleto: { contains: q, mode: "insensitive" } } : {}),
      ...(sinCuenta ? { usuarioId: null } : {}),
    },
    orderBy: { nombreCompleto: "asc" },
    select: {
      id: true,
      numeroHistoria: true,
      nombreCompleto: true,
      fechaNacimiento: true,
      telefono: true,
      email: true,
    },
  });

  return NextResponse.json(pacientes);
}

// POST /api/pacientes — crear paciente nuevo (personal, médico, admin)
export async function POST(req: Request) {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: "No autorizado" }, { status: 401 });

  const rol = (session.user as any).rol;
  if (!["MEDICO", "PERSONAL", "ADMIN", "ESTETICISTA"].includes(rol)) {
    return NextResponse.json({ error: "No autorizado" }, { status: 403 });
  }

  try {
    const body = await req.json();

    if (!body.nombreCompleto || !body.fechaNacimiento) {
      return NextResponse.json(
        { error: "Nombre completo y fecha de nacimiento son obligatorios" },
        { status: 400 }
      );
    }

    // Genera el siguiente número de historia clínica de forma secuencial (HC-0001, HC-0002...)
    // Si por una carrera entre dos registros simultáneos el número ya existe, reintenta con el siguiente.
    let paciente = null;
    let intento = 0;
    while (!paciente && intento < 5) {
      const totalPacientes = await prisma.paciente.count();
      const numeroHistoria = `HC-${String(totalPacientes + 1 + intento).padStart(4, "0")}`;
      try {
        paciente = await prisma.paciente.create({
          data: {
            numeroHistoria,
            nombreCompleto: body.nombreCompleto,
            cedula: body.cedula || null,
            ocupacion: body.ocupacion || null,
            fechaNacimiento: new Date(body.fechaNacimiento),
            genero: body.genero || null,
            telefono: body.telefono || null,
            email: body.email || null,
            direccion: body.direccion || null,
            tipoSangre: body.tipoSangre || null,
            alergias: body.alergias || null,
            antecedentesPersonales: body.antecedentesPersonales || null,
            enfermedadesCronicas: body.enfermedadesCronicas || null,
            antecedentesQuirurgicos: body.antecedentesQuirurgicos || null,
            habitosTabaquicos: body.habitosTabaquicos || null,
            medicamentosActuales: body.medicamentosActuales || null,
            antecedentesFamiliares: body.antecedentesFamiliares || null,
            contactoEmergenciaNombre: body.contactoEmergenciaNombre || null,
            contactoEmergenciaTelefono: body.contactoEmergenciaTelefono || null,
          },
        });
      } catch (err: any) {
        if (err?.code === "P2002" && err?.meta?.target?.includes?.("cedula")) {
          return NextResponse.json({ error: "Ya existe un paciente registrado con esa cédula." }, { status: 400 });
        }
        if (err?.code === "P2002") {
          // Número de historia duplicado por una carrera entre registros simultáneos: reintenta
          intento++;
          continue;
        }
        throw err;
      }
    }

    if (!paciente) {
      return NextResponse.json({ error: "No se pudo generar un número de historia único, intenta de nuevo" }, { status: 500 });
    }

    return NextResponse.json(paciente, { status: 201 });
  } catch (err: any) {
    console.error("Error al crear paciente:", err);
    const mensaje =
      err?.code === "P1001"
        ? "No se pudo conectar a la base de datos. Si usas Neon en el plan gratuito, puede haberse 'dormido' — espera unos segundos e intenta de nuevo."
        : "Ocurrió un error al guardar el paciente. Intenta de nuevo.";
    return NextResponse.json({ error: mensaje }, { status: 500 });
  }
}
