"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import NavBar from "@/components/NavBar";
import { leerError } from "@/lib/fetchHelpers";

type Paciente = {
  id: string;
  numeroHistoria: string;
  nombreCompleto: string;
  fechaNacimiento: string;
  telefono: string | null;
  email: string | null;
};

export default function PacientesPage() {
  const [pacientes, setPacientes] = useState<Paciente[]>([]);
  const [q, setQ] = useState("");
  const [mostrarForm, setMostrarForm] = useState(false);
  const [cargando, setCargando] = useState(true);

  async function cargar(query = "") {
    setCargando(true);
    const res = await fetch(`/api/pacientes?q=${encodeURIComponent(query)}`);
    if (res.ok) setPacientes(await res.json());
    setCargando(false);
  }

  useEffect(() => {
    cargar();
  }, []);

  return (
    <div>
      <NavBar />
      <main className="max-w-3xl mx-auto px-4 py-10">
        <div className="flex items-center justify-between mb-6">
          <h1 className="font-display text-2xl">Pacientes</h1>
          <button onClick={() => setMostrarForm(!mostrarForm)} className="btn-primary px-4 py-2 text-sm font-medium">
            {mostrarForm ? "Cancelar" : "Registrar paciente"}
          </button>
        </div>

        {mostrarForm && (
          <NuevoPacienteForm
            onCreado={() => {
              setMostrarForm(false);
              cargar(q);
            }}
          />
        )}

        <div className="mb-4">
          <input
            className="input-field w-full px-3 py-2"
            placeholder="Buscar por nombre..."
            value={q}
            onChange={(e) => {
              setQ(e.target.value);
              cargar(e.target.value);
            }}
          />
        </div>

        {cargando ? (
          <p className="text-inkmuted text-sm">Cargando...</p>
        ) : pacientes.length === 0 ? (
          <p className="text-inkmuted text-sm">No hay pacientes registrados todavía.</p>
        ) : (
          <ul className="card divide-y divide-border">
            {pacientes.map((p) => (
              <li key={p.id}>
                <Link href={`/pacientes/${p.id}`} className="flex items-center justify-between px-4 py-3 hover:bg-bg">
                  <div>
                    <p className="font-medium">{p.nombreCompleto} <span className="text-inkmuted text-xs font-normal">· {p.numeroHistoria}</span></p>
                    <p className="text-inkmuted text-sm">{p.telefono || p.email || "Sin contacto"}</p>
                  </div>
                  <span className="text-inkmuted text-sm">Ver expediente →</span>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </main>
    </div>
  );
}

function NuevoPacienteForm({ onCreado }: { onCreado: () => void }) {
  const [form, setForm] = useState({
    nombreCompleto: "",
    cedula: "",
    ocupacion: "",
    fechaNacimiento: "",
    genero: "",
    telefono: "",
    email: "",
    direccion: "",
  });
  const [error, setError] = useState("");
  const [enviando, setEnviando] = useState(false);

  function set(campo: string, valor: string) {
    setForm((f) => ({ ...f, [campo]: valor }));
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setEnviando(true);
    setError("");

    const res = await fetch("/api/pacientes", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    });

    setEnviando(false);

    if (!res.ok) {
      setError(await leerError(res, "Error al registrar el paciente"));
      return;
    }

    onCreado();
  }

  return (
    <form onSubmit={handleSubmit} className="card p-5 mb-6 space-y-3">
      <div className="grid sm:grid-cols-2 gap-3">
        <div>
          <label className="block text-sm font-medium mb-1">Nombre completo *</label>
          <input required className="input-field w-full px-3 py-2" value={form.nombreCompleto} onChange={(e) => set("nombreCompleto", e.target.value)} />
        </div>
        <div>
          <label className="block text-sm font-medium mb-1">Fecha de nacimiento *</label>
          <input required type="date" className="input-field w-full px-3 py-2" value={form.fechaNacimiento} onChange={(e) => set("fechaNacimiento", e.target.value)} />
        </div>
        <div>
          <label className="block text-sm font-medium mb-1">Cédula de identidad</label>
          <input className="input-field w-full px-3 py-2" value={form.cedula} onChange={(e) => set("cedula", e.target.value)} />
        </div>
        <div>
          <label className="block text-sm font-medium mb-1">Ocupación</label>
          <input className="input-field w-full px-3 py-2" value={form.ocupacion} onChange={(e) => set("ocupacion", e.target.value)} />
        </div>
        <div>
          <label className="block text-sm font-medium mb-1">Teléfono</label>
          <input className="input-field w-full px-3 py-2" value={form.telefono} onChange={(e) => set("telefono", e.target.value)} />
        </div>
        <div>
          <label className="block text-sm font-medium mb-1">Correo</label>
          <input type="email" className="input-field w-full px-3 py-2" value={form.email} onChange={(e) => set("email", e.target.value)} />
        </div>
        <div className="sm:col-span-2">
          <label className="block text-sm font-medium mb-1">Dirección</label>
          <input className="input-field w-full px-3 py-2" value={form.direccion} onChange={(e) => set("direccion", e.target.value)} />
        </div>
      </div>

      {error && <p className="text-error text-sm">{error}</p>}

      <button type="submit" disabled={enviando} className="btn-primary px-4 py-2 text-sm font-medium">
        {enviando ? "Guardando..." : "Guardar paciente"}
      </button>
    </form>
  );
}
