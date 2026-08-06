"use client";

import { useEffect, useState } from "react";
import NavBar from "@/components/NavBar";
import { leerError } from "@/lib/fetchHelpers";

type Usuario = { id: string; nombre: string; email: string; rol: string; activo: boolean };

const ROL_LABEL: Record<string, string> = {
  ADMIN: "Administrador",
  MEDICO: "Médico",
  PERSONAL: "Personal",
  PACIENTE: "Paciente",
  ESTETICISTA: "Esteticista",
};

export default function UsuariosPage() {
  const [usuarios, setUsuarios] = useState<Usuario[]>([]);
  const [editando, setEditando] = useState<string | null>(null);
  const [creando, setCreando] = useState(false);

  async function cargar() {
    const res = await fetch("/api/admin/usuarios");
    if (res.ok) setUsuarios(await res.json());
  }

  async function eliminar(id: string, nombre: string) {
    if (!confirm(`¿Eliminar la cuenta de ${nombre}?\n\nEsta acción no se puede deshacer. Si el usuario es un médico con consultas o recetas registradas, el sistema lo va a rechazar — en ese caso desactívalo en vez de eliminarlo.`)) return;
    const res = await fetch(`/api/admin/usuarios/${id}`, { method: "DELETE" });
    if (res.ok) cargar();
    else {
      const data = await res.json().catch(() => ({}));
      alert(data.error || "No se pudo eliminar el usuario.");
    }
  }

  useEffect(() => {
    cargar();
  }, []);

  return (
    <div>
      <NavBar />
      <main className="max-w-2xl mx-auto px-4 py-10">
        <div className="flex items-center justify-between mb-1">
          <h1 className="font-display text-2xl">Usuarios</h1>
          <button className="btn-primary px-4 py-2 text-sm font-medium" onClick={() => setCreando(!creando)}>
            {creando ? "Cancelar" : "Nuevo usuario"}
          </button>
        </div>
        <p className="text-inkmuted text-sm mb-6">Crea cuentas nuevas o corrige datos y contraseñas de las existentes.</p>

        {creando && (
          <NuevoUsuarioForm
            onCreado={() => {
              setCreando(false);
              cargar();
            }}
          />
        )}

        <ul className="space-y-3">
          {usuarios.map((u) =>
            editando === u.id ? (
              <EditarUsuarioForm
                key={u.id}
                usuario={u}
                onGuardado={() => {
                  setEditando(null);
                  cargar();
                }}
                onCancelar={() => setEditando(null)}
              />
            ) : (
              <li key={u.id} className="card p-4 flex items-center justify-between">
                <div>
                  <p className="font-medium">{u.nombre} {!u.activo && <span className="badge bg-error/20 text-error ml-1">inactivo</span>}</p>
                  <p className="text-inkmuted text-sm">{u.email} · {ROL_LABEL[u.rol]}</p>
                </div>
                <div className="flex gap-2">
                  <button className="btn-secondary px-3 py-1.5 text-sm" onClick={() => setEditando(u.id)}>Editar</button>
                  <button className="btn-secondary px-3 py-1.5 text-sm" style={{color:"var(--color-error)",borderColor:"rgba(180,72,58,.3)"}} onClick={() => eliminar(u.id, u.nombre)}>Eliminar</button>
                </div>
              </li>
            )
          )}
        </ul>
      </main>
    </div>
  );
}

