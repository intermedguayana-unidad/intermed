"use client";

import { useEffect, useState } from "react";
import React from "react";
import NavBar from "@/components/NavBar";
import { leerError } from "@/lib/fetchHelpers";
import CompartirDocumento from "@/components/CompartirDocumento";

type Linea = { descripcion: string; cantidad: number; precioUnit: number; productoId?: string };
type Abono = { id: string; monto: string; metodo: string; fecha: string; notas: string | null };
type Pago = {
  id: string; numeroFactura: string; estado: string;
  lineas: Linea[]; subtotal: string; descuento: string;
  iva: string; ivaMonro: string; total: string;
  monto: string; concepto: string; metodo: string; fecha: string; notas: string | null;
  fechaRecordatorio: string | null;
  abonos: Abono[];
  medico: { usuario: { nombre: string } } | null;
  paciente: { nombreCompleto: string; email: string | null; telefono: string | null };
};
type PacienteOpt = { id: string; nombreCompleto: string; email?: string; telefono?: string };

const METODO_LABEL: Record<string, string> = {
  EFECTIVO: "Efectivo", TARJETA: "Tarjeta", TRANSFERENCIA: "Transferencia",
  PAGO_MOVIL: "Pago móvil", CASHEA: "Cashea", OTRO: "Otro",
};
const ESTADO_ESTILO: Record<string, React.CSSProperties> = {
  PAGADA:    { background: "rgba(76,122,94,.18)",  color: "var(--success)" },
  PARCIAL:   { background: "rgba(30,74,114,.15)",  color: "var(--primary)" },
  PENDIENTE: { background: "rgba(201,123,74,.18)", color: "var(--accent)"  },
  ANULADA:   { background: "rgba(180,72,58,.18)",  color: "var(--error)"   },
};
const ESTADO_LABEL: Record<string, string> = {
  PAGADA: "pagada", PARCIAL: "abono parcial", PENDIENTE: "pendiente", ANULADA: "anulada",
};

function saldoPendiente(p: Pago) {
  const abonado = p.abonos.reduce((acc, a) => acc + parseFloat(a.monto), 0);
  return Math.max(0, parseFloat(p.total || p.monto) - abonado);
}

