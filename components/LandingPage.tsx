"use client";

import { useState, useEffect } from "react";
import Image from "next/image";
import Link from "next/link";

// ── Testimonios ───────────────────────────────────────────────────────────
// Reemplaza esto con comentarios reales de pacientes (con su permiso).
// La sección no se muestra si el arreglo está vacío — así nunca sale algo falso.
const TESTIMONIOS: { texto: string; autor: string }[] = [
  // { texto: "Después de meses con dolor ciático, en Intermed encontré alivio real.", autor: "María F." },
];

const TELEFONO = "584249307158"; // formato internacional sin "+", para el botón de llamar/WhatsApp

const TERAPIAS_MEDICAS = [
  { t: "Sueros multinutrientes", d: "Vitaminas y minerales por vía intravenosa para reforzar el estado nutricional." },
  { t: "Sueros de oligoelementos", d: "Aporte de minerales traza según necesidad evaluada por el médico." },
  { t: "Megadosis de vitamina C", d: "Concentraciones elevadas de vitamina C, con valoración médica previa obligatoria." },
  { t: "Terapias neurales", d: "Microinyecciones dirigidas al sistema nervioso autónomo." },
  { t: "Plasma Rico en Plaquetas (PRP)", d: "Medicina regenerativa a partir de tu propia sangre." },
  { t: "Terapia de quelación", d: "Tratamiento para metales pesados; otros usos son de carácter investigativo." },
  { t: "Desintoxicación", d: "Acompañamiento a los procesos naturales de eliminación del cuerpo." },
  { t: "Cóctel para manejo del dolor", d: "Combinación intravenosa definida por el médico según tu caso." },
];

