import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export async function POST(req: Request, { params }: { params: { id: string } }) {
  try {
    const session = await getServerSession(authOptions);
    if (!session) return NextResponse.json({ error: "No autorizado" }, { status: 401 });

    const rol = (session.user as any).rol;
    if (rol !== "ESTETICISTA" && rol !== "ADMIN") {
      return NextResponse.json({ error: "Solo el personal de estética puede registrar esta ficha" }, { status: 403 });
    }

    const esteticista = await prisma.esteticista.findUnique({ where: { usuarioId: (session.user as any).id } });
    if (!esteticista) {
      return NextResponse.json({ error: "Tu cuenta no tiene una ficha de esteticista asociada" }, { status: 400 });
    }

    const body = await req.json();

    if (!body.tipoTratamiento || !body.recomendacionesPostTratamiento) {
      return NextResponse.json({ error: "El tipo de tratamiento y las recomendaciones son obligatorios" }, { status: 400 });
    }

    const historia = await prisma.historiaEstetica.create({
      data: {
        pacienteId: params.id,
        esteticistaId: esteticista.id,
        tipoTratamiento: body.tipoTratamiento,
        otroTratamiento: body.otroTratamiento || null,
        tipoPiel: body.tipoPiel || null,
        alergiasProductos: body.alergiasProductos || null,
        contraindicaciones: body.contraindicaciones || null,
        tratamientosPrevios: body.tratamientosPrevios || null,
        zonaTratada: body.zonaTratada || null,
        productosUtilizados: body.productosUtilizados || null,
        tecnicaAplicada: body.tecnicaAplicada || null,
        observaciones: body.observaciones || null,
        recomendacionesPostTratamiento: body.recomendacionesPostTratamiento,
      },
    });

    return NextResponse.json(historia, { status: 201 });
  } catch (err: any) {
    console.error("Error al crear historia estética:", err);
    return NextResponse.json({ error: "Ocurrió un error guardando la ficha. Intenta de nuevo." }, { status: 500 });
  }
}
