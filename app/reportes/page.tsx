"use client";

import { useEffect, useState } from "react";
import NavBar from "@/components/NavBar";

type Fila = { medicoId: string; nombre: string; totalFacturado: number; totalCobrado: number; cantidadFacturas: number };
type Medico = { id: string; nombre: string; especialidad: string };

export default function ReportesPage() {
  const [filas, setFilas] = useState<Fila[]>([]);
  const [medicos, setMedicos] = useState<Medico[]>([]);
  const [desde, setDesde] = useState("");
  const [hasta, setHasta] = useState("");
  const [medicoId, setMedicoId] = useState("");

  useEffect(() => {
    fetch("/api/medicos").then((r) => r.json()).then(setMedicos);
  }, []);

  async function cargar() {
    const params = new URLSearchParams();
    if (desde) params.set("desde", desde);
    if (hasta) params.set("hasta", hasta);
    if (medicoId) params.set("medicoId", medicoId);
    const res = await fetch(`/api/reportes/ingresos-por-medico?${params}`);
    if (res.ok) setFilas(await res.json());
  }

  useEffect(() => { cargar(); }, [desde, hasta, medicoId]);

  const totalGeneral = filas.reduce((acc, f) => acc + f.totalFacturado, 0);

  return (
    <div>
      <NavBar />
      <main className="max-w-3xl mx-auto px-4 py-10">
        <h1 className="font-display text-2xl mb-1">Ingresos por médico</h1>
        <p className="text-inkmuted text-sm mb-6">Cuánto se facturó con cada médico en el periodo seleccionado.</p>

        <div className="card p-4 mb-6 flex flex-wrap items-end gap-3">
          <div>
            <label className="block text-xs text-inkmuted mb-1">Desde</label>
            <input type="date" className="input-field px-2 py-1.5 text-sm" value={desde} onChange={(e) => setDesde(e.target.value)} />
          </div>
          <div>
            <label className="block text-xs text-inkmuted mb-1">Hasta</label>
            <input type="date" className="input-field px-2 py-1.5 text-sm" value={hasta} onChange={(e) => setHasta(e.target.value)} />
          </div>
          <div>
            <label className="block text-xs text-inkmuted mb-1">Médico</label>
            <select className="input-field px-2 py-1.5 text-sm" value={medicoId} onChange={(e) => setMedicoId(e.target.value)}>
              <option value="">Todos</option>
              {medicos.map((m) => <option key={m.id} value={m.id}>{m.nombre}</option>)}
            </select>
          </div>
          <div className="ml-auto text-right">
            <p className="text-xs text-inkmuted">Total facturado (periodo)</p>
            <p className="font-display text-xl" style={{ color: "var(--primary)" }}>${totalGeneral.toFixed(2)}</p>
          </div>
        </div>

        {filas.length === 0 ? (
          <p className="text-inkmuted text-sm">No hay facturas en este periodo.</p>
        ) : (
          <ul className="card divide-y divide-border">
            {filas.map((f) => (
              <li key={f.medicoId} className="px-4 py-3 flex items-center justify-between">
                <div>
                  <p className="font-medium">{f.nombre}</p>
                  <p className="text-inkmuted text-xs">{f.cantidadFacturas} factura(s)</p>
                </div>
                <div className="text-right">
                  <p className="font-mono font-semibold">${f.totalFacturado.toFixed(2)}</p>
                  <p className="text-inkmuted text-xs">Cobrado: ${f.totalCobrado.toFixed(2)}</p>
                </div>
              </li>
            ))}
          </ul>
        )}
      </main>
    </div>
  );
}
