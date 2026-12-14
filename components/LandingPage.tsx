"use client";

import { useState, useEffect } from "react";
import Image from "next/image";
import Link from "next/link";
import styles from "./LandingPage.module.css";
import { SERVICIOS } from "@/lib/intermedPublicServices";

// ── Testimonios ───────────────────────────────────────────────────────────
// Reemplaza esto con comentarios reales de pacientes (con su permiso).
// La sección no se muestra si el arreglo está vacío — así nunca sale algo falso.
const TESTIMONIOS: { texto: string; autor: string }[] = [
  // { texto: "Después de meses con dolor ciático, en Intermed encontré alivio real.", autor: "María F." },
];

const TELEFONO = "584249307158"; // formato internacional sin "+", para el botón de llamar/WhatsApp

const TRATAMIENTOS_ESTETICOS = [
  { t: "Limpieza facial", d: "Consulta opciones de cuidado facial según lo que buscas." },
  { t: "Masaje relajante", d: "Una sesión de cuidado y relajación." },
  { t: "Masaje descontracturante", d: "Consulta disponibilidad y si este servicio es adecuado para ti." },
  { t: "Tratamientos corporales", d: "Cuidado integral para tu piel y tu cuerpo." },
];

type Post = {
  slug: string;
  titulo: string;
  resumen: string | null;
  imagenPortada: string | null;
  fecha: string;
  autor: { usuario: { nombre: string } };
};

