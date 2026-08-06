import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import bcrypt from "bcryptjs";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export async function PATCH(req: Request, { params }: { params: { id: string } }) {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: "No autorizado" }, { status: 401 });
  if ((session.user as any).rol !== "ADMIN") {
    return NextResponse.json({ error: "No autorizado" }, { status: 403 });
  }
  if (params.id === (session.user as any).id) {
    return NextResponse.json({ error: "No puedes modificar tu propio usuario desde aquí" }, { status: 400 });
  }

  const body = await req.json();
  const data: any = {};

  if (body.nombre) data.nombre = body.nombre;
  if (body.email) data.email = body.email;
  if (typeof body.activo === "boolean") data.activo = body.activo;

  if (body.nuevaPassword) {
    if (body.nuevaPassword.length < 8) {
      return NextResponse.json({ error: "La contraseña nueva debe tener al menos 8 caracteres" }, { status: 400 });
    }
    data.passwordHash = await bcrypt.hash(body.nuevaPassword, 10);
  }

  const usuario = await prisma.usuario.update({
    where: { id: params.id },
    data,
    select: { id: true, nombre: true, email: true, rol: true, activo: true },
  });

  return NextResponse.json(usuario);
}

export async function DELETE(req: Request, { params }: { params: { id: string } }) {
  try {
    const session = await getServerSession(authOptions);
    if (!session) return NextResponse.json({ error: "No autorizado" }, { status: 401 });
    if ((session.user as any).rol !== "ADMIN") {
      return NextResponse.json({ error: "No autorizado" }, { status: 403 });
    }
    if (params.id === (session.user as any).id) {
      return NextResponse.json({ error: "No puedes eliminar tu propia cuenta" }, { status: 400 });
    }

    const usuario = await prisma.usuario.findUnique({
      where: { id: params.id },
      include: { paciente: true },
    });

    if (!usuario) return NextResponse.json({ error: "Usuario no encontrado" }, { status: 404 });

    if (usuario.rol === "PACIENTE" && usuario.paciente) {
      await prisma.paciente.update({
        where: { id: usuario.paciente.id },
        data: { usuarioId: null },
      });
    }

    await prisma.usuario.delete({ where: { id: params.id } });

    return NextResponse.json({ ok: true });
  } catch (err: any) {
    console.error("Error al eliminar usuario:", err);
    return NextResponse.json(
      { error: "No se pudo eliminar el usuario. Si es un médico con registros activos, desactívalo en vez de eliminarlo." },
      { status: 500 }
    );
  }
}
