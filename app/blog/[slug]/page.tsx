"use client";

import { useEffect, useState } from "react";
import { useSession } from "next-auth/react";
import Link from "next/link";
import styles from "@/components/LandingPage.module.css";
import Image from "next/image";

type ImagenRef = { url: string; descripcion?: string };
type Post = {
  id: string;
  titulo: string;
  resumen: string | null;
  contenido: string;
  imagenPortada: string | null;
  imagenes: ImagenRef[] | null;
  videoUrl: string | null;
  publicado: boolean;
  fecha: string;
  autor: { usuario: { nombre: string }; especialidad: string };
};

function embedVideo(url: string) {
  // Convierte enlaces normales de YouTube en enlaces de incrustación
  const yt = url.match(/(?:youtu\.be\/|v=)([\w-]{11})/);
  if (yt) return `https://www.youtube.com/embed/${yt[1]}`;
  return url; // si ya es un link de embed (Vimeo, etc.) se usa tal cual
}

export default function BlogPostPage({ params }: { params: { slug: string } }) {
  const { data: session } = useSession();
  const rol = (session?.user as any)?.rol;
  const [post, setPost] = useState<Post | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    fetch(`/api/blog/${params.slug}`).then(async (r) => {
      if (r.ok) setPost(await r.json());
      else setError("No se encontró el artículo.");
    });
  }, [params.slug]);

  async function eliminar() {
    if (!post || !confirm("¿Eliminar este artículo del blog?")) return;
    const res = await fetch(`/api/blog/${params.slug}`, { method: "DELETE" });
    if (res.ok) window.location.href = "/blog";
  }

  if (error) return <div className="max-w-2xl mx-auto px-4 py-10"><p className="text-error text-sm">{error}</p></div>;
  if (!post) return <div className="max-w-2xl mx-auto px-4 py-10"><p className="text-inkmuted text-sm">Cargando...</p></div>;

  return (
    <div className={styles.publicSubpage}>
      <header className="border-b border-border bg-surface">
        <div className="max-w-2xl mx-auto px-4 py-3 flex items-center justify-between">
          <Link href="/blog" className="flex items-center gap-2">
            <Image src="/logo.png" alt="Intermed Guayana" width={140} height={40} className="h-9 w-auto" />
          </Link>
          {(rol === "MEDICO" || rol === "ADMIN") && (
            <button onClick={eliminar} className="btn-secondary px-3 py-1.5 text-xs" style={{ color: "var(--error)" }}>Eliminar</button>
          )}
        </div>
      </header>

      <main className="max-w-2xl mx-auto px-4 py-10">
        {!post.publicado && <span className="badge bg-accent/20 text-accent text-xs mb-3 inline-block">Borrador — no visible al público</span>}

        <h1 className="font-display text-3xl mb-2" style={{ color: "var(--primary)" }}>{post.titulo}</h1>
        <p className="text-inkmuted text-sm mb-6">
          Dr(a). {post.autor.usuario.nombre} · {post.autor.especialidad} · {new Date(post.fecha).toLocaleDateString("es-MX", { dateStyle: "long" })}
        </p>

        {post.imagenPortada && (
          <img src={post.imagenPortada} alt={post.titulo} className="w-full rounded-lg mb-6 max-h-96 object-cover" />
        )}

        <div className="prose text-sm leading-relaxed whitespace-pre-wrap mb-6">{post.contenido}</div>

        {post.videoUrl && (
          <div className="mb-6 aspect-video">
            <iframe src={embedVideo(post.videoUrl)} className="w-full h-full rounded-lg" allowFullScreen />
          </div>
        )}

        {post.imagenes && post.imagenes.length > 0 && (
          <div className="grid sm:grid-cols-2 gap-3 mb-6">
            {post.imagenes.map((img, i) => (
              <figure key={i}>
                <img src={img.url} alt={img.descripcion || ""} className="w-full rounded-lg" />
                {img.descripcion && <figcaption className="text-inkmuted text-xs mt-1">{img.descripcion}</figcaption>}
              </figure>
            ))}
          </div>
        )}

        <Link href="/blog" className="text-primary text-sm">← Volver al blog</Link>
      </main>
    </div>
  );
}
