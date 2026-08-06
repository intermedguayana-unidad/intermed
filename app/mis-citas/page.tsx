"use client";

import { useEffect, useState } from "react";
import NavBar from "@/components/NavBar";
import { leerError } from "@/lib/fetchHelpers";
import { enlaceGoogleCalendar } from "@/lib/calendario";

type Cita = {
  id: string;
  fechaHora: string;
  motivo: string | null;
  estado: string;
  paciente: { nombreCompleto: string };
  medico: { usuario: { nombre: string } };
};
type Medico = { id: string; nombre: string; especialidad: string };

const ESTADO_ESTILO: Record<string, string> = {
  PENDIENTE: "bg-accent/20 text-accent",
  CONFIRMADA: "bg-success/20 text-success",
  CANCELADA: "bg-error/20 text-error",
  COMPLETADA: "bg-sage/30 text-inkmuted",
};

export default function MisCitasPage() {
  const [citas, setCitas] = useState<Cita[]>([]);
  const [medicos, setMedicos] = useState<Medico[]>([]);
  const [mostrarForm, setMostrarForm] = useState(false);
  const [form, setForm] = useState({ medicoId: "", fecha: "", hora: "", motivo: "" });
  const [error, setError] = useState("");
  const [enviando, setEnviando] = useState(false);

  async function cargar() {
    const res = await fetch("/api/citas");
    if (res.ok) setCitas(await res.json());
  }

  useEffect(() => {
    cargar();
    fetch("/api/medicos").then((r) => r.json()).then(setMedicos);
  }, []);

  async function cancelar(id: string) {
    await fetch(`/api/citas/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ estado: "CANCELADA" }),
    });
    cargar();
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setEnviando(true);
    setError("");
    const res = await fetch("/api/citas", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ medicoId: form.medicoId, fechaHora: `${form.fecha}T${form.hora}`, motivo: form.motivo }),
    });
    setEnviando(false);
    if (!res.ok) {
      setError(await leerError(res, "Error al solicitar la cita"));
      return;
    }
    setMostrarForm(false);
    setForm({ medicoId: "", fecha: "", hora: "", motivo: "" });
    cargar();
  }

  return (
    <div>
      <NavBar />
      <main className="max-w-2xl mx-auto px-4 py-10">
        <div className="flex items-center justify-between mb-6">
          <h1 className="font-display text-2xl">Mis citas</h1>
          <button onClick={() => setMostrarForm(!mostrarForm)} className="btn-primary px-4 py-2 text-sm font-medium">
            {mostrarForm ? "Cancelar" : "Solicitar cita"}
          </button>
        </div>

        {mostrarForm && (
          <form onSubmit={handleSubmit} className="card p-5 mb-6 space-y-3">
            <div>
              <label className="block text-sm font-medium mb-1">Médico *</label>
              <select required className="input-field w-full px-3 py-2" value={form.medicoId} onChange={(e) => setForm((f) => ({ ...f, medicoId: e.target.value }))}>
                <option value="">Selecciona...</option>
                {medicos.map((m) => (
                  <option key={m.id} value={m.id}>{m.nombre} — {m.especialidad}</option>
                ))}
              </select>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-sm font-medium mb-1">Fecha *</label>
                <input required type="date" className="input-field w-full px-3 py-2" value={form.fecha} onChange={(e) => setForm((f) => ({ ...f, fecha: e.target.value }))} />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Hora *</label>
                <input required type="time" className="input-field w-full px-3 py-2" value={form.hora} onChange={(e) => setForm((f) => ({ ...f, hora: e.target.value }))} />
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Motivo</label>
              <input className="input-field w-full px-3 py-2" value={form.motivo} onChange={(e) => setForm((f) => ({ ...f, motivo: e.target.value }))} />
            </div>
            {error && <p className="text-error text-sm">{error}</p>}
            <button type="submit" disabled={enviando} className="btn-primary px-4 py-2 text-sm font-medium">
              {enviando ? "Enviando..." : "Solicitar cita"}
            </button>
          </form>
        )}

        {citas.length === 0 ? (
          <p className="text-inkmuted text-sm">No tienes citas registradas.</p>
        ) : (
          <ul className="space-y-3">
            {citas.map((c) => (
              <li key={c.id} className="card p-4 flex items-center justify-between">
                <div>
                  <p className="font-medium">Dr(a). {c.medico.usuario.nombre}</p>
                  <p className="text-inkmuted text-sm">
                    {new Date(c.fechaHora).toLocaleString("es-MX", { dateStyle: "medium", timeStyle: "short" })}
                  </p>
                  {c.motivo && <p className="text-inkmuted text-sm">{c.motivo}</p>}
                </div>
                <div className="flex items-center gap-2">
                  <span className={`badge ${ESTADO_ESTILO[c.estado]}`}>{c.estado.toLowerCase()}</span>
                  <a
                    href={enlaceGoogleCalendar(c)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn-secondary px-2 py-1 text-xs"
                    title="Agregar a Google Calendar"
                  >
                    📅 Calendario
                  </a>
                  {(c.estado === "PENDIENTE" || c.estado === "CONFIRMADA") && (
                    <button onClick={() => cancelar(c.id)} className="btn-secondary px-2 py-1 text-xs">Cancelar</button>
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
