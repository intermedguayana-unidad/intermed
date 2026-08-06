"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import NavBar from "@/components/NavBar";
import { TIPO_TRATAMIENTO_LABEL } from "@/lib/plantillasEstetica";

type Historia = {
  id: string;
  fecha: string;
  tipoTratamiento: string;
  otroTratamiento: string | null;
  zonaTratada: string | null;
  recomendacionesPostTratamiento: string;
  paciente: { nombreCompleto: string };
  esteticista: { especialidad: string; usuario: { nombre: string } };
};

export default function ImprimirHistoriaEsteticaPage({ params }: { params: { id: string } }) {
  const [historia, setHistoria] = useState<Historia | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    fetch(`/api/historia-estetica/${params.id}`).then(async (r) => {
      if (r.ok) setHistoria(await r.json());
      else setError("No se pudo cargar la ficha.");
    });
  }, [params.id]);

  if (error) return <div><div className="no-print"><NavBar /></div><main className="max-w-2xl mx-auto px-4 py-10"><p className="text-error text-sm">{error}</p></main></div>;
  if (!historia) return <div><div className="no-print"><NavBar /></div><main className="max-w-2xl mx-auto px-4 py-10"><p className="text-inkmuted text-sm">Cargando...</p></main></div>;

  const tratamientoLabel = historia.tipoTratamiento === "OTRO"
    ? (historia.otroTratamiento || "Tratamiento")
    : TIPO_TRATAMIENTO_LABEL[historia.tipoTratamiento] || historia.tipoTratamiento;

  return (
    <>
      <style>{`
        @media print {
          .no-print { display: none !important; }
          body { margin: 0; background: white; }
        }
        @page { size: A5; margin: 12mm; }
      `}</style>

      <div className="no-print"><NavBar /></div>

      <main className="max-w-lg mx-auto px-4 py-8">
        <button onClick={() => window.print()} className="btn-primary px-4 py-2 text-sm font-medium mb-6 no-print">
          Imprimir para entregar al paciente
        </button>

        <div className="card p-6">
          <div className="flex items-center justify-between border-b border-border pb-4 mb-4">
            <Image src="/logo.png" alt="Intermed Guayana" width={150} height={42} className="h-10 w-auto" />
            <p className="text-inkmuted text-xs">{new Date(historia.fecha).toLocaleDateString("es-MX", { day: "2-digit", month: "long", year: "numeric" })}</p>
          </div>

          <p className="text-inkmuted text-xs mb-0.5">Paciente</p>
          <p className="font-medium mb-3">{historia.paciente.nombreCompleto}</p>

          <p className="text-inkmuted text-xs mb-0.5">Tratamiento realizado</p>
          <p className="font-display text-lg mb-1" style={{ color: "var(--primary)" }}>{tratamientoLabel}</p>
          {historia.zonaTratada && <p className="text-inkmuted text-sm mb-4">Zona: {historia.zonaTratada}</p>}

          <div className="border-t border-border pt-4 mt-2">
            <p className="font-medium text-sm mb-2">Recomendaciones post-tratamiento</p>
            <div className="text-sm whitespace-pre-wrap leading-relaxed">{historia.recomendacionesPostTratamiento}</div>
          </div>

          <div className="border-t border-border pt-3 mt-6 text-center">
            <p className="text-sm font-medium">{historia.esteticista.usuario.nombre}</p>
            <p className="text-inkmuted text-xs">{historia.esteticista.especialidad}</p>
          </div>

          <p className="text-inkmuted text-xs text-right mt-4">
            Vía Brasil 01-20, Urb. Villa Antillana — Puerto Ordaz
          </p>
        </div>
      </main>
    </>
  );
}
