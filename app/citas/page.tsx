"use client";

import { useEffect, useState } from "react";
import NavBar from "@/components/NavBar";
import { leerError } from "@/lib/fetchHelpers";
import { enlaceWhatsAppCita, enlaceGoogleCalendar } from "@/lib/calendario";

type Cita = {
  id: string;
  fechaHora: string;
  motivo: string | null;
  estado: "PENDIENTE" | "CONFIRMADA" | "CANCELADA" | "COMPLETADA";
  paciente: { nombreCompleto: string; telefono: string | null };
  medico: { usuario: { nombre: string } };
};

type Medico = { id: string; nombre: string; especialidad: string };
type PacienteOpt = { id: string; nombreCompleto: string };

const ESTADO_ESTILO: Record<string, string> = {
  PENDIENTE: "bg-accent/20 text-accent",
  CONFIRMADA: "bg-success/20 text-success",
  CANCELADA: "bg-error/20 text-error",
  COMPLETADA: "bg-sage/30 text-inkmuted",
};

type Solicitud = {
  id: string;
  nombre: string;
  telefono: string;
  email: string | null;
  motivo: string | null;
  fechaPreferida: string | null;
  estado: "NUEVA" | "CONTACTADA" | "AGENDADA" | "DESCARTADA";
  origen: string | null;
  creadoEn: string;
};