export default function LandingPage() {
  const [posts, setPosts] = useState<Post[]>([]);

  useEffect(() => {
    fetch("/api/blog").then((r) => r.ok && r.json()).then((data) => { if (Array.isArray(data)) setPosts(data); }).catch(() => undefined);
  }, []);

  const [tipo, setTipo] = useState<"medica" | "estetica">("medica");
  const contactoWhatsApp = process.env.NEXT_PUBLIC_INTERMED_WHATSAPP === "584249307158";
  return (
    <div className="bg-bg">
      <main className={styles.publicPage}>
      {/* Nav */}
      <header className="border-b border-border bg-surface sticky top-0 z-10">
        <div className="max-w-5xl mx-auto px-4 py-3 flex items-center justify-between">
          <Image src="/logo.png" alt="Intermed Guayana" width={160} height={45} className="h-9 sm:h-10 w-auto" priority />
          <nav className="flex items-center gap-3 sm:gap-5 text-sm">
            <a href="#terapias" className="hidden sm:inline hover:text-primary">Terapias</a>
            <a href="#estetica" className="hover:text-primary">Estética</a>
            {posts.length > 0 && <Link href="/blog" className="hidden sm:inline hover:text-primary">Blog</Link>}
            <a href={`tel:+${TELEFONO}`} className="hidden sm:inline hover:text-primary">0424-9307158</a>
            <a href="#solicitar-cita" className="btn-primary px-4 py-1.5 text-sm">Agendar</a>
          </nav>
        </div>
      </header>

      <section className={styles.hero}>
        <div className={styles.heroGrid}>
          <div>
            <p className={styles.kicker}>Intermed Guayana · Puerto Ordaz</p>
            <h1>Cuidamos tu salud y tu bienestar.</h1>
            <p>Consulta médica para dolor y bienestar, y un espacio separado de estética facial y corporal en Villa Antillana.</p>
            <div className={styles.actions}>
              {contactoWhatsApp
                ? <a href={`https://wa.me/${TELEFONO}?text=Hola%2C%20quisiera%20consultar%20disponibilidad%20para%20una%20cita.`} className={styles.primary} target="_blank" rel="noopener noreferrer">Agendar por WhatsApp</a>
                : <a href="#solicitar-cita" onClick={() => setTipo("medica")} className={styles.primary}>Pedir cita médica</a>}
              <a href="#estetica" className={styles.secondary}>Ver estética</a>
            </div>
          </div>
          <div className={styles.art} aria-hidden="true">
            <svg viewBox="0 0 640 500" preserveAspectRatio="xMidYMid slice">
              <rect width="640" height="500" fill="#9bbfaf" />
              <circle cx="430" cy="158" r="118" fill="#edf0de" />
              <path d="M-20 435C108 328 189 326 307 376S542 479 664 344V530H-20Z" fill="#456f61" />
              <path d="M-20 359C113 283 230 278 356 349S550 413 660 289" fill="none" stroke="#f0f3e7" strokeWidth="2" />
              <path d="M270 471c-88-82-87-134-76-200 62 32 92 101 76 200Zm17-22c18-85 67-122 126-139-11 60-52 119-126 139Z" fill="#cfdfcd" />
              <path d="M279 479c-11-79-11-137 32-204 31 66 8 153-32 204Z" fill="#f3f4e3" />
            </svg>
          </div>
        </div>
      </section>
      <div className={styles.location}>Villa Antillana, vía Brasil · Lunes a sábado · 8:00 a. m.–12:00 p. m. · Previa cita</div>

      {/* Beneficios */}
      <section className="max-w-5xl mx-auto px-4 py-10">
        <div className="grid sm:grid-cols-3 gap-5">
          {[
            { t: "Evaluación médica previa", d: "Ninguna terapia se aplica sin que el médico determine antes si es apta para ti, y en qué dosis." },
            { t: "Historial clínico digital", d: "Tu expediente, recetas e informes se gestionan por separado en el portal de pacientes." },
            { t: "Comunicación directa", d: "Recepción te orienta para reservar y te confirma la disponibilidad." },
          ].map((s) => (
            <div key={s.t} className="card p-6">
              <h3 className="font-display text-lg mb-2" style={{ color: "var(--primary)" }}>{s.t}</h3>
              <p className="text-inkmuted text-sm">{s.d}</p>
            </div>
          ))}
        </div>
      </section>

      <section id="terapias" className={styles.section}>
        <p className={styles.label}>Atención médica</p><h2>Empieza por una valoración</h2>
        <p>El equipo revisa tu caso antes de recomendar un tratamiento.</p>
        <div className={styles.tiles}>
          {SERVICIOS.map((servicio) => (
            <article key={servicio.slug} className={styles.card}>
              <h3>{servicio.titulo}</h3><p>{servicio.resumen}</p>
              <Link href={`/servicios/${servicio.slug}`}>Conocer la consulta</Link>
            </article>
          ))}
        </div>
      </section>
      <section id="estetica" className={styles.aesthetic}>
        <div className={styles.section}>
          <p className={styles.label}>Cuidado personal</p><h2>Estética facial y corporal</h2>
          <p>Elige tu consulta de estética por separado de la consulta médica.</p>
          <div className={styles.tiles}>
            {TRATAMIENTOS_ESTETICOS.map((s) => <article key={s.t} className={styles.card}><h3>{s.t}</h3><p>{s.d}</p></article>)}
          </div>
          <a href="#solicitar-cita" className={styles.primary} onClick={() => setTipo("estetica")}>Solicitar cita de estética</a>
        </div>
      </section>

      {/* Testimonios — solo aparece si hay contenido real cargado arriba */}
      {TESTIMONIOS.length > 0 && (
        <section className="max-w-5xl mx-auto px-4 py-10">
          <h2 className="font-display text-2xl text-center mb-8" style={{ color: "var(--primary)" }}>
            Lo que dicen nuestros pacientes
          </h2>
          <div className="grid sm:grid-cols-3 gap-5">
            {TESTIMONIOS.map((t, i) => (
              <div key={i} className="card p-6">
                <p className="text-sm italic mb-3">"{t.texto}"</p>
                <p className="text-inkmuted text-xs font-medium">— {t.autor}</p>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Blog preview */}
      {posts.length > 0 && (
        <section className="max-w-5xl mx-auto px-4 py-10">
          <div className="flex items-center justify-between mb-6">
            <h2 className="font-display text-2xl">Del blog</h2>
            <Link href="/blog" className="text-sm text-primary">Ver todos →</Link>
          </div>
          <div className="grid sm:grid-cols-3 gap-5">
            {posts.slice(0, 3).map((p) => (
              <Link key={p.slug} href={`/blog/${p.slug}`} className="card overflow-hidden block hover:border-primary transition-colors">
                {p.imagenPortada && (
                  <img src={p.imagenPortada} alt={p.titulo} className="w-full h-36 object-cover" />
                )}
                <div className="p-4">
                  <p className="font-medium text-sm mb-1">{p.titulo}</p>
                  {p.resumen && <p className="text-inkmuted text-xs line-clamp-2">{p.resumen}</p>}
                  <p className="text-inkmuted text-xs mt-2">Dr(a). {p.autor.usuario.nombre}</p>
                </div>
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* CTA final antes del formulario */}
      <section className="px-4">
        <div className="max-w-5xl mx-auto rounded-2xl px-6 py-10 text-center" style={{ background: "var(--primary)" }}>
          <h2 className="font-display text-2xl sm:text-3xl text-white mb-3">¿Listo para tu evaluación?</h2>
          <p className="text-white/80 text-sm mb-6 max-w-md mx-auto">
            Agenda tu cita y el médico define contigo el plan de tratamiento más adecuado para tu caso.
          </p>
          <a href="#solicitar-cita" className="inline-block px-7 py-3 rounded-lg text-sm font-medium" style={{ background: "var(--accent)", color: "white" }}>
            Solicitar mi cita
          </a>
        </div>
      </section>

      {/* Formulario de solicitud de cita */}
      <section id="solicitar-cita" className="max-w-lg mx-auto px-4 py-16">
        <div className="card p-6">
          <h2 className="font-display text-2xl mb-1" style={{ color: "var(--primary)" }}>Solicita tu cita</h2>
          <p className="text-inkmuted text-sm mb-5">Déjanos tus datos y te contactaremos por WhatsApp para coordinar el horario.</p>
          <FormularioSolicitud tipo={tipo} setTipo={setTipo} />
        </div>
      </section>

      </main>
      {/* Footer */}
      <footer className="border-t border-border bg-surface">
        <div className="max-w-5xl mx-auto px-4 py-8 flex flex-wrap items-center justify-between gap-4 text-sm text-inkmuted">
          <div>
            <p className="font-medium text-ink">Intermed Guayana</p>
            <p>Vía Brasil 01-20, Urb. Villa Antillana — Puerto Ordaz</p>
            <a href={`tel:+${TELEFONO}`} className="hover:text-primary">0424-9307158</a>
          </div>
          <div className="flex gap-4">
            <a href="https://instagram.com/intermedguayana" target="_blank" rel="noopener noreferrer" className="hover:text-primary">Instagram</a>
            {posts.length > 0 && <Link href="/blog" className="hover:text-primary">Blog</Link>}
            <Link href="/login" className="hover:text-primary">Portal de pacientes</Link>
          </div>
        </div>
      </footer>
    </div>
  );
}

function FormularioSolicitud({ tipo, setTipo }: { tipo: "medica" | "estetica"; setTipo: (tipo: "medica" | "estetica") => void }) {
  const [form, setForm] = useState({ nombre: "", telefono: "", fechaPreferida: "" });
  const [enviado, setEnviado] = useState(false);
  const [error, setError] = useState("");
  const [enviando, setEnviando] = useState(false);

  function set(campo: string, valor: string) {
    setForm((f) => ({ ...f, [campo]: valor }));
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setEnviando(true);
    setError("");

    const candidato = new URLSearchParams(window.location.search).get("origen") ?? "";
    const origen = /^(web|google|instagram|facebook|whatsapp)$/i.test(candidato) ? candidato.toLowerCase() : "web";

    try {
    const res = await fetch("/api/solicitudes-cita", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...form, origen, motivo: tipo === "estetica" ? "Estética facial y corporal" : "Consulta médica" }),
    });

    if (!res.ok) {
      const data = await res.json().catch(() => ({}));
      setError(data.error || "Error al enviar tu solicitud. Intenta de nuevo.");
      return;
    }

    setEnviado(true);
    } catch {
      setError("No pudimos enviar tu solicitud. Intenta de nuevo.");
    } finally {
      setEnviando(false);
    }
  }

  if (enviado) {
    return (
      <div className="text-center py-6">
        <p className="font-display text-lg mb-2" style={{ color: "var(--success)" }}>¡Listo!</p>
        <p className="text-inkmuted text-sm">
          Recibimos tu solicitud. Recepción te contactará para confirmar la disponibilidad.
        </p>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-3">
      <div>
        <label htmlFor="cita-nombre" className="block text-sm font-medium mb-1">Nombre completo *</label>
        <input required id="cita-nombre" autoComplete="name" maxLength={100} className="input-field w-full px-3 py-2" value={form.nombre} onChange={(e) => set("nombre", e.target.value)} />
      </div>
      <div>
        <label htmlFor="cita-telefono" className="block text-sm font-medium mb-1">Teléfono (con WhatsApp) *</label>
        <input required id="cita-telefono" type="tel" autoComplete="tel" maxLength={25} className="input-field w-full px-3 py-2" placeholder="04XX-XXXXXXX" value={form.telefono} onChange={(e) => set("telefono", e.target.value)} />
      </div>
      <div>
        <label htmlFor="cita-fecha" className="block text-sm font-medium mb-1">¿Fecha de preferencia?</label>
        <input id="cita-fecha" type="date" className="input-field w-full px-3 py-2" value={form.fechaPreferida} onChange={(e) => set("fechaPreferida", e.target.value)} />
      </div>
      <div>
        <label htmlFor="tipo-cita" className="block text-sm font-medium mb-1">Tipo de cita</label>
        <select id="tipo-cita" className="input-field w-full px-3 py-2" value={tipo} onChange={(e) => setTipo(e.target.value === "estetica" ? "estetica" : "medica")}>
          <option value="medica">Consulta médica</option><option value="estetica">Estética facial y corporal</option>
        </select>
        <p className="text-sm text-inkmuted mt-2">No incluyas síntomas, estudios ni documentos. Este formulario no confirma la cita.</p>
      </div>
      {error && <p className="text-error text-sm">{error}</p>}
      <button type="submit" disabled={enviando} className="btn-primary w-full py-2.5 font-medium">
        {enviando ? "Enviando..." : "Enviar solicitud"}
      </button>
    </form>
  );
}