export default function PagosPage() {
  const [pagos, setPagos] = useState<Pago[]>([]);
  const [mostrarForm, setMostrarForm] = useState(false);
  const [desde, setDesde] = useState("");
  const [hasta, setHasta] = useState("");
  const [filtroEstado, setFiltroEstado] = useState("");
  const [soloDeudas, setSoloDeudas] = useState(false);
  const [abonandoId, setAbonandoId] = useState<string | null>(null);

  async function cargar() {
    const params = new URLSearchParams();
    if (desde) params.set("desde", desde);
    if (hasta) params.set("hasta", hasta);
    if (filtroEstado) params.set("estado", filtroEstado);
    if (soloDeudas) params.set("deudas", "1");
    const res = await fetch(`/api/pagos?${params}`);
    if (res.ok) setPagos(await res.json());
  }

  useEffect(() => { cargar(); }, [desde, hasta, filtroEstado, soloDeudas]);

  async function cambiarEstado(id: string, estado: string) {
    await fetch(`/api/pagos/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ estado }),
    });
    cargar();
  }

  async function guardarRecordatorio(id: string, fecha: string) {
    await fetch(`/api/pagos/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ fechaRecordatorio: fecha || null }),
    });
    cargar();
  }

  const totalPeriodo = pagos.filter(p => p.estado !== "ANULADA").reduce((acc, p) => acc + parseFloat(p.total || p.monto), 0);
  const totalDeuda = pagos.filter(p => p.estado === "PENDIENTE" || p.estado === "PARCIAL").reduce((acc, p) => acc + saldoPendiente(p), 0);

  const hoy = new Date().toISOString().slice(0, 10);
  const recordatoriosVencidos = pagos.filter(
    (p) => (p.estado === "PENDIENTE" || p.estado === "PARCIAL") && p.fechaRecordatorio && p.fechaRecordatorio.slice(0, 10) <= hoy
  );

  return (
    <div>
      <NavBar />
      <main className="max-w-4xl mx-auto px-4 py-10">
        <div className="flex items-center justify-between mb-6">
          <h1 className="font-display text-2xl">Facturación</h1>
          <button onClick={() => setMostrarForm(!mostrarForm)} className="btn-primary px-4 py-2 text-sm font-medium">
            {mostrarForm ? "Cancelar" : "Nueva factura"}
          </button>
        </div>

        {mostrarForm && <NuevaFacturaForm onCreado={() => { setMostrarForm(false); cargar(); }} />}

        {recordatoriosVencidos.length > 0 && (
          <div className="card p-4 mb-4" style={{ borderColor: "rgba(201,123,74,.5)", background: "rgba(201,123,74,.06)" }}>
            <p className="text-sm font-medium mb-2" style={{ color: "var(--accent)" }}>
              🔔 {recordatoriosVencidos.length} factura{recordatoriosVencidos.length > 1 ? "s" : ""} con cobro pendiente de recordar hoy
            </p>
            <ul className="space-y-1.5">
              {recordatoriosVencidos.map((p) => (
                <li key={p.id} className="flex items-center justify-between text-sm">
                  <span>{p.numeroFactura} · {p.paciente.nombreCompleto} · <span className="font-mono">${saldoPendiente(p).toFixed(2)}</span></span>
                  <CompartirDocumento tipo="factura" id={p.id} tieneEmail={!!p.paciente.email} tieneTelefono={!!p.paciente.telefono} recordatorio etiqueta="Enviar" />
                </li>
              ))}
            </ul>
          </div>
        )}

        <div className="card p-4 mb-4 flex flex-wrap items-end gap-3">
          <div>
            <label className="block text-xs text-inkmuted mb-1">Desde</label>
            <input type="date" className="input-field px-2 py-1.5 text-sm" value={desde} onChange={(e) => setDesde(e.target.value)} />
          </div>
          <div>
            <label className="block text-xs text-inkmuted mb-1">Hasta</label>
            <input type="date" className="input-field px-2 py-1.5 text-sm" value={hasta} onChange={(e) => setHasta(e.target.value)} />
          </div>
          <div>
            <label className="block text-xs text-inkmuted mb-1">Estado</label>
            <select className="input-field px-2 py-1.5 text-sm" value={filtroEstado} onChange={(e) => { setFiltroEstado(e.target.value); setSoloDeudas(false); }}>
              <option value="">Todos</option>
              <option value="PAGADA">Pagadas</option>
              <option value="PARCIAL">Con abono parcial</option>
              <option value="PENDIENTE">Pendientes</option>
              <option value="ANULADA">Anuladas</option>
            </select>
          </div>
          <label className="flex items-center gap-1.5 text-sm pb-1.5">
            <input type="checkbox" checked={soloDeudas} onChange={(e) => { setSoloDeudas(e.target.checked); setFiltroEstado(""); }} />
            Solo deudas pendientes
          </label>
          <div className="ml-auto text-right">
            <p className="text-xs text-inkmuted">{soloDeudas ? "Total adeudado" : "Total del periodo"}</p>
            <p className="font-display text-xl" style={{ color: soloDeudas ? "var(--error)" : "var(--primary)" }}>
              ${(soloDeudas ? totalDeuda : totalPeriodo).toFixed(2)}
            </p>
          </div>
        </div>

        {pagos.length === 0 ? (
          <p className="text-inkmuted text-sm">No hay facturas en este periodo.</p>
        ) : (
          <ul className="card divide-y divide-border">
            {pagos.map((p) => {
              const saldo = saldoPendiente(p);
              const abonado = parseFloat(p.total || p.monto) - saldo;
              return (
                <li key={p.id} className="px-4 py-3">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-0.5 flex-wrap">
                        <span className="font-mono text-xs text-inkmuted">{p.numeroFactura}</span>
                        <span className="badge text-xs" style={ESTADO_ESTILO[p.estado]}>{ESTADO_LABEL[p.estado]}</span>
                        {p.fechaRecordatorio && (p.estado === "PENDIENTE" || p.estado === "PARCIAL") && (
                          <span className="text-xs text-inkmuted">🔔 {new Date(p.fechaRecordatorio).toLocaleDateString("es-MX", { dateStyle: "medium" })}</span>
                        )}
                      </div>
                      <p className="font-medium truncate">{p.paciente.nombreCompleto}</p>
                      <p className="text-inkmuted text-xs">{p.concepto}{p.medico ? ` · Dr(a). ${p.medico.usuario.nombre}` : ""}</p>
                      <p className="text-inkmuted text-xs">{new Date(p.fecha).toLocaleDateString("es-MX", { dateStyle: "medium" })} · {METODO_LABEL[p.metodo]}</p>
                    </div>
                    <div className="text-right shrink-0">
                      <p className="font-mono font-semibold">${parseFloat(p.total || p.monto).toFixed(2)}</p>
                      {parseFloat(p.iva) > 0 && <p className="text-inkmuted text-xs">IVA {p.iva}%: ${parseFloat(p.ivaMonro).toFixed(2)}</p>}
                      {abonado > 0 && p.estado !== "PAGADA" && <p className="text-xs text-inkmuted">Abonado: ${abonado.toFixed(2)}</p>}
                      {saldo > 0.01 && p.estado !== "ANULADA" && <p className="text-xs font-medium" style={{ color: "var(--error)" }}>Saldo: ${saldo.toFixed(2)}</p>}
                    </div>
                  </div>

                  <div className="flex flex-wrap gap-2 mt-2 items-center">
                    <a href={`/pagos/${p.id}/factura`} target="_blank" className="btn-secondary px-2 py-1 text-xs">Ver factura</a>
                    <CompartirDocumento tipo="factura" id={p.id} tieneEmail={!!p.paciente.email} tieneTelefono={!!p.paciente.telefono} />
                    {saldo > 0.01 && p.estado !== "ANULADA" && (
                      <button onClick={() => setAbonandoId(abonandoId === p.id ? null : p.id)} className="btn-secondary px-2 py-1 text-xs" style={{ color: "var(--primary)" }}>
                        {abonandoId === p.id ? "Cancelar abono" : "Registrar abono"}
                      </button>
                    )}
                    {p.estado !== "ANULADA" && (
                      <button onClick={() => { if (confirm("¿Anular esta factura?")) cambiarEstado(p.id, "ANULADA"); }} className="btn-secondary px-2 py-1 text-xs" style={{ color: "var(--error)" }}>Anular</button>
                    )}
                    {(p.estado === "PENDIENTE" || p.estado === "PARCIAL") && (
                      <>
                        <CompartirDocumento tipo="factura" id={p.id} tieneEmail={!!p.paciente.email} tieneTelefono={!!p.paciente.telefono} recordatorio />
                        <label className="flex items-center gap-1 text-xs text-inkmuted ml-auto">
                          Recordar cobro:
                          <input
                            type="date"
                            className="input-field px-1.5 py-0.5 text-xs"
                            defaultValue={p.fechaRecordatorio ? p.fechaRecordatorio.slice(0, 10) : ""}
                            onChange={(e) => guardarRecordatorio(p.id, e.target.value)}
                          />
                        </label>
                      </>
                    )}
                  </div>

                  {abonandoId === p.id && (
                    <FormAbono
                      pagoId={p.id}
                      saldo={saldo}
                      onGuardado={() => { setAbonandoId(null); cargar(); }}
                    />
                  )}

                  {p.abonos.length > 0 && (
                    <details className="mt-2">
                      <summary className="text-xs text-inkmuted cursor-pointer">Ver {p.abonos.length} abono{p.abonos.length > 1 ? "s" : ""}</summary>
                      <ul className="mt-1 space-y-1">
                        {p.abonos.map((a) => (
                          <li key={a.id} className="text-xs text-inkmuted flex justify-between">
                            <span>{new Date(a.fecha).toLocaleDateString("es-MX", { dateStyle: "medium" })} · {METODO_LABEL[a.metodo]}{a.notas ? ` · ${a.notas}` : ""}</span>
                            <span className="font-mono">${parseFloat(a.monto).toFixed(2)}</span>
                          </li>
                        ))}
                      </ul>
                    </details>
                  )}
                </li>
              );
            })}
          </ul>
        )}
      </main>
    </div>
  );
}

