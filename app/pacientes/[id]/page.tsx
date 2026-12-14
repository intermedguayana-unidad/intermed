"use client";

import { useEffect, useState } from "react";
import { useSession } from "next-auth/react";
import NavBar from "@/components/NavBar";
import HistoriaMedicaGuiada from "@/components/HistoriaMedicaGuiada";
import { leerError } from "@/lib/fetchHelpers";
import CompartirDocumento from "@/components/CompartirDocumento";
import { PLANTILLAS_POST_TRATAMIENTO, TIPO_TRATAMIENTO_LABEL } from "@/lib/plantillasEstetica";

type Entrada = {
  id: string;
  fecha: string;
  motivoConsulta: string;
  sintomas: string | null;
  diagnostico: string | null;
  tratamiento: string | null;
  observaciones: string | null;
  medico: { usuario: { nombre: string } };
};

type Paciente = {
  id: string;
  numeroHistoria: string;
  nombreCompleto: string;
  cedula: string | null;
  ocupacion: string | null;
  fechaNacimiento: string;
  genero: string | null;
  telefono: string | null;
  email: string | null;
  direccion: string | null;
  alergias: string | null;
  antecedentesPersonales: string | null;
  enfermedadesCronicas: string | null;
  antecedentesQuirurgicos: string | null;
  habitosTabaquicos: string | null;
  medicamentosActuales: string | null;
  tipoSangre: string | null;
  contactoEmergenciaNombre: string | null;
  contactoEmergenciaTelefono: string | null;
  entradas: Entrada[];
  recetas: Receta[];
  ordenesExamen: OrdenExamen[];
  informes: Informe[];
  historiasEsteticas: HistoriaEstetica[];
};

type Receta = {
  id: string;
  fecha: string;
  indicaciones: string;
  medicamentos: { nombre: string; dosis: string; frecuencia: string; duracion: string }[];
  medico: { usuario: { nombre: string } };
};

type OrdenExamen = {
  id: string;
  fecha: string;
  examenes: { nombre: string; indicaciones: string }[];
  medico: { usuario: { nombre: string } };
};

type Informe = {
  id: string;
  fecha: string;
  titulo: string;
  medico: { usuario: { nombre: string } };
};

type HistoriaEstetica = {
  id: string;
  fecha: string;
  tipoTratamiento: string;
  otroTratamiento: string | null;
  esteticista: { usuario: { nombre: string } };
};