const TRATAMIENTOS_ESTETICOS = [
  { t: "Limpieza facial", d: "Piel más luminosa, libre de impurezas." },
  { t: "Masaje relajante", d: "Para liberar el estrés acumulado." },
  { t: "Masaje descontracturante", d: "Alivia tensión y contracturas musculares." },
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
    fetch("/api/blog").then((r) => r.ok && r.json()).then((data) => data && setPosts(data));
  }, []);

  // Busca si existe un artículo del blog cuyo título coincida con la terapia,
  // para enlazar "Leer más" directo a ese artículo en vez de a la lista general.
  function buscarArticulo(nombreTerapia: string) {
    const post = posts.find((p) => p.titulo.toLowerCase().includes(nombreTerapia.toLowerCase().split(" (")[0]));
    return post ? `/blog/${post.slug}` : "/blog";
  }

  return (
    <div className="bg-bg">
      {/* Nav */}
      <header className="border-b border-border bg-surface sticky top-0 z-10">
        <div className="max-w-5xl mx-auto px-4 py-3 flex items-center justify-between">
          <Image src="/logo.png" alt="Intermed Guayana" width={160} height={45} className="h-9 sm:h-10 w-auto" priority />
          <nav className="flex items-center gap-3 sm:gap-5 text-sm">
            <a href="#terapias" className="hidden sm:inline hover:text-primary">Terapias</a>
            <Link href="/blog" className="hidden sm:inline hover:text-primary">Blog</Link>
            <a href={`tel:+${TELEFONO}`} className="hidden sm:inline hover:text-primary">0424-9307158</a>
            <a href="#solicitar-cita" className="btn-primary px-4 py-1.5 text-sm">Agendar</a>
          </nav>
        </div>
      </header>

      {/* Hero — enfoque profesional, sin mención de precio */}
      <section className="max-w-4xl mx-auto px-4 pt-14 pb-10 sm:pt-20 sm:pb-14 text-center">
        <p className="text-xs font-medium tracking-wide uppercase mb-3" style={{ color: "var(--accent)" }}>
          Medicina alternativa e integrativa · Puerto Ordaz
        </p>
        <h1 className="font-display text-3xl sm:text-5xl leading-tight mb-5" style={{ color: "var(--primary)" }}>
          Medicina complementaria, con el rigor de una clínica tradicional
        </h1>
        <p className="text-inkmuted text-base sm:text-lg max-w-xl mx-auto mb-8">
          Evaluación médica previa, historial clínico digital y seguimiento personalizado en cada
          terapia — para que cada tratamiento responda a tu caso, no a una fórmula genérica.
        </p>
        <div className="flex flex-wrap justify-center gap-3">
          <a href="#solicitar-cita" className="btn-primary px-7 py-3 text-sm font-medium">Agenda tu evaluación</a>
          <a href={`tel:+${TELEFONO}`} className="btn-secondary px-7 py-3 text-sm font-medium">📞 Llamar ahora</a>
        </div>
      </section>

      {/* Beneficios */}
      <section className="max-w-5xl mx-auto px-4 py-10">
        <div className="grid sm:grid-cols-3 gap-5">
          {[
            { t: "Evaluación médica previa", d: "Ninguna terapia se aplica sin que el médico determine antes si es apta para ti, y en qué dosis." },
            { t: "Historial clínico digital", d: "Expediente, recetas e informes documentados como en cualquier clínica seria — nada de memoria ni papeles sueltos." },
            { t: "Comunicación directa", d: "Recetas, órdenes de examen e informes, enviados directo a tu WhatsApp o correo." },
          ].map((s) => (
            <div key={s.t} className="card p-6">
              <h3 className="font-display text-lg mb-2" style={{ color: "var(--primary)" }}>{s.t}</h3>
              <p className="text-inkmuted text-sm">{s.d}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Terapias médicas */}
      <section id="terapias" className="max-w-5xl mx-auto px-4 py-12">
        <h2 className="font-display text-2xl text-center mb-2" style={{ color: "var(--primary)" }}>
          Nuestras terapias médicas
        </h2>
        <p className="text-inkmuted text-sm text-center mb-8 max-w-2xl mx-auto">
          Terapias intravenosas y de medicina complementaria, aplicadas siempre bajo evaluación
          médica individual.
        </p>
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
          {TERAPIAS_MEDICAS.map((s) => (
            <div key={s.t} className="card p-5">
              <h3 className="font-medium text-sm mb-1.5" style={{ color: "var(--primary)" }}>{s.t}</h3>
              <p className="text-inkmuted text-xs mb-3">{s.d}</p>
              <Link href={buscarArticulo(s.t)} className="text-xs font-medium" style={{ color: "var(--accent)" }}>
                Leer más →
              </Link>
            </div>
          ))}
        </div>
        <div className="card p-4 text-center" style={{ background: "rgba(11,40,68,.03)" }}>
          <p className="text-inkmuted text-xs max-w-2xl mx-auto">
            Previo a la aplicación de cualquier suero o terapia, el paciente debe ser evaluado por el
            médico tratante, quien determinará si puede recibir el tratamiento, la dosis y el tipo de
            terapia más adecuados para su caso.
          </p>
        </div>
      </section>

      {/* Tratamientos estéticos */}
      <section className="max-w-5xl mx-auto px-4 py-10">
        <h2 className="font-display text-2xl text-center mb-2" style={{ color: "var(--primary)" }}>
          También cuidamos tu piel y tu bienestar
        </h2>
        <p className="text-inkmuted text-sm text-center mb-8 max-w-xl mx-auto">
          Tratamientos de belleza y masajes terapéuticos, con ficha de seguimiento y recomendaciones
          personalizadas después de cada sesión.
        </p>
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {TRATAMIENTOS_ESTETICOS.map((s) => (
            <div key={s.t} className="card p-5 text-center">
              <h3 className="font-medium text-sm mb-1" style={{ color: "var(--primary)" }}>{s.t}</h3>
              <p className="text-inkmuted text-xs">{s.d}</p>
            </div>
          ))}
        </div>
        <div className="text-center mt-6">
          <a href="#solicitar-cita" className="btn-secondary px-6 py-2.5 text-sm font-medium">Consulta disponibilidad</a>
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
          <FormularioSolicitud />
        </div>
      </section>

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
            <Link href="/blog" className="hover:text-primary">Blog</Link>
            <Link href="/login" className="hover:text-primary">Portal de pacientes</Link>
          </div>
        </div>
      </footer>
    </div>
  );
}

function FormularioSolicitud() {
  const [form, setForm] = useState({ nombre: "", telefono: "", email: "", motivo: "", fechaPreferida: "" });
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

    const origen = new URLSearchParams(window.location.search).get("origen") || "web";

    const res = await fetch("/api/solicitudes-cita", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...form, origen }),
    });

    setEnviando(false);

    if (!res.ok) {
      const data = await res.json().catch(() => ({}));
      setError(data.error || "Error al enviar tu solicitud. Intenta de nuevo.");
      return;
    }

    // Abre WhatsApp directo con la clínica, con los datos ya redactados
    const mensaje = [
      `Hola, quiero agendar una cita en Intermed Guayana:`,
      ``,
      `Nombre: ${form.nombre}`,
      `Teléfono: ${form.telefono}`,
      form.email ? `Correo: ${form.email}` : "",
      form.fechaPreferida ? `Fecha de preferencia: ${form.fechaPreferida}` : "",
      form.motivo ? `Motivo: ${form.motivo}` : "",
    ].filter(Boolean).join("\n");

    window.open(`https://wa.me/${TELEFONO}?text=${encodeURIComponent(mensaje)}`, "_blank");

    setEnviado(true);
  }

  if (enviado) {
    return (
      <div className="text-center py-6">
        <p className="font-display text-lg mb-2" style={{ color: "var(--success)" }}>¡Listo!</p>
        <p className="text-inkmuted text-sm">
          Recibimos tu solicitud y te abrimos WhatsApp para confirmar directo con nosotros — si no
          se abrió, escríbenos al 0424-9307158.
        </p>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-3">
      <div>
        <label className="block text-sm font-medium mb-1">Nombre completo *</label>
        <input required className="input-field w-full px-3 py-2" value={form.nombre} onChange={(e) => set("nombre", e.target.value)} />
      </div>
      <div>
        <label className="block text-sm font-medium mb-1">Teléfono (con WhatsApp) *</label>
        <input required className="input-field w-full px-3 py-2" placeholder="04XX-XXXXXXX" value={form.telefono} onChange={(e) => set("telefono", e.target.value)} />
      </div>
      <div>
        <label className="block text-sm font-medium mb-1">Correo</label>
        <input type="email" className="input-field w-full px-3 py-2" value={form.email} onChange={(e) => set("email", e.target.value)} />
      </div>
      <div>
        <label className="block text-sm font-medium mb-1">¿Fecha de preferencia?</label>
        <input type="date" className="input-field w-full px-3 py-2" value={form.fechaPreferida} onChange={(e) => set("fechaPreferida", e.target.value)} />
      </div>
      <div>
        <label className="block text-sm font-medium mb-1">¿En qué podemos ayudarte?</label>
        <textarea rows={3} className="input-field w-full px-3 py-2" value={form.motivo} onChange={(e) => set("motivo", e.target.value)} />
      </div>
      {error && <p className="text-error text-sm">{error}</p>}
      <button type="submit" disabled={enviando} className="btn-primary w-full py-2.5 font-medium">
        {enviando ? "Enviando..." : "Enviar solicitud"}
      </button>
    </form>
  );
}
