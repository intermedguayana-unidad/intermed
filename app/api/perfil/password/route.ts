import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import bcrypt from "bcryptjs";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export async function PATCH(req: Request) {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: "No autorizado" }, { status: 401 });

  const body = await req.json();
  const { passwordActual, passwordNueva } = body;

  if (!passwordActual || !passwordNueva) {
    return NextResponse.json({ error: "Completa ambos campos" }, { status: 400 });
  }
  if (passwordNueva.length < 8) {
    return NextResponse.json({ error: "La contraseña nueva debe tener al menos 8 caracteres" }, { status: 400 });
  }

  const usuario = await prisma.usuario.findUnique({ where: { id: (session.user as any).id } });
  if (!usuario) return NextResponse.json({ error: "Usuario no encontrado" }, { status: 404 });

  const esValida = await bcrypt.compare(passwordActual, usuario.passwordHash);
  if (!esValida) {
    return NextResponse.json({ error: "La contraseña actual no es correcta" }, { status: 400 });
  }

  const passwordHash = await bcrypt.hash(passwordNueva, 10);
  await prisma.usuario.update({ where: { id: usuario.id }, data: { passwordHash } });

  return NextResponse.json({ ok: true });
}