function NuevoUsuarioForm({ onCreado }: { onCreado: () => void }) {
  const [form, setForm] = useState({ nombre: "", email: "", password: "", rol: "PERSONAL", especialidad: "", cedula: "" });
  const [pacientesOpts, setPacientesOpts] = useState<{ id: string; nombreCompleto: string; numeroHistoria: string }[]>([]);
  const [buscaPaciente, setBuscaPaciente] = useState("");
  const [pacienteId, setPacienteId] = useState("");
  const [error, setError] = useState("");
  const [enviando, setEnviando] = useState(false);

  function set(campo: string, valor: string) {
    setForm((f) => ({ ...f, [campo]: valor }));
  }

  useEffect(() => {
    if (form.rol !== "PACIENTE") return;
    const t = setTimeout(() => {
      fetch(`/api/pacientes?q=${encodeURIComponent(buscaPaciente)}&sinCuenta=1`).then((r) => r.json()).then(setPacientesOpts);
    }, 250);
    return () => clearTimeout(t);
  }, [buscaPaciente, form.rol]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (form.rol === "PACIENTE" && !pacienteId) {
      setError("Selecciona a qué paciente ya registrado pertenece esta cuenta");
      return;
    }
    setEnviando(true);
    setError("");

    const res = await fetch("/api/admin/usuarios", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...form, pacienteId: pacienteId || undefined }),
    });

    setEnviando(false);

    if (!res.ok) {
      setError(await leerError(res, "Error al crear el usuario"));
      return;
    }
    onCreado();
  }

  return (
    <form onSubmit={handleSubmit} className="card p-5 mb-6 space-y-3">
      <div className="grid sm:grid-cols-2 gap-3">
        <div>
          <label className="block text-sm font-medium mb-1">Nombre completo *</label>
          <input required className="input-field w-full px-3 py-2" value={form.nombre} onChange={(e) => set("nombre", e.target.value)} />
        </div>
        <div>
          <label className="block text-sm font-medium mb-1">Correo *</label>
          <input required type="email" className="input-field w-full px-3 py-2" value={form.email} onChange={(e) => set("email", e.target.value)} />
        </div>
        <div>
          <label className="block text-sm font-medium mb-1">Contraseña temporal *</label>
          <input required type="password" minLength={8} className="input-field w-full px-3 py-2" value={form.password} onChange={(e) => set("password", e.target.value)} />
        </div>
        <div>
          <label className="block text-sm font-medium mb-1">Rol *</label>
          <select className="input-field w-full px-3 py-2" value={form.rol} onChange={(e) => set("rol", e.target.value)}>
            <option value="PERSONAL">Personal</option>
            <option value="MEDICO">Médico</option>
            <option value="ESTETICISTA">Esteticista</option>
            <option value="ADMIN">Administrador</option>
            <option value="PACIENTE">Paciente</option>
          </select>
        </div>
      </div>

      {form.rol === "MEDICO" && (
        <div className="grid sm:grid-cols-2 gap-3">
          <div>
            <label className="block text-sm font-medium mb-1">Especialidad *</label>
            <input required className="input-field w-full px-3 py-2" placeholder="Ej. Acupuntura" value={form.especialidad} onChange={(e) => set("especialidad", e.target.value)} />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Cédula profesional</label>
            <input className="input-field w-full px-3 py-2" value={form.cedula} onChange={(e) => set("cedula", e.target.value)} />
          </div>
        </div>
      )}

      {form.rol === "ESTETICISTA" && (
        <div>
          <label className="block text-sm font-medium mb-1">Especialidad *</label>
          <input required className="input-field w-full px-3 py-2" placeholder="Ej. Cosmetología, Masoterapia" value={form.especialidad} onChange={(e) => set("especialidad", e.target.value)} />
        </div>
      )}

      {form.rol === "PACIENTE" && (
        <div>
          <label className="block text-sm font-medium mb-1">¿A qué paciente ya registrado pertenece? *</label>
          <input
            className="input-field w-full px-3 py-2"
            placeholder="Buscar por nombre (solo pacientes sin cuenta propia)..."
            value={buscaPaciente}
            onChange={(e) => setBuscaPaciente(e.target.value)}
          />
          {pacientesOpts.length > 0 && buscaPaciente && (
            <ul className="card mt-1 max-h-40 overflow-auto">
              {pacientesOpts.map((p) => (
                <li key={p.id} onClick={() => { setPacienteId(p.id); setBuscaPaciente(`${p.nombreCompleto} (${p.numeroHistoria})`); setPacientesOpts([]); }} className="px-3 py-2 hover:bg-bg cursor-pointer text-sm">
                  {p.nombreCompleto} <span className="text-inkmuted">· {p.numeroHistoria}</span>
                </li>
              ))}
            </ul>
          )}
          <p className="text-inkmuted text-xs mt-1">Si el paciente todavía no está registrado, primero créalo desde "Pacientes".</p>
        </div>
      )}

      {error && <p className="text-error text-sm">{error}</p>}

      <button type="submit" disabled={enviando} className="btn-primary px-4 py-2 text-sm font-medium">
        {enviando ? "Creando..." : "Crear usuario"}
      </button>
    </form>
  );
}

