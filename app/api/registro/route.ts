import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { prisma } from "@/lib/prisma";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { nombreCompleto, email, password, fechaNacimiento, telefono } = body;

    if (!nombreCompleto || !email || !password || !fechaNacimiento) {
      return NextResponse.json(
        { error: "Nombre, correo, contraseña y fecha de nacimiento son obligatorios" },
        { status: 400 }
      );
    }
    if (password.length < 8) {
      return NextResponse.json({ error: "La contraseña debe tener al menos 8 caracteres" }, { status: 400 });
    }

    const existente = await prisma.usuario.findUnique({ where: { email } });
    if (existente) {
      return NextResponse.json({ error: "Ya existe una cuenta con ese correo" }, { status: 400 });
    }

    const passwordHash = await bcrypt.hash(password, 10);

    // Genera el número de historia a partir del más alto existente, con reintento ante carreras
    let paciente = null;
    let intento = 0;
    while (!paciente && intento < 5) {
      const ultimo = await prisma.paciente.findFirst({
        orderBy: { numeroHistoria: "desc" },
        select: { numeroHistoria: true },
      });
      const ultimoNumero = ultimo ? parseInt(ultimo.numeroHistoria.replace("HC-", ""), 10) : 0;
      const numeroHistoria = `HC-${String(ultimoNumero + 1 + intento).padStart(4, "0")}`;

      try {
        paciente = await prisma.paciente.create({
          data: {
            numeroHistoria,
            nombreCompleto,
            fechaNacimiento: new Date(fechaNacimiento),
            telefono: telefono || null,
            email,
            usuario: {
              create: { nombre: nombreCompleto, email, passwordHash, rol: "PACIENTE" },
            },
          },
        });
      } catch (err: any) {
        if (err?.code === "P2002") {
          intento++;
          continue;
        }
        throw err;
      }
    }

    if (!paciente) {
      return NextResponse.json({ error: "No se pudo completar el registro, intenta de nuevo" }, { status: 500 });
    }

    return NextResponse.json({ ok: true }, { status: 201 });
  } catch (err: any) {
    console.error("Error en registro de paciente:", err);
    const mensaje =
      err?.code === "P1001"
        ? "No se pudo conectar a la base de datos. Espera unos segundos e intenta de nuevo."
        : "Ocurrió un error al registrarte. Intenta de nuevo.";
    return NextResponse.json({ error: mensaje }, { status: 500 });
  }
}
