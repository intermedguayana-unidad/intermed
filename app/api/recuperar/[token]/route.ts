import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { prisma } from "@/lib/prisma";

export async function POST(req: Request, { params }: { params: { token: string } }) {
  try {
    const { password } = await req.json();

    if (!password || password.length < 8) {
      return NextResponse.json({ error: "La contraseña debe tener al menos 8 caracteres" }, { status: 400 });
    }

    const registro = await prisma.tokenRecuperacion.findUnique({
      where: { token: params.token },
      include: { usuario: true },
    });

    if (!registro) return NextResponse.json({ error: "Enlace inválido o ya fue usado" }, { status: 400 });
    if (registro.usado) return NextResponse.json({ error: "Este enlace ya fue utilizado" }, { status: 400 });
    if (new Date() > registro.expira) return NextResponse.json({ error: "Este enlace expiró — solicita uno nuevo" }, { status: 400 });

    const passwordHash = await bcrypt.hash(password, 10);

    await prisma.usuario.update({
      where: { id: registro.usuarioId },
      data: { passwordHash },
    });

    await prisma.tokenRecuperacion.update({
      where: { id: registro.id },
      data: { usado: true },
    });

    return NextResponse.json({ ok: true });
  } catch (err: any) {
    console.error("Error restablecer:", err);
    return NextResponse.json({ error: "Error interno. Intenta de nuevo." }, { status: 500 });
  }
}