function EditarUsuarioForm({ usuario, onGuardado, onCancelar }: { usuario: Usuario; onGuardado: () => void; onCancelar: () => void }) {
  const [nombre, setNombre] = useState(usuario.nombre);
  const [email, setEmail] = useState(usuario.email);
  const [activo, setActivo] = useState(usuario.activo);
  const [nuevaPassword, setNuevaPassword] = useState("");
  const [error, setError] = useState("");
  const [enviando, setEnviando] = useState(false);
  const [eliminando, setEliminando] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setEnviando(true);
    setError("");

    const res = await fetch(`/api/admin/usuarios/${usuario.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ nombre, email, activo, nuevaPassword: nuevaPassword || undefined }),
    });

    setEnviando(false);

    if (!res.ok) {
      setError(await leerError(res, "Error al guardar"));
      return;
    }
    onGuardado();
  }

  async function handleEliminar() {
    if (!confirm(`¿Eliminar la cuenta de ${usuario.nombre}?\n\nEsta acción no se puede deshacer.\n\nSi el usuario es un médico con consultas o recetas registradas, el sistema lo rechazará — en ese caso, desactívalo en vez de eliminarlo.`)) return;
    setEliminando(true);
    setError("");

    const res = await fetch(`/api/admin/usuarios/${usuario.id}`, { method: "DELETE" });
    setEliminando(false);

    if (!res.ok) {
      const data = await res.json().catch(() => ({}));
      setError(data.error || "No se pudo eliminar el usuario.");
      return;
    }
    onGuardado();
  }

  return (
    <form onSubmit={handleSubmit} className="card p-4 space-y-3">
      <div className="grid sm:grid-cols-2 gap-3">
        <div>
          <label className="block text-sm font-medium mb-1">Nombre</label>
          <input className="input-field w-full px-3 py-2" value={nombre} onChange={(e) => setNombre(e.target.value)} />
        </div>
        <div>
          <label className="block text-sm font-medium mb-1">Correo</label>
          <input className="input-field w-full px-3 py-2" value={email} onChange={(e) => setEmail(e.target.value)} />
        </div>
      </div>

      <label className="flex items-center gap-2 text-sm">
        <input type="checkbox" checked={activo} onChange={(e) => setActivo(e.target.checked)} />
        Cuenta activa (desmarca para bloquear el acceso sin borrar al usuario)
      </label>

      <div>
        <label className="block text-sm font-medium mb-1">Restablecer contraseña (opcional)</label>
        <input type="password" placeholder="Déjalo vacío para no cambiarla" className="input-field w-full px-3 py-2" value={nuevaPassword} onChange={(e) => setNuevaPassword(e.target.value)} />
      </div>

      {error && <p className="text-error text-sm">{error}</p>}

      <div className="flex gap-2">
        <button type="submit" disabled={enviando} className="btn-primary px-4 py-2 text-sm font-medium">
          {enviando ? "Guardando..." : "Guardar cambios"}
        </button>
        <button type="button" onClick={onCancelar} className="btn-secondary px-4 py-2 text-sm">Cancelar</button>
      </div>

      {/* Zona de peligro — separada visualmente */}
      <div className="border-t border-border pt-3 mt-1">
        <p className="text-xs text-inkmuted mb-2">Zona de peligro</p>
        <button
          type="button"
          disabled={eliminando}
          onClick={handleEliminar}
          className="btn-secondary px-4 py-2 text-sm w-full"
          style={{ color: "var(--error)", borderColor: "rgba(180,72,58,.4)" }}
        >
          {eliminando ? "Eliminando..." : `Eliminar cuenta de ${usuario.nombre}`}
        </button>
      </div>
    </form>
  );
}