export default function ExpedientePage({ params }: { params: { id: string } }) {
  const { data: session } = useSession();
  const rol = (session?.user as any)?.rol;
  const [paciente, setPaciente] = useState<Paciente | null>(null);
  const [mostrarForm, setMostrarForm] = useState(false);
  const [mostrarRecetaForm, setMostrarRecetaForm] = useState(false);
  const [mostrarOrdenForm, setMostrarOrdenForm] = useState(false);
  const [mostrarInformeForm, setMostrarInformeForm] = useState(false);
  const [mostrarEsteticaForm, setMostrarEsteticaForm] = useState(false);
  const [editando, setEditando] = useState(false);
  const [error, setError] = useState("");

  async function cargar() {
    setError("");
    try {
      const res = await fetch(`/api/pacientes/${params.id}`);
      if (res.ok) {
        setPaciente(await res.json());
      } else {
        setError(await leerError(res, "No se pudo cargar el expediente"));
      }
    } catch {
      setError("No se pudo conectar con el servidor. Revisa tu conexión e intenta de nuevo.");
    }
  }

  useEffect(() => {
    cargar();
  }, [params.id]);

  if (error) {
    return (
      <div>
        <NavBar />
        <main className="max-w-3xl mx-auto px-4 py-10">
          <p className="text-error text-sm mb-3">{error}</p>
          <button onClick={cargar} className="btn-secondary px-4 py-2 text-sm">Reintentar</button>
        </main>
      </div>
    );
  }

  if (!paciente) {
    return (
      <div>
        <NavBar />
        <main className="max-w-3xl mx-auto px-4 py-10">
          <p className="text-inkmuted text-sm">Cargando expediente...</p>
        </main>
      </div>
    );
  }

  const edad = Math.floor(
    (Date.now() - new Date(paciente.fechaNacimiento).getTime()) / (365.25 * 24 * 3600 * 1000)
  );

  return (
    <div>
      <NavBar />
      <main className="max-w-3xl mx-auto px-4 py-10">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="font-display text-2xl">{paciente.nombreCompleto}</h1>
            <p className="text-inkmuted text-sm mb-6">
              {paciente.numeroHistoria} · {edad} años · {paciente.cedula || "sin cédula"} · {paciente.telefono || "sin teléfono"} · {paciente.email || "sin correo"}
              {paciente.direccion && <> · {paciente.direccion}</>}
              {paciente.ocupacion && <> · {paciente.ocupacion}</>}
            </p>
          </div>
          {(rol === "MEDICO" || rol === "PERSONAL" || rol === "ADMIN") && (
            <button onClick={() => setEditando(!editando)} className="btn-secondary px-3 py-1.5 text-sm">
              {editando ? "Cancelar" : "Editar datos"}
            </button>
          )}
        </div>

        {editando && (
          <EditarPacienteForm
            paciente={paciente}
            onGuardado={() => {
              setEditando(false);
              cargar();
            }}
          />
        )}

        {(rol === "MEDICO" || rol === "ADMIN") && <HistoriaMedicaGuiada key={paciente.id} pacienteId={paciente.id} />}

        {rol !== "ESTETICISTA" && (
        <section className="card p-5 mb-6">
          <h2 className="font-medium mb-3">Información clínica general</h2>
          <dl className="grid sm:grid-cols-2 gap-3 text-sm">
            <Dato etiqueta="Tipo de sangre" valor={paciente.tipoSangre} />
            <Dato etiqueta="Alergias" valor={paciente.alergias} />
            <Dato etiqueta="Antecedentes personales" valor={paciente.antecedentesPersonales} />
            <Dato etiqueta="Enfermedades crónicas" valor={paciente.enfermedadesCronicas} />
            <Dato etiqueta="Antecedentes quirúrgicos" valor={paciente.antecedentesQuirurgicos} />
            <Dato etiqueta="Hábitos tabáquicos / otros" valor={paciente.habitosTabaquicos} />
            <Dato etiqueta="Medicamentos actuales" valor={paciente.medicamentosActuales} />
            <Dato etiqueta="Contacto de emergencia" valor={paciente.contactoEmergenciaNombre ? `${paciente.contactoEmergenciaNombre} (${paciente.contactoEmergenciaTelefono || "sin teléfono"})` : null} />
          </dl>
        </section>
        )}

        {rol !== "ESTETICISTA" && (
        <>
        <div className="flex items-center justify-between mb-4">
          <h2 className="font-display text-lg">Historial de consultas</h2>
          {(rol === "MEDICO" || rol === "ADMIN") && (
            <button onClick={() => setMostrarForm(!mostrarForm)} className="btn-primary px-4 py-2 text-sm font-medium">
              {mostrarForm ? "Cancelar" : "Nueva consulta"}
            </button>
          )}
        </div>

        {mostrarForm && (
          <NuevaEntradaForm
            pacienteId={paciente.id}
            onCreado={() => {
              setMostrarForm(false);
              cargar();
            }}
          />
        )}

        {paciente.entradas.length === 0 ? (
          <p className="text-inkmuted text-sm">Todavía no hay consultas registradas.</p>
        ) : (
          <ol className="space-y-4">
            {paciente.entradas.map((e) => (
              <li key={e.id} className="card p-5">
                <div className="flex items-center justify-between mb-2">
                  <p className="font-medium">{e.motivoConsulta}</p>
                  <span className="text-inkmuted text-xs font-mono-data">
                    {new Date(e.fecha).toLocaleDateString("es-MX", { day: "2-digit", month: "short", year: "numeric" })}
                  </span>
                </div>
                <p className="text-inkmuted text-xs mb-3">Dr(a). {e.medico.usuario.nombre}</p>
                <dl className="text-sm space-y-1">
                  <Dato etiqueta="Enfermedad actual" valor={e.sintomas} inline />
                  <Dato etiqueta="Diagnóstico" valor={e.diagnostico} inline />
                  <Dato etiqueta="Tratamiento" valor={e.tratamiento} inline />
                  <Dato etiqueta="Observaciones" valor={e.observaciones} inline />
                </dl>
              </li>
            ))}
          </ol>
        )}

        <div className="flex items-center justify-between mb-4 mt-10">
          <h2 className="font-display text-lg">Recetas</h2>
          {(rol === "MEDICO" || rol === "ADMIN") && (
            <button onClick={() => setMostrarRecetaForm(!mostrarRecetaForm)} className="btn-primary px-4 py-2 text-sm font-medium">
              {mostrarRecetaForm ? "Cancelar" : "Nueva receta"}
            </button>
          )}
        </div>

        {mostrarRecetaForm && (
          <NuevaRecetaForm
            pacienteId={paciente.id}
            onCreado={() => {
              setMostrarRecetaForm(false);
              cargar();
            }}
          />
        )}

        {paciente.recetas.length === 0 ? (
          <p className="text-inkmuted text-sm">Todavía no hay recetas emitidas.</p>
        ) : (
          <ul className="space-y-3">
            {paciente.recetas.map((r) => (
              <li key={r.id} className="card p-4 flex items-center justify-between">
                <div>
                  <p className="font-medium">{r.medicamentos.map((m) => m.nombre).join(", ")}</p>
                  <p className="text-inkmuted text-sm">
                    {new Date(r.fecha).toLocaleDateString("es-MX", { day: "2-digit", month: "short", year: "numeric" })} · Dr(a). {r.medico.usuario.nombre}
                  </p>
                </div>
                <div className="flex gap-2 items-center">
                  <a href={`/recetas/${r.id}/imprimir`} target="_blank" className="btn-secondary px-3 py-1.5 text-sm">Ver / imprimir</a>
                  <CompartirDocumento tipo="receta" id={r.id} tieneEmail={!!paciente.email} tieneTelefono={!!paciente.telefono} />
                </div>
              </li>
            ))}
          </ul>
        )}

        <div className="flex items-center justify-between mb-4 mt-10">
          <h2 className="font-display text-lg">Órdenes de exámenes</h2>
          {(rol === "MEDICO" || rol === "ADMIN") && (
            <button onClick={() => setMostrarOrdenForm(!mostrarOrdenForm)} className="btn-primary px-4 py-2 text-sm font-medium">
              {mostrarOrdenForm ? "Cancelar" : "Nueva orden"}
            </button>
          )}
        </div>

        {mostrarOrdenForm && (
          <NuevaOrdenForm
            pacienteId={paciente.id}
            onCreado={() => {
              setMostrarOrdenForm(false);
              cargar();
            }}
          />
        )}

        {paciente.ordenesExamen.length === 0 ? (
          <p className="text-inkmuted text-sm">Todavía no hay órdenes de exámenes.</p>
        ) : (
          <ul className="space-y-3">
            {paciente.ordenesExamen.map((o) => (
              <li key={o.id} className="card p-4 flex items-center justify-between">
                <div>
                  <p className="font-medium">{o.examenes.map((e) => e.nombre).join(", ")}</p>
                  <p className="text-inkmuted text-sm">
                    {new Date(o.fecha).toLocaleDateString("es-MX", { day: "2-digit", month: "short", year: "numeric" })} · Dr(a). {o.medico.usuario.nombre}
                  </p>
                </div>
                <a href={`/ordenes-examen/${o.id}/imprimir`} target="_blank" className="btn-secondary px-3 py-1.5 text-sm">
                  Ver / imprimir
                </a>
              </li>
            ))}
          </ul>
        )}

        <div className="flex items-center justify-between mb-4 mt-10">
          <h2 className="font-display text-lg">Informes</h2>
          {(rol === "MEDICO" || rol === "ADMIN") && (
            <button onClick={() => setMostrarInformeForm(!mostrarInformeForm)} className="btn-primary px-4 py-2 text-sm font-medium">
              {mostrarInformeForm ? "Cancelar" : "Nuevo informe"}
            </button>
          )}
        </div>

        {mostrarInformeForm && (
          <NuevoInformeForm
            pacienteId={paciente.id}
            onCreado={() => {
              setMostrarInformeForm(false);
              cargar();
            }}
          />
        )}

        {paciente.informes.length === 0 ? (
          <p className="text-inkmuted text-sm">
            Todavía no hay informes. Recuerda: el paciente solo puede ver el informe que redactes aquí,
            no el detalle interno del historial de consultas.
          </p>
        ) : (
          <ul className="space-y-3">
            {paciente.informes.map((inf) => (
              <li key={inf.id} className="card p-4 flex items-center justify-between">
                <div>
                  <p className="font-medium">{inf.titulo}</p>
                  <p className="text-inkmuted text-sm">
                    {new Date(inf.fecha).toLocaleDateString("es-MX", { day: "2-digit", month: "short", year: "numeric" })} · Dr(a). {inf.medico.usuario.nombre}
                  </p>
                </div>
                <div className="flex gap-2 items-center">
                  <a href={`/informes/${inf.id}/imprimir`} target="_blank" className="btn-secondary px-3 py-1.5 text-sm">Ver / imprimir</a>
                  <CompartirDocumento tipo="informe" id={inf.id} tieneEmail={!!paciente.email} tieneTelefono={!!paciente.telefono} />
                </div>
              </li>
            ))}
          </ul>
        )}
        </>
        )}

        {(rol === "ESTETICISTA" || rol === "ADMIN" || rol === "MEDICO") && (
          <>
            <div className="flex items-center justify-between mb-4 mt-10">
              <h2 className="font-display text-lg">Historia estética</h2>
              {(rol === "ESTETICISTA" || rol === "ADMIN") && (
                <button onClick={() => setMostrarEsteticaForm(!mostrarEsteticaForm)} className="btn-primary px-4 py-2 text-sm font-medium">
                  {mostrarEsteticaForm ? "Cancelar" : "Nueva ficha"}
                </button>
              )}
            </div>

            {mostrarEsteticaForm && (
              <NuevaHistoriaEsteticaForm
                pacienteId={paciente.id}
                onCreado={() => {
                  setMostrarEsteticaForm(false);
                  cargar();
                }}
              />
            )}

            {paciente.historiasEsteticas.length === 0 ? (
              <p className="text-inkmuted text-sm">Todavía no hay fichas de estética registradas.</p>
            ) : (
              <ul className="space-y-3">
                {paciente.historiasEsteticas.map((h) => (
                  <li key={h.id} className="card p-4 flex items-center justify-between">
                    <div>
                      <p className="font-medium">{TIPO_TRATAMIENTO_LABEL[h.tipoTratamiento] || h.otroTratamiento || h.tipoTratamiento}</p>
                      <p className="text-inkmuted text-sm">
                        {new Date(h.fecha).toLocaleDateString("es-MX", { day: "2-digit", month: "short", year: "numeric" })} · {h.esteticista.usuario.nombre}
                      </p>
                    </div>
                    <a href={`/historia-estetica/${h.id}/imprimir`} target="_blank" className="btn-secondary px-3 py-1.5 text-sm">Ver / imprimir</a>
                  </li>
                ))}
              </ul>
            )}
          </>
        )}
      </main>
    </div>
  );
}

