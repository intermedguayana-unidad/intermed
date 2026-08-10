"use client";

import { useEffect, useState } from "react";
import NavBar from "@/components/NavBar";
import { leerError } from "@/lib/fetchHelpers";

type Producto = {
  id: string; nombre: string; categoria: string; precio: string;
  precioMayor: string | null; cantidadMinimaMayor: number;
  unidad: string; stockActual: number; stockMinimo: number; activo: boolean;
};

const CATEGORIA_LABEL: Record<string, string> = {
  FARMACIA: "Farmacia",
  INSUMO_ENDOVENOSO: "Insumo endovenoso",
  DESCARTABLE: "Descartable",
  ESTETICA: "Estética",
  OTRO: "Otro",
};

export default function InventarioPage() {
  const [productos, setProductos] = useState<Producto[]>([]);
  const [filtroCategoria, setFiltroCategoria] = useState("");
  const [mostrarForm, setMostrarForm] = useState(false);
  const [ajustando, setAjustando] = useState<Producto | null>(null);

  async function cargar() {
    const params = new URLSearchParams();
    if (filtroCategoria) params.set("categoria", filtroCategoria);
    const res = await fetch(`/api/productos?${params}`);
    if (res.ok) setProductos(await res.json());
  }

  useEffect(() => { cargar(); }, [filtroCategoria]);

  const bajoStock = productos.filter((p) => p.stockActual <= p.stockMinimo);

  return (
    <div>
      <NavBar />
      <main className="max-w-3xl mx-auto px-4 py-10">
        <div className="flex items-center justify-between mb-6">
          <h1 className="font-display text-2xl">Inventario</h1>
          <button onClick={() => setMostrarForm(!mostrarForm)} className="btn-primary px-4 py-2 text-sm font-medium">
            {mostrarForm ? "Cancelar" : "Nuevo producto"}
          </button>
        </div>

        {mostrarForm && <NuevoProductoForm onCreado={() => { setMostrarForm(false); cargar(); }} />}

        {bajoStock.length > 0 && (
          <div className="card p-4 mb-4" style={{ borderColor: "rgba(180,72,58,.4)", background: "rgba(180,72,58,.05)" }}>
            <p className="text-sm font-medium mb-2" style={{ color: "var(--error)" }}>
              ⚠️ {bajoStock.length} producto(s) con stock bajo
            </p>
            <ul className="text-sm space-y-1">
              {bajoStock.map((p) => (
                <li key={p.id}>{p.nombre}: quedan <strong>{p.stockActual}</strong> {p.unidad}(s) — mínimo {p.stockMinimo}</li>
              ))}
            </ul>
          </div>
        )}

        <div className="mb-4">
          <select className="input-field px-2 py-1.5 text-sm" value={filtroCategoria} onChange={(e) => setFiltroCategoria(e.target.value)}>
            <option value="">Todas las categorías</option>
            {Object.entries(CATEGORIA_LABEL).map(([v, l]) => <option key={v} value={v}>{l}</option>)}
          </select>
        </div>

        {ajustando && (
          <AjustarStockForm producto={ajustando} onListo={() => { setAjustando(null); cargar(); }} onCancelar={() => setAjustando(null)} />
        )}

        <ul className="card divide-y divide-border">
          {productos.map((p) => (
            <li key={p.id} className="px-4 py-3 flex items-center justify-between">
              <div>
                <p className="font-medium">{p.nombre} {!p.activo && <span className="badge bg-error/20 text-error ml-1">inactivo</span>}</p>
                <p className="text-inkmuted text-sm">
                  {CATEGORIA_LABEL[p.categoria]} · Detal ${parseFloat(p.precio).toFixed(2)} / {p.unidad}
                  {p.precioMayor && <> · Mayor ${parseFloat(p.precioMayor).toFixed(2)} (desde {p.cantidadMinimaMayor})</>}
                </p>
              </div>
              <div className="flex items-center gap-3">
                <span className={`font-mono text-sm ${p.stockActual <= p.stockMinimo ? "text-error font-semibold" : ""}`}>
                  {p.stockActual} {p.unidad}(s)
                </span>
                <button onClick={() => setAjustando(p)} className="btn-secondary px-3 py-1.5 text-xs">Ajustar stock</button>
              </div>
            </li>
          ))}
        </ul>
      </main>
    </div>
  );
}

