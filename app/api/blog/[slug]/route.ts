import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export async function GET(req: Request, { params }: { params: { slug: string } }) {
  try {
    const post = await prisma.blogPost.findUnique({
      where: { slug: params.slug },
      include: { autor: { include: { usuario: { select: { nombre: true } } } } },
    });

    if (!post) return NextResponse.json({ error: "No encontrado" }, { status: 404 });

    if (!post.publicado) {
      const session = await getServerSession(authOptions);
      const rol = session ? (session.user as any).rol : null;
      if (rol !== "MEDICO" && rol !== "ADMIN") {
        return NextResponse.json({ error: "No encontrado" }, { status: 404 });
      }
    }

    return NextResponse.json(post);
  } catch (err: any) {
    return NextResponse.json({ error: "Error al cargar el artículo" }, { status: 500 });
  }
}

export async function PATCH(req: Request, { params }: { params: { slug: string } }) {
  try {
    const session = await getServerSession(authOptions);
    if (!session) return NextResponse.json({ error: "No autorizado" }, { status: 401 });
    const rol = (session.user as any).rol;
    if (rol !== "MEDICO" && rol !== "ADMIN") return NextResponse.json({ error: "No autorizado" }, { status: 403 });

    const body = await req.json();
    const data: any = {};
    for (const campo of ["titulo", "resumen", "contenido", "imagenPortada", "videoUrl"]) {
      if (campo in body) data[campo] = body[campo] || null;
    }
    if ("imagenes" in body) data.imagenes = body.imagenes || null;
    if ("publicado" in body) data.publicado = !!body.publicado;

    const post = await prisma.blogPost.update({ where: { slug: params.slug }, data });
    return NextResponse.json(post);
  } catch (err: any) {
    return NextResponse.json({ error: "Error al actualizar el artículo" }, { status: 500 });
  }
}

export async function DELETE(req: Request, { params }: { params: { slug: string } }) {
  try {
    const session = await getServerSession(authOptions);
    if (!session) return NextResponse.json({ error: "No autorizado" }, { status: 401 });
    const rol = (session.user as any).rol;
    if (rol !== "MEDICO" && rol !== "ADMIN") return NextResponse.json({ error: "No autorizado" }, { status: 403 });

    await prisma.blogPost.delete({ where: { slug: params.slug } });
    return NextResponse.json({ ok: true });
  } catch (err: any) {
    return NextResponse.json({ error: "Error al eliminar el artículo" }, { status: 500 });
  }
}