function NuevaOrdenForm({ pacienteId, onCreado }: { pacienteId: string; onCreado: () => void }) {
  const [examenes, setExamenes] = useState([{ nombre: "", indicaciones: "" }]);
  const [diagnosticoPresuntivo, setDiagnosticoPresuntivo] = useState("");
  const [notas, setNotas] = useState("");
  const [error, setError] = useState("");
  const [enviando, setEnviando] = useState(false);

  function actualizar(i: number, campo: string, valor: string) {
    setExamenes((ex) => ex.map((e, idx) => (idx === i ? { ...e, [campo]: valor } : e)));
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setEnviando(true);
    setError("");

    const res = await fetch(`/api/pacientes/${pacienteId}/ordenes-examen`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ examenes, diagnosticoPresuntivo, notas }),
    });

    setEnviando(false);

    if (!res.ok) {
      setError(await leerError(res, "Error al guardar la orden"));
      return;
    }

    const orden = await res.json();
    onCreado();
    window.open(`/ordenes-examen/${orden.id}/imprimir`, "_blank");
  }

  return (
    <form onSubmit={handleSubmit} className="card p-5 mb-6 space-y-4">
      <div>
        <label className="block text-sm font-medium mb-2">Exámenes / estudios solicitados</label>
        <div className="space-y-2">
          {examenes.map((ex, i) => (
            <div key={i} className="grid grid-cols-2 gap-2">
              <input placeholder="Nombre del examen" required className="input-field px-2 py-1.5 text-sm" value={ex.nombre} onChange={(e) => actualizar(i, "nombre", e.target.value)} />
              <input placeholder="Indicaciones (opcional)" className="input-field px-2 py-1.5 text-sm" value={ex.indicaciones} onChange={(e) => actualizar(i, "indicaciones", e.target.value)} />
            </div>
          ))}
        </div>
        <button type="button" onClick={() => setExamenes((ex) => [...ex, { nombre: "", indicaciones: "" }])} className="btn-secondary px-3 py-1 text-xs mt-2">
          + Agregar otro
        </button>
      </div>

      <div>
        <label className="block text-sm font-medium mb-1">Diagnóstico presuntivo</label>
        <input className="input-field w-full px-3 py-2" value={diagnosticoPresuntivo} onChange={(e) => setDiagnosticoPresuntivo(e.target.value)} />
      </div>

      <div>
        <label className="block text-sm font-medium mb-1">Notas</label>
        <textarea className="input-field w-full px-3 py-2" rows={2} value={notas} onChange={(e) => setNotas(e.target.value)} />
      </div>

      {error && <p className="text-error text-sm">{error}</p>}

      <button type="submit" disabled={enviando} className="btn-primary px-4 py-2 text-sm font-medium">
        {enviando ? "Guardando..." : "Guardar y abrir para imprimir"}
      </button>
    </form>
  );
}

