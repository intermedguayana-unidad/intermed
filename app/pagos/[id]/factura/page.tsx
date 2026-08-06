"use client";

import { useEffect, useState } from "react";
import NavBar from "@/components/NavBar";

const METODO_LABEL: Record<string, string> = {
  EFECTIVO: "Efectivo",
  TARJETA: "Tarjeta de crédito/débito",
  TRANSFERENCIA: "Transferencia bancaria",
  PAGO_MOVIL: "Pago móvil",
  CASHEA: "Cashea",
  OTRO: "Otro",
};

const ESTADO_LABEL: Record<string, string> = {
  PAGADA: "PAGADA", PARCIAL: "ABONO PARCIAL", PENDIENTE: "PENDIENTE DE PAGO", ANULADA: "ANULADA",
};

type Linea = { descripcion: string; cantidad: number; precioUnit: number };
type Abono = { id: string; monto: string; metodo: string; fecha: string; notas: string | null };

type Pago = {
  id: string;
  numeroFactura: string;
  estado: string;
  fecha: string;
  lineas: Linea[];
  subtotal: string;
  descuento: string;
  iva: string;
  ivaMonro: string;
  total: string;
  monto: string;
  concepto: string;
  metodo: string;
  notas: string | null;
  abonos: Abono[];
  tasaCambio: string | null;
  paciente: { nombreCompleto: string; cedula: string | null; direccion: string | null; telefono: string | null };
};

