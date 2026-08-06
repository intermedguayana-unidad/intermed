import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

function slugify(texto: string) {
  return texto
    .toLowerCase()
    .normalize("NFD").replace(/[\u0300-\u036f]/g, "") // quita acentos
    .replace(/[^a-z0-9\s-]/g, "")
    .trim()
    .replace(/\s+/g, "-")
    .slice(0, 80);
}

// GET /api/blog — lista pública de posts publicados (o todos, si eres médico/admin)
export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  try {
    const session = await getServerSession(authOptions);
    const rol = session ? (session.user as any).rol : null;
    const esStaff = rol === "MEDICO" || rol === "ADMIN";

    const posts = await prisma.blogPost.findMany({
      where: esStaff ? undefined : { publicado: true },
      orderBy: { fecha: "desc" },
      include: { autor: { include: { usuario: { select: { nombre: true } } } } },
    });

    return NextResponse.json(posts);
  } catch (err: any) {
    console.error("Error al listar blog:", err);
    return NextResponse.json({ error: "Error al cargar el blog" }, { status: 500 });
  }
}

// POST /api/blog — crear un artículo nuevo (solo médicos y admin)
export async function POST(req: Request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session) return NextResponse.json({ error: "No autorizado" }, { status: 401 });

    const rol = (session.user as any).rol;
    if (rol !== "MEDICO" && rol !== "ADMIN") {
      return NextResponse.json({ error: "Solo el personal médico puede publicar en el blog" }, { status: 403 });
    }

    const medico = await prisma.medico.findUnique({ where: { usuarioId: (session.user as any).id } });
    if (!medico) {
      return NextResponse.json({ error: "Tu cuenta no tiene una ficha de médico asociada" }, { status: 400 });
    }

    const body = await req.json();
    if (!body.titulo || !body.contenido) {
      return NextResponse.json({ error: "El título y el contenido son obligatorios" }, { status: 400 });
    }

    let slugBase = slugify(body.titulo);
    let slug = slugBase;
    let intento = 1;
    while (await prisma.blogPost.findUnique({ where: { slug } })) {
      slug = `${slugBase}-${++intento}`;
    }

    const post = await prisma.blogPost.create({
      data: {
        autorId: medico.id,
        titulo: body.titulo,
        slug,
        resumen: body.resumen || null,
        contenido: body.contenido,
        imagenPortada: body.imagenPortada || null,
        imagenes: body.imagenes || null,
        videoUrl: body.videoUrl || null,
        publicado: body.publicado !== false,
      },
    });

    return NextResponse.json(post, { status: 201 });
  } catch (err: any) {
    console.error("Error al crear post:", err);
    return NextResponse.json({ error: "Error al publicar el artículo. Intenta de nuevo." }, { status: 500 });
  }
}