function NuevoInformeForm({ pacienteId, onCreado }: { pacienteId: string; onCreado: () => void }) {
  const [titulo, setTitulo] = useState("Informe médico");
  const [contenido, setContenido] = useState("");
  const [diagnostico, setDiagnostico] = useState("");
  const [planTerapeutico, setPlanTerapeutico] = useState("");
  const [medicamentos, setMedicamentos] = useState([{ nombre: "", dosis: "", frecuencia: "" }]);
  const [duracionTratamiento, setDuracionTratamiento] = useState("");
  const [indicacionesAdministracion, setIndicacionesAdministracion] = useState("");
  const [recomendaciones, setRecomendaciones] = useState("");
  const [error, setError] = useState("");
  const [enviando, setEnviando] = useState(false);

  function actualizarMed(i: number, campo: string, valor: string) {
    setMedicamentos((m) => m.map((med, idx) => (idx === i ? { ...med, [campo]: valor } : med)));
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setEnviando(true);
    setError("");

    const medsValidos = medicamentos.filter((m) => m.nombre.trim());

    const res = await fetch(`/api/pacientes/${pacienteId}/informes`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        titulo, contenido, diagnostico, planTerapeutico,
        medicamentos: medsValidos.length > 0 ? medsValidos : null,
        duracionTratamiento, indicacionesAdministracion, recomendaciones,
      }),
    });

    setEnviando(false);

    if (!res.ok) {
      setError(await leerError(res, "Error al guardar el informe"));
      return;
    }

    const informe = await res.json();
    onCreado();
    window.open(`/informes/${informe.id}/imprimir`, "_blank");
  }

  return (
    <form onSubmit={handleSubmit} className="card p-5 mb-6 space-y-3">
      <p className="text-inkmuted text-xs">Este informe lo puede ver el paciente desde su cuenta — se imprime con el pie de página de la clínica.</p>

      <div>
        <label className="block text-sm font-medium mb-1">Título *</label>
        <input required className="input-field w-full px-3 py-2" value={titulo} onChange={(e) => setTitulo(e.target.value)} />
      </div>
      <div>
        <label className="block text-sm font-medium mb-1">Contenido / descripción *</label>
        <textarea required rows={4} className="input-field w-full px-3 py-2" value={contenido} onChange={(e) => setContenido(e.target.value)} />
      </div>
      <div>
        <label className="block text-sm font-medium mb-1">Diagnóstico</label>
        <textarea rows={2} className="input-field w-full px-3 py-2" value={diagnostico} onChange={(e) => setDiagnostico(e.target.value)} />
      </div>
      <div>
        <label className="block text-sm font-medium mb-1">Plan terapéutico y conducta</label>
        <textarea rows={3} className="input-field w-full px-3 py-2" value={planTerapeutico} onChange={(e) => setPlanTerapeutico(e.target.value)} />
      </div>

      <div>
        <label className="block text-sm font-medium mb-2">Medicamentos</label>
        <div className="space-y-2">
          {medicamentos.map((m, i) => (
            <div key={i} className="grid grid-cols-3 gap-2">
              <input placeholder="Nombre" className="input-field px-2 py-1.5 text-sm" value={m.nombre} onChange={(e) => actualizarMed(i, "nombre", e.target.value)} />
              <input placeholder="Dosis" className="input-field px-2 py-1.5 text-sm" value={m.dosis} onChange={(e) => actualizarMed(i, "dosis", e.target.value)} />
              <input placeholder="Frecuencia" className="input-field px-2 py-1.5 text-sm" value={m.frecuencia} onChange={(e) => actualizarMed(i, "frecuencia", e.target.value)} />
            </div>
          ))}
        </div>
        <button type="button" onClick={() => setMedicamentos((m) => [...m, { nombre: "", dosis: "", frecuencia: "" }])} className="btn-secondary px-3 py-1 text-xs mt-2">
          + Agregar otro
        </button>
      </div>

      <div>
        <label className="block text-sm font-medium mb-1">Duración del tratamiento</label>
        <input className="input-field w-full px-3 py-2" placeholder="Ej. 30 días, 3 meses" value={duracionTratamiento} onChange={(e) => setDuracionTratamiento(e.target.value)} />
      </div>
      <div>
        <label className="block text-sm font-medium mb-1">Indicaciones de administración</label>
        <textarea rows={2} className="input-field w-full px-3 py-2" value={indicacionesAdministracion} onChange={(e) => setIndicacionesAdministracion(e.target.value)} />
      </div>
      <div>
        <label className="block text-sm font-medium mb-1">Recomendaciones</label>
        <textarea rows={2} className="input-field w-full px-3 py-2" value={recomendaciones} onChange={(e) => setRecomendaciones(e.target.value)} />
      </div>

      {error && <p className="text-error text-sm">{error}</p>}

      <button type="submit" disabled={enviando} className="btn-primary px-4 py-2 text-sm font-medium">
        {enviando ? "Guardando..." : "Guardar y abrir para imprimir"}
      </button>
    </form>
  );
}

