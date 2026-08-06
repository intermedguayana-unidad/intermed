"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import NavBar from "@/components/NavBar";

type Medicamento = { nombre: string; dosis: string; frecuencia: string; duracion: string };

type Receta = {
  id: string;
  fecha: string;
  indicaciones: string;
  notas: string | null;
  medicamentos: Medicamento[];
  paciente: { nombreCompleto: string; fechaNacimiento: string };
  medico: { especialidad: string; cedula: string | null; usuario: { nombre: string } };
};

export default function ImprimirRecetaPage({ params }: { params: { id: string } }) {
  const [receta, setReceta] = useState<Receta | null>(null);

  useEffect(() => {
    fetch(`/api/recetas/${params.id}`).then((r) => r.json()).then(setReceta);
  }, [params.id]);

  if (!receta) {
    return (
      <div>
        <NavBar />
        <main className="max-w-2xl mx-auto px-4 py-10">
          <p className="text-inkmuted text-sm">Cargando receta...</p>
        </main>
      </div>
    );
  }

  const edad = Math.floor(
    (Date.now() - new Date(receta.paciente.fechaNacimiento).getTime()) / (365.25 * 24 * 3600 * 1000)
  );

  return (
    <div>
      <div className="no-print">
        <NavBar />
      </div>

      <main className="max-w-2xl mx-auto px-4 py-10">
        <button onClick={() => window.print()} className="btn-primary px-4 py-2 text-sm font-medium mb-6 no-print">
          Imprimir receta
        </button>

        <div className="card p-8">
          {/* Membrete */}
          <div className="flex items-center justify-between border-b border-border pb-4 mb-6">
            <Image src="/logo.png" alt="Intermed Guayana" width={180} height={50} className="h-12 w-auto" />
            <div className="text-right text-sm text-inkmuted">
              <p>{new Date(receta.fecha).toLocaleDateString("es-MX", { day: "2-digit", month: "long", year: "numeric" })}</p>
            </div>
          </div>

          {/* Datos del médico y paciente */}
          <div className="grid grid-cols-2 gap-4 mb-6 text-sm">
            <div>
              <p className="text-inkmuted">Médico tratante</p>
              <p className="font-medium">Dr(a). {receta.medico.usuario.nombre}</p>
              <p className="text-inkmuted">{receta.medico.especialidad}</p>
              {receta.medico.cedula && <p className="text-inkmuted">Céd. prof. {receta.medico.cedula}</p>}
            </div>
            <div>
              <p className="text-inkmuted">Paciente</p>
              <p className="font-medium">{receta.paciente.nombreCompleto}</p>
              <p className="text-inkmuted">{edad} años</p>
            </div>
          </div>

          {/* Medicamentos */}
          <div className="mb-6">
            <p className="font-medium mb-2 font-display text-lg">℞ Prescripción</p>
            <table className="w-full text-sm border-collapse">
              <thead>
                <tr className="text-left text-inkmuted border-b border-border">
                  <th className="py-2">Medicamento / producto</th>
                  <th className="py-2">Dosis</th>
                  <th className="py-2">Frecuencia</th>
                  <th className="py-2">Duración</th>
                </tr>
              </thead>
              <tbody>
                {receta.medicamentos.map((m, i) => (
                  <tr key={i} className="border-b border-border">
                    <td className="py-2">{m.nombre}</td>
                    <td className="py-2">{m.dosis}</td>
                    <td className="py-2">{m.frecuencia}</td>
                    <td className="py-2">{m.duracion}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {receta.indicaciones && (
            <div className="mb-4">
              <p className="text-inkmuted text-sm">Indicaciones generales</p>
              <p className="text-sm">{receta.indicaciones}</p>
            </div>
          )}

          {receta.notas && (
            <div className="mb-6">
              <p className="text-inkmuted text-sm">Notas</p>
              <p className="text-sm">{receta.notas}</p>
            </div>
          )}

          <div className="mt-16 pt-4 border-t border-border text-center text-sm text-inkmuted">
            Firma del médico
          </div>
        </div>
      </main>
    </div>
  );
}
