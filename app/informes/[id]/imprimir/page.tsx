"use client";

import { useEffect, useState } from "react";
import NavBar from "@/components/NavBar";

type MedInfo = { nombre: string; dosis: string; frecuencia: string };

type Informe = {
  id: string;
  fecha: string;
  titulo: string;
  contenido: string;
  diagnostico: string | null;
  planTerapeutico: string | null;
  medicamentos: MedInfo[] | null;
  duracionTratamiento: string | null;
  indicacionesAdministracion: string | null;
  recomendaciones: string | null;
  paciente: { nombreCompleto: string; fechaNacimiento: string; numeroHistoria: string; cedula: string | null };
  medico: { especialidad: string; cedula: string | null; usuario: { nombre: string } };
};

export default function ImprimirInformePage({ params }: { params: { id: string } }) {
  const [informe, setInforme] = useState<Informe | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    fetch(`/api/informes/${params.id}`).then(async (r) => {
      if (r.ok) setInforme(await r.json());
      else setError("No se pudo cargar el informe.");
    });
  }, [params.id]);

  if (error) return (
    <div><NavBar /><main className="max-w-2xl mx-auto px-4 py-10"><p className="text-error text-sm">{error}</p></main></div>
  );
  if (!informe) return (
    <div><NavBar /><main className="max-w-2xl mx-auto px-4 py-10"><p className="text-inkmuted text-sm">Cargando informe...</p></main></div>
  );

  const edad = Math.floor(
    (Date.now() - new Date(informe.paciente.fechaNacimiento).getTime()) / (365.25 * 24 * 3600 * 1000)
  );
  const fecha = new Date(informe.fecha).toLocaleDateString("es-MX", { day: "2-digit", month: "long", year: "numeric" });

  return (
    <>
      <style>{`
        @media print {
          .no-print { display: none !important; }
          body { margin: 0; background: white; }
          .informe-body { padding: 0 !important; }
          .informe-card { box-shadow: none !important; border: none !important; }
          .informe-footer { position: fixed; bottom: 8mm; left: 0; right: 16mm; }
        }
        @page { size: A4; margin: 20mm 16mm 28mm 16mm; }
      `}</style>

      <div className="no-print"><NavBar /></div>

      <div className="informe-body max-w-2xl mx-auto px-4 py-8">
        <button onClick={() => window.print()} className="btn-primary px-4 py-2 text-sm font-medium mb-6 no-print">
          Imprimir informe
        </button>

        <div className="informe-card border border-border rounded-lg overflow-hidden">

          {/* Cabecera con datos del paciente y médico */}
          <div className="px-8 pt-7 pb-4 border-b border-border grid grid-cols-2 gap-4 text-sm">
            <div>
              <p className="text-inkmuted text-xs mb-0.5">Paciente</p>
              <p className="font-semibold">{informe.paciente.nombreCompleto}</p>
              <p className="text-inkmuted text-xs">{informe.paciente.numeroHistoria} · {edad} años{informe.paciente.cedula ? ` · C.I. ${informe.paciente.cedula}` : ""}</p>
            </div>
            <div className="text-right">
              <p className="text-inkmuted text-xs mb-0.5">Médico tratante</p>
              <p className="font-semibold">Dr(a). {informe.medico.usuario.nombre}</p>
              <p className="text-inkmuted text-xs">{informe.medico.especialidad}{informe.medico.cedula ? ` · Céd. ${informe.medico.cedula}` : ""}</p>
              <p className="text-inkmuted text-xs mt-1">{fecha}</p>
            </div>
          </div>

          {/* Cuerpo centrado */}
          <div className="px-8 py-6 text-sm space-y-5 text-center">
            <h1 className="font-display text-lg font-semibold">{informe.titulo}</h1>

            {informe.contenido && (
              <div className="text-left">
                <p className="whitespace-pre-wrap leading-relaxed">{informe.contenido}</p>
              </div>
            )}

            {informe.diagnostico && (
              <div className="text-left">
                <p className="font-semibold text-xs text-inkmuted uppercase tracking-wide mb-1">Diagnóstico</p>
                <p className="whitespace-pre-wrap">{informe.diagnostico}</p>
              </div>
            )}

            {informe.planTerapeutico && (
              <div className="text-left">
                <p className="font-semibold text-xs text-inkmuted uppercase tracking-wide mb-1">Plan terapéutico y conducta</p>
                <p className="whitespace-pre-wrap">{informe.planTerapeutico}</p>
              </div>
            )}

            {informe.medicamentos && informe.medicamentos.length > 0 && (
              <div className="text-left">
                <p className="font-semibold text-xs text-inkmuted uppercase tracking-wide mb-2">Medicamentos</p>
                <table className="w-full text-sm border-collapse">
                  <thead>
                    <tr className="border-b border-border text-left text-inkmuted">
                      <th className="pb-1 font-medium">Medicamento</th>
                      <th className="pb-1 font-medium">Dosis</th>
                      <th className="pb-1 font-medium">Frecuencia</th>
                    </tr>
                  </thead>
                  <tbody>
                    {informe.medicamentos.map((m, i) => (
                      <tr key={i} className="border-b border-border">
                        <td className="py-1.5">{m.nombre}</td>
                        <td className="py-1.5">{m.dosis}</td>
                        <td className="py-1.5">{m.frecuencia}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}

            {informe.duracionTratamiento && (
              <div className="text-left">
                <p className="font-semibold text-xs text-inkmuted uppercase tracking-wide mb-1">Duración del tratamiento</p>
                <p>{informe.duracionTratamiento}</p>
              </div>
            )}

            {informe.indicacionesAdministracion && (
              <div className="text-left">
                <p className="font-semibold text-xs text-inkmuted uppercase tracking-wide mb-1">Indicaciones de administración</p>
                <p className="whitespace-pre-wrap">{informe.indicacionesAdministracion}</p>
              </div>
            )}

            {informe.recomendaciones && (
              <div className="text-left">
                <p className="font-semibold text-xs text-inkmuted uppercase tracking-wide mb-1">Recomendaciones</p>
                <p className="whitespace-pre-wrap">{informe.recomendaciones}</p>
              </div>
            )}

            {/* Firma del médico */}
            <div className="pt-10 flex flex-col items-center gap-1">
              <div className="w-40 border-t border-ink" />
              <p className="font-semibold text-xs mt-1">Dr(a). {informe.medico.usuario.nombre}</p>
              <p className="text-inkmuted text-xs">{informe.medico.especialidad}</p>
              {informe.medico.cedula && <p className="text-inkmuted text-xs">Céd. prof. {informe.medico.cedula}</p>}
            </div>
          </div>

          {/* Pie de página — dirección de la clínica, justificado a la derecha */}
          <div className="informe-footer px-8 py-3 border-t border-border text-right">
            <p className="text-inkmuted text-xs">
              Vía Brasil 01-20, Urb. Villa Antillana — Puerto Ordaz
            </p>
          </div>
        </div>
      </div>
    </>
  );
}