function NuevaRecetaForm({ pacienteId, onCreado }: { pacienteId: string; onCreado: () => void }) {
  const [medicamentos, setMedicamentos] = useState([{ nombre: "", dosis: "", frecuencia: "", duracion: "" }]);
  const [indicaciones, setIndicaciones] = useState("");
  const [notas, setNotas] = useState("");
  const [error, setError] = useState("");
  const [enviando, setEnviando] = useState(false);

  function actualizarMedicamento(i: number, campo: string, valor: string) {
    setMedicamentos((meds) => meds.map((m, idx) => (idx === i ? { ...m, [campo]: valor } : m)));
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setEnviando(true);
    setError("");

    const res = await fetch(`/api/pacientes/${pacienteId}/recetas`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ medicamentos, indicaciones, notas }),
    });

    setEnviando(false);

    if (!res.ok) {
      setError(await leerError(res, "Error al guardar la receta"));
      return;
    }

    const receta = await res.json();
    onCreado();
    window.open(`/recetas/${receta.id}/imprimir`, "_blank");
  }

  return (
    <form onSubmit={handleSubmit} className="card p-5 mb-6 space-y-4">
      <div>
        <label className="block text-sm font-medium mb-2">Medicamentos / productos</label>
        <div className="space-y-2">
          {medicamentos.map((m, i) => (
            <div key={i} className="grid grid-cols-4 gap-2">
              <input placeholder="Nombre" required className="input-field px-2 py-1.5 text-sm" value={m.nombre} onChange={(e) => actualizarMedicamento(i, "nombre", e.target.value)} />
              <input placeholder="Dosis" className="input-field px-2 py-1.5 text-sm" value={m.dosis} onChange={(e) => actualizarMedicamento(i, "dosis", e.target.value)} />
              <input placeholder="Frecuencia" className="input-field px-2 py-1.5 text-sm" value={m.frecuencia} onChange={(e) => actualizarMedicamento(i, "frecuencia", e.target.value)} />
              <input placeholder="Duración" className="input-field px-2 py-1.5 text-sm" value={m.duracion} onChange={(e) => actualizarMedicamento(i, "duracion", e.target.value)} />
            </div>
          ))}
        </div>
        <button
          type="button"
          onClick={() => setMedicamentos((m) => [...m, { nombre: "", dosis: "", frecuencia: "", duracion: "" }])}
          className="btn-secondary px-3 py-1 text-xs mt-2"
        >
          + Agregar otro
        </button>
      </div>

      <div>
        <label className="block text-sm font-medium mb-1">Indicaciones generales</label>
        <textarea className="input-field w-full px-3 py-2" rows={2} value={indicaciones} onChange={(e) => setIndicaciones(e.target.value)} />
      </div>

      <div>
        <label className="block text-sm font-medium mb-1">Notas</label>
        <textarea className="input-field w-full px-3 py-2" rows={2} value={notas} onChange={(e) => setNotas(e.target.value)} />
      </div>

      {error && <p className="text-error text-sm">{error}</p>}

      <button type="submit" disabled={enviando} className="btn-primary px-4 py-2 text-sm font-medium">
        {enviando ? "Guardando..." : "Guardar y abrir para imprimir"}
      </button>
    </form>
  );
}