export default function CitasPage() {
  const [citas, setCitas] = useState<Cita[]>([]);
  const [solicitudes, setSolicitudes] = useState<Solicitud[]>([]);
  const [mostrarForm, setMostrarForm] = useState(false);

  async function cargar() {
    const res = await fetch("/api/citas");
    if (res.ok) setCitas(await res.json());
  }

  async function cargarSolicitudes() {
    const res = await fetch("/api/solicitudes-cita");
    if (res.ok) setSolicitudes(await res.json());
  }

  useEffect(() => {
    cargar();
    cargarSolicitudes();
  }, []);

  async function cambiarEstadoSolicitud(id: string, estado: string) {
    await fetch(`/api/solicitudes-cita/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ estado }),
    });
    cargarSolicitudes();
  }

  async function cambiarEstado(id: string, estado: string) {
    await fetch(`/api/citas/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ estado }),
    });
    cargar();
  }

  return (
    <div>
      <NavBar />
      <main className="max-w-3xl mx-auto px-4 py-10">
        <div className="flex items-center justify-between mb-6">
          <h1 className="font-display text-2xl">Citas</h1>
          <button onClick={() => setMostrarForm(!mostrarForm)} className="btn-primary px-4 py-2 text-sm font-medium">
            {mostrarForm ? "Cancelar" : "Agendar cita"}
          </button>
        </div>

        {mostrarForm && <NuevaCitaForm onCreado={() => { setMostrarForm(false); cargar(); }} />}

        {solicitudes.filter((s) => s.estado === "NUEVA").length > 0 && (
          <div className="card p-4 mb-6" style={{ borderColor: "rgba(201,123,74,.5)", background: "rgba(201,123,74,.06)" }}>
            <p className="text-sm font-medium mb-3" style={{ color: "var(--accent)" }}>
              📥 {solicitudes.filter((s) => s.estado === "NUEVA").length} solicitud(es) nueva(s) desde la web / Instagram
            </p>
            <ul className="space-y-3">
              {solicitudes.filter((s) => s.estado === "NUEVA").map((s) => (
                <li key={s.id} className="text-sm border-t border-border pt-2 first:border-0 first:pt-0">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <p className="font-medium">{s.nombre} <span className="text-inkmuted text-xs font-normal">· {s.telefono}{s.origen ? ` · vía ${s.origen}` : ""}</span></p>
                      {s.motivo && <p className="text-inkmuted text-xs">{s.motivo}</p>}
                      {s.fechaPreferida && <p className="text-inkmuted text-xs">Prefiere: {new Date(s.fechaPreferida).toLocaleDateString("es-MX", { dateStyle: "medium" })}</p>}
                      <p className="text-inkmuted text-xs">{new Date(s.creadoEn).toLocaleString("es-MX", { dateStyle: "medium", timeStyle: "short" })}</p>
                    </div>
                    <div className="flex gap-1.5 shrink-0">
                      <a
                        href={`https://wa.me/${s.telefono.replace(/[^\d]/g, "")}?text=${encodeURIComponent(`Hola ${s.nombre}, te contactamos de Intermed Guayana por tu solicitud de cita. ¿Cuándo te viene bien?`)}`}
                        target="_blank" rel="noopener noreferrer"
                        className="btn-secondary px-2 py-1 text-xs"
                      >
                        WhatsApp
                      </a>
                      <button onClick={() => cambiarEstadoSolicitud(s.id, "CONTACTADA")} className="btn-secondary px-2 py-1 text-xs">Contactada</button>
                      <button onClick={() => cambiarEstadoSolicitud(s.id, "DESCARTADA")} className="btn-secondary px-2 py-1 text-xs" style={{ color: "var(--error)" }}>Descartar</button>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        )}

        {citas.length === 0 ? (
          <p className="text-inkmuted text-sm">No hay citas agendadas.</p>
        ) : (
          <ul className="space-y-3">
            {citas.map((c) => (
              <li key={c.id} className="card p-4 flex items-center justify-between">
                <div>
                  <p className="font-medium">{c.paciente.nombreCompleto}</p>
                  <p className="text-inkmuted text-sm">
                    {new Date(c.fechaHora).toLocaleString("es-MX", { dateStyle: "medium", timeStyle: "short" })}
                    {" · "}Dr(a). {c.medico.usuario.nombre}
                  </p>
                  {c.motivo && <p className="text-inkmuted text-sm">{c.motivo}</p>}
                </div>
                <div className="flex items-center gap-2">
                  <span className={`badge ${ESTADO_ESTILO[c.estado]}`}>{c.estado.toLowerCase()}</span>
                  {enlaceWhatsAppCita(c) && (
                    <a
                      href={enlaceWhatsAppCita(c)!}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="btn-secondary px-2 py-1 text-xs"
                      title="Enviar recordatorio por WhatsApp (incluye enlace de Google Calendar)"
                    >
                      📱 WhatsApp
                    </a>
                  )}
                  <a
                    href={enlaceGoogleCalendar(c)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn-secondary px-2 py-1 text-xs"
                    title="Agregar al Google Calendar"
                  >
                    📅 Calendario
                  </a>
                  {c.estado === "PENDIENTE" && (
                    <button onClick={() => cambiarEstado(c.id, "CONFIRMADA")} className="btn-secondary px-2 py-1 text-xs">Confirmar</button>
                  )}
                  {c.estado !== "CANCELADA" && c.estado !== "COMPLETADA" && (
                    <button onClick={() => cambiarEstado(c.id, "CANCELADA")} className="btn-secondary px-2 py-1 text-xs">Cancelar</button>
                  )}
                  {c.estado === "CONFIRMADA" && (
                    <button onClick={() => cambiarEstado(c.id, "COMPLETADA")} className="btn-secondary px-2 py-1 text-xs">Completada</button>
                  )}
                </div>
              </li>
            ))}
          </ul>
        )}
      </main>
    </div>
  );
}

function NuevaCitaForm({ onCreado }: { onCreado: () => void }) {
  const [medicos, setMedicos] = useState<Medico[]>([]);
  const [pacientesOpts, setPacientesOpts] = useState<PacienteOpt[]>([]);
  const [buscaPaciente, setBuscaPaciente] = useState("");
  const [form, setForm] = useState({ pacienteId: "", medicoId: "", fecha: "", hora: "", motivo: "" });
  const [error, setError] = useState("");
  const [enviando, setEnviando] = useState(false);

  useEffect(() => {
    fetch("/api/medicos").then((r) => r.json()).then(setMedicos);
  }, []);

  useEffect(() => {
    const t = setTimeout(() => {
      fetch(`/api/pacientes?q=${encodeURIComponent(buscaPaciente)}`).then((r) => r.json()).then(setPacientesOpts);
    }, 250);
    return () => clearTimeout(t);
  }, [buscaPaciente]);

  function set(campo: string, valor: string) {
    setForm((f) => ({ ...f, [campo]: valor }));
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!form.pacienteId) { setError("Selecciona un paciente de la lista"); return; }
    setEnviando(true);
    setError("");

    const res = await fetch("/api/citas", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        pacienteId: form.pacienteId,
        medicoId: form.medicoId,
        fechaHora: `${form.fecha}T${form.hora}`,
        motivo: form.motivo,
      }),
    });

    setEnviando(false);

    if (!res.ok) {
      setError(await leerError(res, "Error al agendar la cita"));
      return;
    }
    onCreado();
  }

  return (
    <form onSubmit={handleSubmit} className="card p-5 mb-6 space-y-3">
      <div>
        <label className="block text-sm font-medium mb-1">Paciente *</label>
        <input
          className="input-field w-full px-3 py-2"
          placeholder="Buscar paciente por nombre..."
          value={buscaPaciente}
          onChange={(e) => setBuscaPaciente(e.target.value)}
        />
        {pacientesOpts.length > 0 && buscaPaciente && (
          <ul className="card mt-1 max-h-40 overflow-auto">
            {pacientesOpts.map((p) => (
              <li
                key={p.id}
                onClick={() => { set("pacienteId", p.id); setBuscaPaciente(p.nombreCompleto); setPacientesOpts([]); }}
                className="px-3 py-2 hover:bg-bg cursor-pointer text-sm"
              >
                {p.nombreCompleto}
              </li>
            ))}
          </ul>
        )}
      </div>

      <div>
        <label className="block text-sm font-medium mb-1">Médico *</label>
        <select required className="input-field w-full px-3 py-2" value={form.medicoId} onChange={(e) => set("medicoId", e.target.value)}>
          <option value="">Selecciona...</option>
          {medicos.map((m) => (
            <option key={m.id} value={m.id}>{m.nombre} — {m.especialidad}</option>
          ))}
        </select>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="block text-sm font-medium mb-1">Fecha *</label>
          <input required type="date" className="input-field w-full px-3 py-2" value={form.fecha} onChange={(e) => set("fecha", e.target.value)} />
        </div>
        <div>
          <label className="block text-sm font-medium mb-1">Hora *</label>
          <input required type="time" className="input-field w-full px-3 py-2" value={form.hora} onChange={(e) => set("hora", e.target.value)} />
        </div>
      </div>

      <div>
        <label className="block text-sm font-medium mb-1">Motivo</label>
        <input className="input-field w-full px-3 py-2" value={form.motivo} onChange={(e) => set("motivo", e.target.value)} />
      </div>

      {error && <p className="text-error text-sm">{error}</p>}

      <button type="submit" disabled={enviando} className="btn-primary px-4 py-2 text-sm font-medium">
        {enviando ? "Agendando..." : "Agendar cita"}
      </button>
    </form>
  );
}
