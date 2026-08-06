"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import NavBar from "@/components/NavBar";
import { leerError } from "@/lib/fetchHelpers";

export default function NuevoPostPage() {
  const router = useRouter();
  const [titulo, setTitulo] = useState("");
  const [resumen, setResumen] = useState("");
  const [contenido, setContenido] = useState("");
  const [imagenPortada, setImagenPortada] = useState("");
  const [imagenes, setImagenes] = useState([{ url: "", descripcion: "" }]);
  const [videoUrl, setVideoUrl] = useState("");
  const [publicado, setPublicado] = useState(true);
  const [error, setError] = useState("");
  const [enviando, setEnviando] = useState(false);

  function actualizarImagen(i: number, campo: string, valor: string) {
    setImagenes((imgs) => imgs.map((img, idx) => idx === i ? { ...img, [campo]: valor } : img));
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setEnviando(true);
    setError("");

    const imagenesValidas = imagenes.filter((i) => i.url.trim());

    const res = await fetch("/api/blog", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        titulo, resumen, contenido, imagenPortada,
        imagenes: imagenesValidas.length > 0 ? imagenesValidas : null,
        videoUrl, publicado,
      }),
    });

    setEnviando(false);

    if (!res.ok) {
      setError(await leerError(res, "Error al publicar"));
      return;
    }

    const post = await res.json();
    router.push(`/blog/${post.slug}`);
  }

  return (
    <div>
      <NavBar />
      <main className="max-w-2xl mx-auto px-4 py-10">
        <h1 className="font-display text-2xl mb-1">Nuevo artículo del blog</h1>
        <p className="text-inkmuted text-sm mb-6">
          Para imágenes y videos, pega el enlace (ej. sube la imagen a un servicio como Imgur o
          Google Drive con acceso público, y pega el link aquí; para video, pega el enlace de
          YouTube).
        </p>

        <form onSubmit={handleSubmit} className="card p-5 space-y-4">
          <div>
            <label className="block text-sm font-medium mb-1">Título *</label>
            <input required className="input-field w-full px-3 py-2" value={titulo} onChange={(e) => setTitulo(e.target.value)} />
          </div>

          <div>
            <label className="block text-sm font-medium mb-1">Resumen corto</label>
            <input className="input-field w-full px-3 py-2" placeholder="Aparece en la lista del blog" value={resumen} onChange={(e) => setResumen(e.target.value)} />
          </div>

          <div>
            <label className="block text-sm font-medium mb-1">Contenido *</label>
            <textarea required rows={10} className="input-field w-full px-3 py-2" value={contenido} onChange={(e) => setContenido(e.target.value)} />
          </div>

          <div>
            <label className="block text-sm font-medium mb-1">Imagen de portada (URL)</label>
            <input className="input-field w-full px-3 py-2" placeholder="https://..." value={imagenPortada} onChange={(e) => setImagenPortada(e.target.value)} />
            {imagenPortada && <img src={imagenPortada} alt="Vista previa" className="mt-2 h-32 rounded-lg object-cover" />}
          </div>

          <div>
            <label className="block text-sm font-medium mb-2">Imágenes referenciales adicionales</label>
            <div className="space-y-2">
              {imagenes.map((img, i) => (
                <div key={i} className="grid grid-cols-2 gap-2">
                  <input placeholder="URL de la imagen" className="input-field px-2 py-1.5 text-sm" value={img.url} onChange={(e) => actualizarImagen(i, "url", e.target.value)} />
                  <input placeholder="Descripción (opcional)" className="input-field px-2 py-1.5 text-sm" value={img.descripcion} onChange={(e) => actualizarImagen(i, "descripcion", e.target.value)} />
                </div>
              ))}
            </div>
            <button type="button" onClick={() => setImagenes((imgs) => [...imgs, { url: "", descripcion: "" }])} className="btn-secondary px-3 py-1 text-xs mt-2">
              + Agregar otra imagen
            </button>
          </div>

          <div>
            <label className="block text-sm font-medium mb-1">Video (enlace de YouTube)</label>
            <input className="input-field w-full px-3 py-2" placeholder="https://youtube.com/watch?v=..." value={videoUrl} onChange={(e) => setVideoUrl(e.target.value)} />
          </div>

          <label className="flex items-center gap-2 text-sm">
            <input type="checkbox" checked={publicado} onChange={(e) => setPublicado(e.target.checked)} />
            Publicar de inmediato (desmarca para guardarlo como borrador)
          </label>

          {error && <p className="text-error text-sm">{error}</p>}

          <button type="submit" disabled={enviando} className="btn-primary px-4 py-2 text-sm font-medium">
            {enviando ? "Guardando..." : publicado ? "Publicar artículo" : "Guardar borrador"}
          </button>
        </form>
      </main>
    </div>
  );
}