export default function FacturaPage({ params }: { params: { id: string } }) {
  const [pago, setPago] = useState<Pago | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    fetch(`/api/pagos/${params.id}`).then(async (r) => {
      if (r.ok) setPago(await r.json());
      else setError("No se pudo cargar la factura.");
    });
  }, [params.id]);

  if (error) return (
    <div><NavBar /><main className="max-w-2xl mx-auto px-4 py-10"><p className="text-error text-sm">{error}</p></main></div>
  );
  if (!pago) return (
    <div><NavBar /><main className="max-w-2xl mx-auto px-4 py-10"><p className="text-inkmuted text-sm">Cargando...</p></main></div>
  );

  const fecha = new Date(pago.fecha).toLocaleDateString("es-MX", { day: "2-digit", month: "long", year: "numeric" });
  const lineas = pago.lineas || [];
  const subtotal = parseFloat(pago.subtotal || pago.monto);
  const descuento = parseFloat(pago.descuento || "0");
  const ivaPct = parseFloat(pago.iva || "0");
  const ivaMonro = parseFloat(pago.ivaMonro || "0");
  const total = parseFloat(pago.total || pago.monto);
  const totalAbonado = (pago.abonos || []).reduce((acc, a) => acc + parseFloat(a.monto), 0);
  const saldo = Math.max(0, total - totalAbonado);

  return (
    <>
      <style>{`
        @media print {
          .no-print { display: none !important; }
          body { margin: 0; background: white; }
          .factura-wrap { padding: 0 !important; }
          .factura { box-shadow: none !important; border: none !important; }
        }
        @page { size: A5; margin: 10mm 12mm 10mm 12mm; }
      `}</style>

      <div className="no-print"><NavBar /></div>

      <div className="factura-wrap max-w-lg mx-auto px-4 py-8">
        <button onClick={() => window.print()} className="btn-primary px-4 py-2 text-sm font-medium mb-6 no-print">
          Imprimir factura A5
        </button>

        {/* Cuerpo de la factura — sin membrete ni pie (el papel ya los tiene) */}
        <div className="factura border border-border rounded-lg p-6 text-sm">

          <div className="flex justify-between items-start mb-5">
            <div>
              <p className="font-display text-base font-semibold">Factura</p>
              <p className="font-mono text-inkmuted text-xs mt-0.5">{pago.numeroFactura}</p>
            </div>
            <div className="text-right text-inkmuted text-xs">
              <p>{fecha}</p>
              {pago.estado !== "PAGADA" && (
                <p className="font-semibold mt-0.5" style={{ color: pago.estado === "ANULADA" ? "var(--error)" : "var(--accent)" }}>
                  {ESTADO_LABEL[pago.estado]}
                </p>
              )}
            </div>
          </div>

          <div className="border-t border-border pt-3 mb-4">
            <p className="text-inkmuted text-xs mb-1">Facturado a</p>
            <p className="font-medium">{pago.paciente.nombreCompleto}</p>
            {pago.paciente.cedula && <p className="text-inkmuted">C.I.: {pago.paciente.cedula}</p>}
            {pago.paciente.direccion && <p className="text-inkmuted">{pago.paciente.direccion}</p>}
            {pago.paciente.telefono && <p className="text-inkmuted">Tel.: {pago.paciente.telefono}</p>}
          </div>

          <table className="w-full border-collapse mb-2">
            <thead>
              <tr className="border-t border-b border-border text-inkmuted text-xs">
                <th className="text-left py-2 font-medium">Concepto</th>
                <th className="text-right py-2 font-medium">Cant.</th>
                <th className="text-right py-2 font-medium">P. Unit.</th>
                <th className="text-right py-2 font-medium">Monto</th>
              </tr>
            </thead>
            <tbody>
              {lineas.length > 0 ? lineas.map((l, i) => (
                <tr key={i} className="border-b border-border">
                  <td className="py-2">{l.descripcion}</td>
                  <td className="py-2 text-right">{l.cantidad}</td>
                  <td className="py-2 text-right font-mono">${l.precioUnit.toFixed(2)}</td>
                  <td className="py-2 text-right font-mono">${(l.cantidad * l.precioUnit).toFixed(2)}</td>
                </tr>
              )) : (
                <tr className="border-b border-border">
                  <td className="py-2" colSpan={3}>{pago.concepto}</td>
                  <td className="py-2 text-right font-mono">${parseFloat(pago.monto).toFixed(2)}</td>
                </tr>
              )}
            </tbody>
          </table>

          <div className="space-y-1 mb-3">
            <div className="flex justify-between text-xs"><span className="text-inkmuted">Subtotal</span><span className="font-mono">${subtotal.toFixed(2)}</span></div>
            {descuento > 0 && <div className="flex justify-between text-xs"><span className="text-inkmuted">Descuento</span><span className="font-mono">-${descuento.toFixed(2)}</span></div>}
            {ivaPct > 0 && <div className="flex justify-between text-xs"><span className="text-inkmuted">IVA ({ivaPct}%)</span><span className="font-mono">${ivaMonro.toFixed(2)}</span></div>}
            <div className="flex justify-between font-semibold border-t border-border pt-1.5 mt-1">
              <span>Total</span><span className="font-mono text-base">${total.toFixed(2)}</span>
            </div>
            {pago.tasaCambio && (
              <div className="flex justify-between text-xs text-inkmuted">
                <span>Ref. Bs (tasa BCV del día: {parseFloat(pago.tasaCambio).toFixed(2)})</span>
                <span className="font-mono">Bs {(total * parseFloat(pago.tasaCambio)).toLocaleString("es-VE", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
              </div>
            )}
            {totalAbonado > 0 && (
              <>
                <div className="flex justify-between text-xs"><span className="text-inkmuted">Abonado</span><span className="font-mono">${totalAbonado.toFixed(2)}</span></div>
                <div className="flex justify-between font-semibold"><span style={{ color: "var(--error)" }}>Saldo pendiente</span><span className="font-mono" style={{ color: "var(--error)" }}>${saldo.toFixed(2)}</span></div>
              </>
            )}
          </div>

          {pago.abonos?.length > 0 && (
            <div className="border-t border-border pt-2 mb-3">
              <p className="text-inkmuted text-xs mb-1">Abonos registrados</p>
              {pago.abonos.map((a) => (
                <div key={a.id} className="flex justify-between text-xs">
                  <span>{new Date(a.fecha).toLocaleDateString("es-MX", { dateStyle: "medium" })} · {METODO_LABEL[a.metodo]}</span>
                  <span className="font-mono">${parseFloat(a.monto).toFixed(2)}</span>
                </div>
              ))}
            </div>
          )}

          <div className="border-t border-border pt-3">
            <p className="text-inkmuted text-xs">Método de pago: <span className="text-ink">{METODO_LABEL[pago.metodo] || pago.metodo}</span></p>
            {pago.notas && <p className="text-inkmuted text-xs mt-1">Notas: {pago.notas}</p>}
          </div>

        </div>
      </div>
    </>
  );
}