function FormAbono({ pagoId, saldo, onGuardado }: { pagoId: string; saldo: number; onGuardado: () => void }) {
  const [monto, setMonto] = useState(saldo.toFixed(2));
  const [metodo, setMetodo] = useState("EFECTIVO");
  const [notas, setNotas] = useState("");
  const [error, setError] = useState("");
  const [enviando, setEnviando] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setEnviando(true);
    setError("");

    const res = await fetch(`/api/pagos/${pagoId}/abonos`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ monto: Number(monto), metodo, notas }),
    });

    setEnviando(false);
    if (!res.ok) { setError(await leerError(res, "Error al registrar el abono")); return; }
    onGuardado();
  }

  return (
    <form onSubmit={handleSubmit} className="mt-3 p-3 rounded-lg bg-bg space-y-2">
      <div className="grid grid-cols-2 gap-2">
        <div>
          <label className="block text-xs font-medium mb-1">Monto del abono</label>
          <input type="number" min="0.01" step="0.01" max={saldo} className="input-field px-2 py-1.5 text-sm w-full" value={monto} onChange={(e) => setMonto(e.target.value)} />
        </div>
        <div>
          <label className="block text-xs font-medium mb-1">Método</label>
          <select className="input-field px-2 py-1.5 text-sm w-full" value={metodo} onChange={(e) => setMetodo(e.target.value)}>
            <option value="EFECTIVO">Efectivo</option>
            <option value="TARJETA">Tarjeta</option>
            <option value="TRANSFERENCIA">Transferencia</option>
            <option value="PAGO_MOVIL">Pago móvil</option>
            <option value="CASHEA">Cashea</option>
            <option value="OTRO">Otro</option>
          </select>
        </div>
      </div>
      <input className="input-field px-2 py-1.5 text-sm w-full" placeholder="Notas (opcional)" value={notas} onChange={(e) => setNotas(e.target.value)} />
      {error && <p className="text-error text-xs">{error}</p>}
      <button type="submit" disabled={enviando} className="btn-primary px-3 py-1.5 text-xs font-medium">
        {enviando ? "Guardando..." : "Guardar abono"}
      </button>
    </form>
  );
}