function NuevoProductoForm({ onCreado }: { onCreado: () => void }) {
  const [form, setForm] = useState({ nombre: "", categoria: "FARMACIA", precio: "", precioMayor: "", cantidadMinimaMayor: "12", unidad: "unidad", stockActual: "", stockMinimo: "5", notas: "" });
  const [error, setError] = useState("");
  const [enviando, setEnviando] = useState(false);

  function set(campo: string, valor: string) { setForm((f) => ({ ...f, [campo]: valor })); }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setEnviando(true); setError("");
    const res = await fetch("/api/productos", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        ...form,
        precio: parseFloat(form.precio),
        precioMayor: form.precioMayor ? parseFloat(form.precioMayor) : null,
        cantidadMinimaMayor: parseInt(form.cantidadMinimaMayor) || 12,
        stockActual: form.stockActual ? parseInt(form.stockActual) : 0,
        stockMinimo: parseInt(form.stockMinimo),
      }),
    });
    setEnviando(false);
    if (!res.ok) { setError(await leerError(res, "Error al guardar")); return; }
    onCreado();
  }

  return (
    <form onSubmit={handleSubmit} className="card p-5 mb-6 space-y-3">
      <div className="grid sm:grid-cols-2 gap-3">
        <div className="sm:col-span-2">
          <label className="block text-sm font-medium mb-1">Nombre *</label>
          <input required className="input-field w-full px-3 py-2" value={form.nombre} onChange={(e) => set("nombre", e.target.value)} />
        </div>
        <div>
          <label className="block text-sm font-medium mb-1">Categoría *</label>
          <select required className="input-field w-full px-3 py-2" value={form.categoria} onChange={(e) => set("categoria", e.target.value)}>
            {Object.entries(CATEGORIA_LABEL).map(([v, l]) => <option key={v} value={v}>{l}</option>)}
          </select>
        </div>
        <div>
          <label className="block text-sm font-medium mb-1">Unidad</label>
          <input className="input-field w-full px-3 py-2" placeholder="unidad, caja, ampolla..." value={form.unidad} onChange={(e) => set("unidad", e.target.value)} />
        </div>
        <div>
          <label className="block text-sm font-medium mb-1">Precio al detal (menudeo) *</label>
          <input required type="number" min="0" step="0.01" className="input-field w-full px-3 py-2" value={form.precio} onChange={(e) => set("precio", e.target.value)} />
        </div>
        <div>
          <label className="block text-sm font-medium mb-1">Precio al mayor (opcional)</label>
          <input type="number" min="0" step="0.01" className="input-field w-full px-3 py-2" value={form.precioMayor} onChange={(e) => set("precioMayor", e.target.value)} />
        </div>
        <div>
          <label className="block text-sm font-medium mb-1">Cantidad mínima para precio al mayor</label>
          <input type="number" min="1" className="input-field w-full px-3 py-2" value={form.cantidadMinimaMayor} onChange={(e) => set("cantidadMinimaMayor", e.target.value)} />
        </div>
        <div>
          <label className="block text-sm font-medium mb-1">Stock inicial</label>
          <input type="number" min="0" className="input-field w-full px-3 py-2" value={form.stockActual} onChange={(e) => set("stockActual", e.target.value)} />
        </div>
        <div>
          <label className="block text-sm font-medium mb-1">Alertar cuando queden menos de</label>
          <input type="number" min="0" className="input-field w-full px-3 py-2" value={form.stockMinimo} onChange={(e) => set("stockMinimo", e.target.value)} />
        </div>
        <div className="sm:col-span-2">
          <label className="block text-sm font-medium mb-1">Notas</label>
          <input className="input-field w-full px-3 py-2" value={form.notas} onChange={(e) => set("notas", e.target.value)} />
        </div>
      </div>
      {error && <p className="text-error text-sm">{error}</p>}
      <button type="submit" disabled={enviando} className="btn-primary px-4 py-2 text-sm font-medium">
        {enviando ? "Guardando..." : "Guardar producto"}
      </button>
    </form>
  );
}

function AjustarStockForm({ producto, onListo, onCancelar }: { producto: Producto; onListo: () => void; onCancelar: () => void }) {
  const [tipo, setTipo] = useState("ENTRADA");
  const [cantidad, setCantidad] = useState("");
  const [motivo, setMotivo] = useState("");
  const [error, setError] = useState("");
  const [enviando, setEnviando] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setEnviando(true); setError("");
    const res = await fetch(`/api/productos/${producto.id}/movimientos`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ tipo, cantidad: parseInt(cantidad), motivo }),
    });
    setEnviando(false);
    if (!res.ok) { setError(await leerError(res, "Error al ajustar el stock")); return; }
    onListo();
  }

  return (
    <form onSubmit={handleSubmit} className="card p-5 mb-6 space-y-3">
      <p className="font-medium">Ajustar stock: {producto.nombre} <span className="text-inkmuted text-sm font-normal">(actual: {producto.stockActual} {producto.unidad}(s))</span></p>
      <div className="grid sm:grid-cols-2 gap-3">
        <div>
          <label className="block text-sm font-medium mb-1">Tipo de movimiento</label>
          <select className="input-field w-full px-3 py-2" value={tipo} onChange={(e) => setTipo(e.target.value)}>
            <option value="ENTRADA">Entrada (compra / reposición)</option>
            <option value="SALIDA">Salida (uso manual, merma)</option>
            <option value="AJUSTE">Ajuste (corregir el total a este número)</option>
          </select>
        </div>
        <div>
          <label className="block text-sm font-medium mb-1">{tipo === "AJUSTE" ? "Nuevo total" : "Cantidad"}</label>
          <input required type="number" min="0" className="input-field w-full px-3 py-2" value={cantidad} onChange={(e) => setCantidad(e.target.value)} />
        </div>
        <div className="sm:col-span-2">
          <label className="block text-sm font-medium mb-1">Motivo</label>
          <input className="input-field w-full px-3 py-2" placeholder="Ej. Compra a proveedor X, conteo físico..." value={motivo} onChange={(e) => setMotivo(e.target.value)} />
        </div>
      </div>
      {error && <p className="text-error text-sm">{error}</p>}
      <div className="flex gap-2">
        <button type="submit" disabled={enviando} className="btn-primary px-4 py-2 text-sm font-medium">{enviando ? "Guardando..." : "Registrar"}</button>
        <button type="button" onClick={onCancelar} className="btn-secondary px-4 py-2 text-sm">Cancelar</button>
      </div>
    </form>
  );
}
