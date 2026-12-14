"use client";

import { useEffect, useState } from "react";
import { useSession } from "next-auth/react";
import Link from "next/link";
import styles from "@/components/LandingPage.module.css";
import Image from "next/image";

type Post = {
  slug: string;
  titulo: string;
  resumen: string | null;
  imagenPortada: string | null;
  publicado: boolean;
  fecha: string;
  autor: { usuario: { nombre: string } };
};

export default function BlogListPage() {
  const { data: session } = useSession();
  const rol = (session?.user as any)?.rol;
  const [posts, setPosts] = useState<Post[]>([]);

  useEffect(() => {
    fetch("/api/blog").then((r) => r.ok ? r.json() : []).then((data) => { if (Array.isArray(data)) setPosts(data); }).catch(() => undefined);
  }, []);

  return (
    <div className={styles.publicSubpage}>
      <header className="border-b border-border bg-surface">
        <div className="max-w-4xl mx-auto px-4 py-3 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2">
            <Image src="/logo.png" alt="Intermed Guayana" width={140} height={40} className="h-9 w-auto" />
          </Link>
          <nav className="flex items-center gap-4 text-sm">
            <Link href="/" className="hover:text-primary">Inicio</Link>
            {(rol === "MEDICO" || rol === "ADMIN") && (
              <Link href="/blog/nuevo" className="btn-primary px-4 py-1.5">Nuevo artículo</Link>
            )}
            {!session && <Link href="/login" className="btn-secondary px-4 py-1.5">Portal</Link>}
          </nav>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-4 py-10">
        <div className={styles.subHero}><h1 className="text-3xl mb-2">Blog de salud</h1><p>Artículos y recursos de Intermed Guayana.</p></div>

        {posts.length === 0 ? (
          <p className="text-inkmuted text-sm">Todavía no hay artículos publicados.</p>
        ) : (
          <div className="grid sm:grid-cols-2 gap-5">
            {posts.map((p) => (
              <Link key={p.slug} href={`/blog/${p.slug}`} className="card overflow-hidden block hover:border-primary transition-colors">
                {p.imagenPortada && <img src={p.imagenPortada} alt={p.titulo} className="w-full h-40 object-cover" />}
                <div className="p-4">
                  <div className="flex items-center gap-2 mb-1">
                    <p className="font-medium">{p.titulo}</p>
                    {!p.publicado && <span className="badge bg-accent/20 text-accent text-xs">borrador</span>}
                  </div>
                  {p.resumen && <p className="text-inkmuted text-sm line-clamp-2">{p.resumen}</p>}
                  <p className="text-inkmuted text-xs mt-2">
                    Dr(a). {p.autor.usuario.nombre} · {new Date(p.fecha).toLocaleDateString("es-MX", { dateStyle: "medium" })}
                  </p>
                </div>
              </Link>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
