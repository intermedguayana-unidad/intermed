"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import NavBar from "@/components/NavBar";
import { leerError } from "@/lib/fetchHelpers";

type Examen = { nombre: string; indicaciones: string };

type Orden = {
  id: string;
  fecha: string;
  examenes: Examen[];
  diagnosticoPresuntivo: string | null;
  notas: string | null;
  paciente: { nombreCompleto: string; fechaNacimiento: string; cedula: string | null };
  medico: { especialidad: string; cedula: string | null; usuario: { nombre: string } };
};

export default function ImprimirOrdenPage({ params }: { params: { id: string } }) {
  const [orden, setOrden] = useState<Orden | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    fetch(`/api/ordenes-examen/${params.id}`).then(async (r) => {
      if (r.ok) setOrden(await r.json());
      else setError(await leerError(r, "No se pudo cargar la orden"));
    });
  }, [params.id]);

  if (error) {
    return (
      <div>
        <div className="no-print"><NavBar /></div>
        <main className="max-w-2xl mx-auto px-4 py-10">
          <p className="text-error text-sm">{error}</p>
        </main>
      </div>
    );
  }

  if (!orden) {
    return (
      <div>
        <div className="no-print"><NavBar /></div>
        <main className="max-w-2xl mx-auto px-4 py-10">
          <p className="text-inkmuted text-sm">Cargando orden...</p>
        </main>
      </div>
    );
  }

  const edad = Math.floor(
    (Date.now() - new Date(orden.paciente.fechaNacimiento).getTime()) / (365.25 * 24 * 3600 * 1000)
  );

  return (
    <div>
      <div className="no-print"><NavBar /></div>
      <main className="max-w-2xl mx-auto px-4 py-10">
        <button onClick={() => window.print()} className="btn-primary px-4 py-2 text-sm font-medium mb-6 no-print">
          Imprimir orden
        </button>

        <div className="card p-8">
          <div className="flex items-center justify-between border-b border-border pb-4 mb-6">
            <Image src="/logo.png" alt="Intermed Guayana" width={180} height={50} className="h-12 w-auto" />
            <div className="text-right text-sm text-inkmuted">
              <p>{new Date(orden.fecha).toLocaleDateString("es-MX", { day: "2-digit", month: "long", year: "numeric" })}</p>
            </div>
          </div>

          <h2 className="disp font-display text-center text-lg mb-6" style={{ fontWeight: 600 }}>
            ORDEN DE EXÁMENES / ESTUDIOS
          </h2>

          <div className="grid grid-cols-2 gap-4 mb-6 text-sm">
            <div>
              <p className="text-inkmuted">Médico tratante</p>
              <p className="font-medium">Dr(a). {orden.medico.usuario.nombre}</p>
              <p className="text-inkmuted">{orden.medico.especialidad}</p>
              {orden.medico.cedula && <p className="text-inkmuted">Céd. prof. {orden.medico.cedula}</p>}
            </div>
            <div>
              <p className="text-inkmuted">Paciente</p>
              <p className="font-medium">{orden.paciente.nombreCompleto}</p>
              <p className="text-inkmuted">{edad} años{orden.paciente.cedula ? ` · C.I. ${orden.paciente.cedula}` : ""}</p>
            </div>
          </div>

          {orden.diagnosticoPresuntivo && (
            <div className="mb-4">
              <p className="text-inkmuted text-sm">Diagnóstico presuntivo</p>
              <p className="text-sm">{orden.diagnosticoPresuntivo}</p>
            </div>
          )}

          <div className="mb-6">
            <p className="font-medium mb-2 font-display text-lg">Se solicita:</p>
            <ul className="text-sm space-y-2 list-disc pl-5">
              {orden.examenes.map((ex, i) => (
                <li key={i}>
                  <span className="font-medium">{ex.nombre}</span>
                  {ex.indicaciones && <span className="text-inkmuted"> — {ex.indicaciones}</span>}
                </li>
              ))}
            </ul>
          </div>

          {orden.notas && (
            <div className="mb-6">
              <p className="text-inkmuted text-sm">Notas</p>
              <p className="text-sm">{orden.notas}</p>
            </div>
          )}

          <div className="mt-16 pt-4 border-t border-border text-center text-sm text-inkmuted">
            Firma y sello del médico
          </div>
        </div>
      </main>
    </div>
  );
}
