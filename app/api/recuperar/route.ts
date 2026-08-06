import { NextResponse } from "next/server";
import crypto from "crypto";
import { prisma } from "@/lib/prisma";
import { enviarCorreo, correoRecuperacion, APP_URL } from "@/lib/correo";

export async function POST(req: Request) {
  try {
    const { email } = await req.json();
    if (!email) return NextResponse.json({ error: "Correo requerido" }, { status: 400 });

    const usuario = await prisma.usuario.findUnique({ where: { email } });

    // Por seguridad, siempre respondemos igual aunque el correo no exista
    // (para no revelar qué correos están registrados)
    if (!usuario || !usuario.activo) {
      return NextResponse.json({ ok: true });
    }

    // Invalida tokens anteriores del mismo usuario
    await prisma.tokenRecuperacion.updateMany({
      where: { usuarioId: usuario.id, usado: false },
      data: { usado: true },
    });

    const token = crypto.randomBytes(32).toString("hex");
    const expira = new Date(Date.now() + 60 * 60 * 1000); // 1 hora

    await prisma.tokenRecuperacion.create({
      data: { usuarioId: usuario.id, token, expira },
    });

    const enlace = `${APP_URL}/recuperar/${token}`;
    await enviarCorreo({
      para: usuario.email,
      asunto: "Recuperar contraseña — Intermed Guayana",
      html: correoRecuperacion(usuario.nombre, enlace),
    });

    return NextResponse.json({ ok: true });
  } catch (err: any) {
    console.error("Error recuperación:", err);
    return NextResponse.json({ error: "Error interno. Intenta de nuevo." }, { status: 500 });
  }
}
