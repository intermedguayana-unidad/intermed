import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import bcrypt from "bcryptjs";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export async function GET() {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: "No autorizado" }, { status: 401 });
  if ((session.user as any).rol !== "ADMIN") {
    return NextResponse.json({ error: "No autorizado" }, { status: 403 });
  }

  const usuarios = await prisma.usuario.findMany({
    orderBy: { nombre: "asc" },
    select: { id: true, nombre: true, email: true, rol: true, activo: true, creadoEn: true },
  });

  return NextResponse.json(usuarios);
}

// POST /api/admin/usuarios — crear una cuenta nueva (médico, personal, admin o paciente)
export async function POST(req: Request) {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: "No autorizado" }, { status: 401 });
  if ((session.user as any).rol !== "ADMIN") {
    return NextResponse.json({ error: "No autorizado" }, { status: 403 });
  }

  const body = await req.json();
  const { nombre, email, password, rol, especialidad, cedula, pacienteId } = body;

  if (!nombre || !email || !password || !rol) {
    return NextResponse.json({ error: "Nombre, correo, contraseña y rol son obligatorios" }, { status: 400 });
  }
  if (password.length < 8) {
    return NextResponse.json({ error: "La contraseña debe tener al menos 8 caracteres" }, { status: 400 });
  }

  const existente = await prisma.usuario.findUnique({ where: { email } });
  if (existente) {
    return NextResponse.json({ error: "Ya existe una cuenta con ese correo" }, { status: 400 });
  }

  if (rol === "MEDICO" && !especialidad) {
    return NextResponse.json({ error: "Indica la especialidad del médico" }, { status: 400 });
  }
  if (rol === "ESTETICISTA" && !especialidad) {
    return NextResponse.json({ error: "Indica la especialidad del esteticista" }, { status: 400 });
  }
  if (rol === "PACIENTE" && !pacienteId) {
    return NextResponse.json({ error: "Selecciona a qué paciente ya registrado pertenece esta cuenta" }, { status: 400 });
  }

  const passwordHash = await bcrypt.hash(password, 10);

  const usuario = await prisma.usuario.create({
    data: {
      nombre,
      email,
      passwordHash,
      rol,
      ...(rol === "MEDICO" && {
        medico: { create: { especialidad, cedula: cedula || null } },
      }),
      ...(rol === "ESTETICISTA" && {
        esteticista: { create: { especialidad } },
      }),
    },
  });

  if (rol === "PACIENTE") {
    await prisma.paciente.update({ where: { id: pacienteId }, data: { usuarioId: usuario.id } });
  }

  return NextResponse.json({ id: usuario.id }, { status: 201 });
}