function EditarPacienteForm({ paciente, onGuardado }: { paciente: Paciente; onGuardado: () => void }) {
  const [form, setForm] = useState({
    nombreCompleto: paciente.nombreCompleto,
    cedula: paciente.cedula || "",
    ocupacion: paciente.ocupacion || "",
    fechaNacimiento: paciente.fechaNacimiento ? paciente.fechaNacimiento.slice(0, 10) : "",
    telefono: paciente.telefono || "",
    email: paciente.email || "",
    direccion: paciente.direccion || "",
    genero: paciente.genero || "",
    tipoSangre: paciente.tipoSangre || "",
    alergias: paciente.alergias || "",
    antecedentesPersonales: paciente.antecedentesPersonales || "",
    enfermedadesCronicas: paciente.enfermedadesCronicas || "",
    antecedentesQuirurgicos: paciente.antecedentesQuirurgicos || "",
    habitosTabaquicos: paciente.habitosTabaquicos || "",
    medicamentosActuales: paciente.medicamentosActuales || "",
    contactoEmergenciaNombre: paciente.contactoEmergenciaNombre || "",
    contactoEmergenciaTelefono: paciente.contactoEmergenciaTelefono || "",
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

    const res = await fetch(`/api/pacientes/${paciente.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    });

    setEnviando(false);

    if (!res.ok) {
      setError(await leerError(res, "Error al guardar los cambios"));
      return;
    }
    onGuardado();
  }

  return (
    <form onSubmit={handleSubmit} className="card p-5 mb-6 space-y-3">
      <p className="text-inkmuted text-xs">Corrige cualquier dato incorrecto del paciente. El número de historia ({paciente.numeroHistoria}) no se puede cambiar.</p>
      <div className="grid sm:grid-cols-2 gap-3">
        <div>
          <label className="block text-sm font-medium mb-1">Nombre completo</label>
          <input className="input-field w-full px-3 py-2" value={form.nombreCompleto} onChange={(e) => set("nombreCompleto", e.target.value)} />
        </div>
        <div>
          <label className="block text-sm font-medium mb-1">Fecha de nacimiento</label>
          <input type="date" className="input-field w-full px-3 py-2" value={form.fechaNacimiento} onChange={(e) => set("fechaNacimiento", e.target.value)} />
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
          <input className="input-field w-full px-3 py-2" value={form.email} onChange={(e) => set("email", e.target.value)} />
        </div>
        <div>
          <label className="block text-sm font-medium mb-1">Dirección</label>
          <input className="input-field w-full px-3 py-2" value={form.direccion} onChange={(e) => set("direccion", e.target.value)} />
        </div>
        <div>
          <label className="block text-sm font-medium mb-1">Tipo de sangre</label>
          <input className="input-field w-full px-3 py-2" value={form.tipoSangre} onChange={(e) => set("tipoSangre", e.target.value)} />
        </div>
        <div>
          <label className="block text-sm font-medium mb-1">Alergias</label>
          <input className="input-field w-full px-3 py-2" value={form.alergias} onChange={(e) => set("alergias", e.target.value)} />
        </div>
        <div className="sm:col-span-2">
          <label className="block text-sm font-medium mb-1">Antecedentes personales</label>
          <textarea rows={2} className="input-field w-full px-3 py-2" value={form.antecedentesPersonales} onChange={(e) => set("antecedentesPersonales", e.target.value)} />
        </div>
        <div className="sm:col-span-2">
          <label className="block text-sm font-medium mb-1">Enfermedades crónicas</label>
          <div className="flex gap-3 mb-2 text-xs">
            {["HTA", "DM", "ASMA"].map((abrev) => (
              <label key={abrev} className="flex items-center gap-1">
                <input
                  type="checkbox"
                  checked={form.enfermedadesCronicas.split(",").map((s) => s.trim()).includes(abrev)}
                  onChange={(e) => {
                    const actuales = form.enfermedadesCronicas.split(",").map((s) => s.trim()).filter(Boolean);
                    const nuevas = e.target.checked ? [...actuales, abrev] : actuales.filter((a) => a !== abrev);
                    set("enfermedadesCronicas", nuevas.join(", "));
                  }}
                />
                {abrev}
              </label>
            ))}
          </div>
          <input className="input-field w-full px-3 py-2" placeholder="Puedes agregar otras además de las casillas de arriba" value={form.enfermedadesCronicas} onChange={(e) => set("enfermedadesCronicas", e.target.value)} />
        </div>
        <div className="sm:col-span-2">
          <label className="block text-sm font-medium mb-1">Antecedentes quirúrgicos</label>
          <textarea rows={2} className="input-field w-full px-3 py-2" value={form.antecedentesQuirurgicos} onChange={(e) => set("antecedentesQuirurgicos", e.target.value)} />
        </div>
        <div className="sm:col-span-2">
          <label className="block text-sm font-medium mb-1">Hábitos tabáquicos / otros hábitos</label>
          <input className="input-field w-full px-3 py-2" placeholder="Ej. Fumador 1 caj./día desde hace 10 años, consumo social de alcohol" value={form.habitosTabaquicos} onChange={(e) => set("habitosTabaquicos", e.target.value)} />
        </div>
        <div>
          <label className="block text-sm font-medium mb-1">Enfermedades crónicas</label>
          <input className="input-field w-full px-3 py-2" value={form.enfermedadesCronicas} onChange={(e) => set("enfermedadesCronicas", e.target.value)} />
        </div>
        <div>
          <label className="block text-sm font-medium mb-1">Medicamentos actuales</label>
          <input className="input-field w-full px-3 py-2" value={form.medicamentosActuales} onChange={(e) => set("medicamentosActuales", e.target.value)} />
        </div>
        <div>
          <label className="block text-sm font-medium mb-1">Contacto de emergencia</label>
          <input className="input-field w-full px-3 py-2" value={form.contactoEmergenciaNombre} onChange={(e) => set("contactoEmergenciaNombre", e.target.value)} />
        </div>
        <div>
          <label className="block text-sm font-medium mb-1">Teléfono de emergencia</label>
          <input className="input-field w-full px-3 py-2" value={form.contactoEmergenciaTelefono} onChange={(e) => set("contactoEmergenciaTelefono", e.target.value)} />
        </div>
      </div>

      {error && <p className="text-error text-sm">{error}</p>}

      <button type="submit" disabled={enviando} className="btn-primary px-4 py-2 text-sm font-medium">
        {enviando ? "Guardando..." : "Guardar cambios"}
      </button>
    </form>
  );
}

function NuevaHistoriaEsteticaForm({ pacienteId, onCreado }: { pacienteId: string; onCreado: () => void }) {
  const [tipoTratamiento, setTipoTratamiento] = useState("LIMPIEZA_FACIAL");
  const [otroTratamiento, setOtroTratamiento] = useState("");
  const [tipoPiel, setTipoPiel] = useState("");
  const [alergiasProductos, setAlergiasProductos] = useState("");
  const [contraindicaciones, setContraindicaciones] = useState("");
  const [tratamientosPrevios, setTratamientosPrevios] = useState("");
  const [zonaTratada, setZonaTratada] = useState("");
  const [productosUtilizados, setProductosUtilizados] = useState("");
  const [tecnicaAplicada, setTecnicaAplicada] = useState("");
  const [observaciones, setObservaciones] = useState("");
  const [recomendaciones, setRecomendaciones] = useState(PLANTILLAS_POST_TRATAMIENTO["LIMPIEZA_FACIAL"]);
  const [error, setError] = useState("");
  const [enviando, setEnviando] = useState(false);

  function cambiarTipo(tipo: string) {
    setTipoTratamiento(tipo);
    // Rellena la plantilla sugerida, pero el usuario la puede editar libremente
    setRecomendaciones(PLANTILLAS_POST_TRATAMIENTO[tipo] || "");
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setEnviando(true);
    setError("");

    const res = await fetch(`/api/pacientes/${pacienteId}/historia-estetica`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        tipoTratamiento, otroTratamiento, tipoPiel, alergiasProductos,
        contraindicaciones, tratamientosPrevios, zonaTratada,
        productosUtilizados, tecnicaAplicada, observaciones,
        recomendacionesPostTratamiento: recomendaciones,
      }),
    });

    setEnviando(false);

    if (!res.ok) {
      setError(await leerError(res, "Error al guardar la ficha"));
      return;
    }

    const historia = await res.json();
    onCreado();
    window.open(`/historia-estetica/${historia.id}/imprimir`, "_blank");
  }

  return (
    <form onSubmit={handleSubmit} className="card p-5 mb-6 space-y-4">
      <div>
        <label className="block text-sm font-medium mb-1">Tipo de tratamiento *</label>
        <select required className="input-field w-full px-3 py-2" value={tipoTratamiento} onChange={(e) => cambiarTipo(e.target.value)}>
          {Object.entries(TIPO_TRATAMIENTO_LABEL).map(([valor, label]) => (
            <option key={valor} value={valor}>{label}</option>
          ))}
        </select>
      </div>

      {tipoTratamiento === "OTRO" && (
        <div>
          <label className="block text-sm font-medium mb-1">¿Cuál tratamiento?</label>
          <input className="input-field w-full px-3 py-2" value={otroTratamiento} onChange={(e) => setOtroTratamiento(e.target.value)} />
        </div>
      )}

      <div className="border-t border-border pt-3">
        <p className="text-xs font-medium text-inkmuted mb-2 uppercase tracking-wide">Anamnesis estética</p>
        <div className="grid sm:grid-cols-2 gap-3">
          <div>
            <label className="block text-sm font-medium mb-1">Tipo de piel</label>
            <input className="input-field w-full px-3 py-2" placeholder="Ej. Grasa, seca, mixta, sensible" value={tipoPiel} onChange={(e) => setTipoPiel(e.target.value)} />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Alergias a productos</label>
            <input className="input-field w-full px-3 py-2" value={alergiasProductos} onChange={(e) => setAlergiasProductos(e.target.value)} />
          </div>
          <div className="sm:col-span-2">
            <label className="block text-sm font-medium mb-1">Contraindicaciones (embarazo, lesiones activas, etc.)</label>
            <input className="input-field w-full px-3 py-2" value={contraindicaciones} onChange={(e) => setContraindicaciones(e.target.value)} />
          </div>
          <div className="sm:col-span-2">
            <label className="block text-sm font-medium mb-1">Tratamientos previos relevantes</label>
            <input className="input-field w-full px-3 py-2" value={tratamientosPrevios} onChange={(e) => setTratamientosPrevios(e.target.value)} />
          </div>
        </div>
      </div>

      <div className="border-t border-border pt-3">
        <p className="text-xs font-medium text-inkmuted mb-2 uppercase tracking-wide">Detalle de la sesión</p>
        <div className="grid sm:grid-cols-2 gap-3">
          <div>
            <label className="block text-sm font-medium mb-1">Zona tratada</label>
            <input className="input-field w-full px-3 py-2" value={zonaTratada} onChange={(e) => setZonaTratada(e.target.value)} />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Productos utilizados</label>
            <input className="input-field w-full px-3 py-2" value={productosUtilizados} onChange={(e) => setProductosUtilizados(e.target.value)} />
          </div>
          <div className="sm:col-span-2">
            <label className="block text-sm font-medium mb-1">Técnica aplicada</label>
            <input className="input-field w-full px-3 py-2" value={tecnicaAplicada} onChange={(e) => setTecnicaAplicada(e.target.value)} />
          </div>
          <div className="sm:col-span-2">
            <label className="block text-sm font-medium mb-1">Observaciones</label>
            <textarea rows={2} className="input-field w-full px-3 py-2" value={observaciones} onChange={(e) => setObservaciones(e.target.value)} />
          </div>
        </div>
      </div>

      <div className="border-t border-border pt-3">
        <label className="block text-sm font-medium mb-1">Recomendaciones post-tratamiento (para imprimir y entregar) *</label>
        <p className="text-xs text-inkmuted mb-2">Se rellenó con una sugerencia según el tratamiento — edítala libremente antes de guardar.</p>
        <textarea required rows={8} className="input-field w-full px-3 py-2 font-mono text-xs" value={recomendaciones} onChange={(e) => setRecomendaciones(e.target.value)} />
      </div>

      {error && <p className="text-error text-sm">{error}</p>}

      <button type="submit" disabled={enviando} className="btn-primary px-4 py-2 text-sm font-medium">
        {enviando ? "Guardando..." : "Guardar y abrir para imprimir"}
      </button>
    </form>
  );
}

function Dato({ etiqueta, valor, inline }: { etiqueta: string; valor: string | null; inline?: boolean }) {
  if (!valor) return null;
  return inline ? (
    <div><span className="text-inkmuted">{etiqueta}: </span>{valor}</div>
  ) : (
    <div>
      <dt className="text-inkmuted">{etiqueta}</dt>
      <dd>{valor}</dd>
    </div>
  );
}

function NuevaEntradaForm({ pacienteId, onCreado }: { pacienteId: string; onCreado: () => void }) {
  const [form, setForm] = useState({
    motivoConsulta: "",
    sintomas: "",
    diagnostico: "",
    tratamiento: "",
    observaciones: "",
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

    const res = await fetch(`/api/pacientes/${pacienteId}/historial`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    });

    setEnviando(false);

    if (!res.ok) {
      setError(await leerError(res, "Error al guardar la consulta"));
      return;
    }

    onCreado();
  }

  return (
    <form onSubmit={handleSubmit} className="card p-5 mb-6 space-y-3">
      <div>
        <label className="block text-sm font-medium mb-1">Motivo de consulta *</label>
        <input required className="input-field w-full px-3 py-2" value={form.motivoConsulta} onChange={(e) => set("motivoConsulta", e.target.value)} />
      </div>
      <div>
        <label className="block text-sm font-medium mb-1">Enfermedad actual</label>
        <textarea className="input-field w-full px-3 py-2" rows={2} value={form.sintomas} onChange={(e) => set("sintomas", e.target.value)} />
      </div>
      <div>
        <label className="block text-sm font-medium mb-1">Diagnóstico</label>
        <textarea className="input-field w-full px-3 py-2" rows={2} value={form.diagnostico} onChange={(e) => set("diagnostico", e.target.value)} />
      </div>
      <div>
        <label className="block text-sm font-medium mb-1">Tratamiento</label>
        <textarea className="input-field w-full px-3 py-2" rows={2} value={form.tratamiento} onChange={(e) => set("tratamiento", e.target.value)} />
      </div>
      <div>
        <label className="block text-sm font-medium mb-1">Observaciones</label>
        <textarea className="input-field w-full px-3 py-2" rows={2} value={form.observaciones} onChange={(e) => set("observaciones", e.target.value)} />
      </div>

      {error && <p className="text-error text-sm">{error}</p>}

      <button type="submit" disabled={enviando} className="btn-primary px-4 py-2 text-sm font-medium">
        {enviando ? "Guardando..." : "Guardar consulta"}
      </button>
    </form>
  );
}