function NuevaFacturaForm({ onCreado }: { onCreado: () => void }) {
  const [pacientesOpts, setPacientesOpts] = useState<PacienteOpt[]>([]);
  const [buscaPaciente, setBuscaPaciente] = useState("");
  const [pacienteId, setPacienteId] = useState("");
  const [medicos, setMedicos] = useState<{ id: string; nombre: string; especialidad: string }[]>([]);
  const [medicoId, setMedicoId] = useState("");
  const [productos, setProductos] = useState<{ id: string; nombre: string; precio: string; precioMayor: string | null; cantidadMinimaMayor: number }[]>([]);
  const [lineas, setLineas] = useState<Linea[]>([{ descripcion: "", cantidad: 1, precioUnit: 0 }]);
  const [descuento, setDescuento] = useState(0);
  const [iva, setIva] = useState(0);
  const [metodo, setMetodo] = useState("EFECTIVO");
  const [tipoPago, setTipoPago] = useState<"completo" | "parcial" | "pendiente">("completo");
  const [abonoInicial, setAbonoInicial] = useState(0);
  const [fechaRecordatorio, setFechaRecordatorio] = useState("");
  const [notas, setNotas] = useState("");
  const [error, setError] = useState("");
  const [enviando, setEnviando] = useState(false);
  const [tasaCambio, setTasaCambio] = useState<number | null>(null);
  const [tasaFuente, setTasaFuente] = useState("");

  useEffect(() => {
    fetch("/api/tasa-cambio")
      .then((r) => r.json())
      .then((d) => {
        if (d.tasa) { setTasaCambio(d.tasa); setTasaFuente(d.fuente || "BCV"); }
      })
      .catch(() => {});
    fetch("/api/medicos").then((r) => r.json()).then(setMedicos).catch(() => {});
    fetch("/api/productos").then((r) => r.json()).then(setProductos).catch(() => {});
  }, []);

  useEffect(() => {
    const t = setTimeout(() => {
      if (buscaPaciente) fetch(`/api/pacientes?q=${encodeURIComponent(buscaPaciente)}`).then((r) => r.json()).then(setPacientesOpts);
      else setPacientesOpts([]);
    }, 250);
    return () => clearTimeout(t);
  }, [buscaPaciente]);

  function precioSegunCantidad(prod: { precio: string; precioMayor: string | null; cantidadMinimaMayor: number }, cantidad: number) {
    if (prod.precioMayor && cantidad >= prod.cantidadMinimaMayor) return parseFloat(prod.precioMayor);
    return parseFloat(prod.precio);
  }

  function actualizarLinea(i: number, campo: keyof Linea, valor: string | number) {
    setLineas((ls) => ls.map((l, idx) => {
      if (idx !== i) return l;
      const nueva = { ...l, [campo]: campo === "descripcion" || campo === "productoId" ? valor : Number(valor) };
      // Si cambia la cantidad y hay un producto del catálogo vinculado, recalcula el precio (detal/mayor)
      if (campo === "cantidad" && nueva.productoId) {
        const prod = productos.find((p) => p.id === nueva.productoId);
        if (prod) nueva.precioUnit = precioSegunCantidad(prod, Number(valor));
      }
      return nueva;
    }));
  }

  function elegirProducto(i: number, productoId: string) {
    const prod = productos.find((p) => p.id === productoId);
    setLineas((ls) => ls.map((l, idx) => idx === i ? {
      ...l,
      productoId: productoId || undefined,
      descripcion: prod ? prod.nombre : l.descripcion,
      precioUnit: prod ? precioSegunCantidad(prod, l.cantidad || 1) : l.precioUnit,
    } : l));
  }

  const subtotal = lineas.reduce((acc, l) => acc + l.cantidad * l.precioUnit, 0);
  const baseIva = subtotal - descuento;
  const ivaMonro = +(baseIva * iva / 100).toFixed(2);
  const total = +(baseIva + ivaMonro).toFixed(2);

  const abonoAEnviar = tipoPago === "completo" ? total : tipoPago === "pendiente" ? 0 : abonoInicial;

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!pacienteId) { setError("Selecciona un paciente de la lista"); return; }
    const lineasValidas = lineas.filter(l => l.descripcion.trim());
    if (!lineasValidas.length) { setError("Agrega al menos una línea con descripción"); return; }
    if (tipoPago === "parcial" && (abonoInicial <= 0 || abonoInicial >= total)) {
      setError("El abono inicial debe ser mayor a 0 y menor al total"); return;
    }

    setEnviando(true); setError("");

    const res = await fetch("/api/pagos", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        pacienteId, medicoId: medicoId || null, lineas: lineasValidas, descuento, iva, metodo,
        abonoInicial: abonoAEnviar,
        fechaRecordatorio: tipoPago !== "completo" ? (fechaRecordatorio || null) : null,
        notas, tasaCambio,
      }),
    });

    setEnviando(false);
    if (!res.ok) { setError(await leerError(res, "Error al guardar la factura")); return; }

    const pago = await res.json();
    onCreado();
    window.open(`/pagos/${pago.id}/factura`, "_blank");
  }

  return (
    <form onSubmit={handleSubmit} className="card p-5 mb-6 space-y-4">
      <div>
        <label className="block text-sm font-medium mb-1">Paciente *</label>
        <input className="input-field w-full px-3 py-2" placeholder="Buscar paciente..." value={buscaPaciente} onChange={(e) => setBuscaPaciente(e.target.value)} />
        {pacientesOpts.length > 0 && buscaPaciente && (
          <ul className="card mt-1 max-h-40 overflow-auto">
            {pacientesOpts.map((p) => (
              <li key={p.id} onClick={() => { setPacienteId(p.id); setBuscaPaciente(p.nombreCompleto); setPacientesOpts([]); }} className="px-3 py-2 hover:bg-bg cursor-pointer text-sm">{p.nombreCompleto}</li>
            ))}
          </ul>
        )}
      </div>

      <div>
        <label className="block text-sm font-medium mb-1">Médico que atendió (opcional)</label>
        <select className="input-field w-full px-3 py-2" value={medicoId} onChange={(e) => setMedicoId(e.target.value)}>
          <option value="">Sin especificar</option>
          {medicos.map((m) => <option key={m.id} value={m.id}>{m.nombre} — {m.especialidad}</option>)}
        </select>
        <p className="text-inkmuted text-xs mt-1">Para poder ver después cuánto se facturó con cada médico en el reporte.</p>
      </div>

      <div>
        <label className="block text-sm font-medium mb-2">Detalle de servicios / productos</label>
        <div className="space-y-2">
          <div className="grid grid-cols-12 gap-2 text-xs text-inkmuted px-1">
            <span className="col-span-3">Producto</span>
            <span className="col-span-3">Descripción</span>
            <span className="col-span-2 text-right">Cant.</span>
            <span className="col-span-2 text-right">P. Unit.</span>
            <span className="col-span-2 text-right">Subtotal</span>
          </div>
          {lineas.map((l, i) => (
            <div key={i} className="grid grid-cols-12 gap-2 items-center">
              <select className="input-field px-1 py-1.5 text-xs col-span-3" value={l.productoId || ""} onChange={(e) => elegirProducto(i, e.target.value)}>
                <option value="">Manual</option>
                {productos.map((p) => <option key={p.id} value={p.id}>{p.nombre}</option>)}
              </select>
              <input className="input-field px-2 py-1.5 text-sm col-span-3" placeholder="Consulta, terapia..." value={l.descripcion} onChange={(e) => actualizarLinea(i, "descripcion", e.target.value)} />
              <input type="number" min="1" className="input-field px-2 py-1.5 text-sm col-span-2 text-right" value={l.cantidad} onChange={(e) => actualizarLinea(i, "cantidad", e.target.value)} />
              <input type="number" min="0" step="0.01" className="input-field px-2 py-1.5 text-sm col-span-2 text-right" value={l.precioUnit || ""} onChange={(e) => actualizarLinea(i, "precioUnit", e.target.value)} />
              <span className="col-span-2 text-right text-sm font-mono pr-1">${(l.cantidad * l.precioUnit).toFixed(2)}</span>
            </div>
          ))}
        </div>
        <p className="text-inkmuted text-xs mt-1">Elige un producto del inventario para que descuente stock automático, o déjalo en "Manual" para un concepto libre. El precio al mayor se aplica solo si la cantidad alcanza el mínimo configurado en Inventario.</p>
        <button type="button" onClick={() => setLineas((ls) => [...ls, { descripcion: "", cantidad: 1, precioUnit: 0 }])} className="btn-secondary px-3 py-1 text-xs mt-2">+ Agregar línea</button>
      </div>

      <div className="bg-bg rounded-lg p-3 text-sm space-y-1">
        <div className="flex justify-between"><span className="text-inkmuted">Subtotal</span><span className="font-mono">${subtotal.toFixed(2)}</span></div>
        <div className="flex items-center justify-between gap-2">
          <span className="text-inkmuted">Descuento ($)</span>
          <input type="number" min="0" step="0.01" className="input-field px-2 py-1 text-sm w-24 text-right" value={descuento || ""} onChange={(e) => setDescuento(Number(e.target.value))} />
        </div>
        <div className="flex items-center justify-between gap-2">
          <span className="text-inkmuted">IVA (%)</span>
          <input type="number" min="0" max="100" step="0.1" className="input-field px-2 py-1 text-sm w-24 text-right" value={iva || ""} onChange={(e) => setIva(Number(e.target.value))} />
        </div>
        {iva > 0 && <div className="flex justify-between text-inkmuted"><span>Monto IVA</span><span className="font-mono">${ivaMonro.toFixed(2)}</span></div>}
        <div className="flex justify-between font-semibold border-t border-border pt-1 mt-1">
          <span>Total</span><span className="font-mono text-base">${total.toFixed(2)}</span>
        </div>
        {tasaCambio && (
          <div className="flex justify-between text-inkmuted text-xs">
            <span>≈ en bolívares ({tasaFuente}, Bs {tasaCambio.toFixed(2)}/$)</span>
            <span className="font-mono">Bs {(total * tasaCambio).toLocaleString("es-VE", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
          </div>
        )}
      </div>

      {/* Estado de cobro */}
      <div>
        <label className="block text-sm font-medium mb-2">¿Cómo se cobra esta factura?</label>
        <div className="flex gap-4 text-sm mb-2">
          <label className="flex items-center gap-1.5">
            <input type="radio" checked={tipoPago === "completo"} onChange={() => setTipoPago("completo")} /> Pago completo
          </label>
          <label className="flex items-center gap-1.5">
            <input type="radio" checked={tipoPago === "parcial"} onChange={() => setTipoPago("parcial")} /> Abono parcial
          </label>
          <label className="flex items-center gap-1.5">
            <input type="radio" checked={tipoPago === "pendiente"} onChange={() => setTipoPago("pendiente")} /> Queda a deber todo
          </label>
        </div>

        {tipoPago === "parcial" && (
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium mb-1">Monto que abona ahora</label>
              <input type="number" min="0.01" max={total} step="0.01" className="input-field w-full px-3 py-2" value={abonoInicial || ""} onChange={(e) => setAbonoInicial(Number(e.target.value))} />
              <p className="text-xs text-inkmuted mt-1">Saldo pendiente: ${Math.max(0, total - abonoInicial).toFixed(2)}</p>
            </div>
            <div>
              <label className="block text-xs font-medium mb-1">Recordar cobrar el resto el</label>
              <input type="date" className="input-field w-full px-3 py-2" value={fechaRecordatorio} onChange={(e) => setFechaRecordatorio(e.target.value)} />
            </div>
          </div>
        )}
        {tipoPago === "pendiente" && (
          <div>
            <label className="block text-xs font-medium mb-1">Recordar cobrar el</label>
            <input type="date" className="input-field w-full px-3 py-2" value={fechaRecordatorio} onChange={(e) => setFechaRecordatorio(e.target.value)} />
          </div>
        )}
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="block text-sm font-medium mb-1">Método de pago</label>
          <select className="input-field w-full px-3 py-2" value={metodo} onChange={(e) => setMetodo(e.target.value)}>
            <option value="EFECTIVO">Efectivo</option>
            <option value="TARJETA">Tarjeta</option>
            <option value="TRANSFERENCIA">Transferencia</option>
            <option value="PAGO_MOVIL">Pago móvil</option>
            <option value="CASHEA">Cashea</option>
            <option value="OTRO">Otro</option>
          </select>
        </div>
        <div>
          <label className="block text-sm font-medium mb-1">Notas</label>
          <input className="input-field w-full px-3 py-2" value={notas} onChange={(e) => setNotas(e.target.value)} />
        </div>
      </div>

      {error && <p className="text-error text-sm">{error}</p>}

      <button type="submit" disabled={enviando} className="btn-primary px-4 py-2 text-sm font-medium">
        {enviando ? "Guardando..." : "Guardar y abrir factura"}
      </button>
    </form>
  );
}
