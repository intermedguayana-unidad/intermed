"use client";

import { useEffect, useState } from "react";
import { useSession } from "next-auth/react";
import NavBar from "@/components/NavBar";
import { leerError } from "@/lib/fetchHelpers";

export default function MiExpedientePage() {
  const { data: session } = useSession();
  const [paciente, setPaciente] = useState<any>(null);
  const [error, setError] = useState("");

  async function cargar() {
    setError("");
    try {
      const res = await fetch(`/api/mi-paciente`);
      if (res.ok) {
        setPaciente(await res.json());
      } else {
        setError(await leerError(res, "No se pudo cargar tu expediente"));
      }
    } catch {
      setError("No se pudo conectar con el servidor. Revisa tu conexión e intenta de nuevo.");
    }
  }

  useEffect(() => {
    if (!session) return;
    cargar();
  }, [session]);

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
          <p className="text-inkmuted text-sm">Cargando tu expediente...</p>
        </main>
      </div>
    );
  }

  return (
    <div>
      <NavBar />
      <main className="max-w-3xl mx-auto px-4 py-10">
        <h1 className="font-display text-2xl mb-6">Mi expediente</h1>

        <h2 className="font-display text-lg mb-3">Mis informes</h2>
        {paciente.informes.length === 0 ? (
          <p className="text-inkmuted text-sm mb-8">Tu médico todavía no ha compartido ningún informe contigo.</p>
        ) : (
          <ul className="space-y-3 mb-8">
            {paciente.informes.map((inf: any) => (
              <li key={inf.id} className="card p-4 flex items-center justify-between">
                <div>
                  <p className="font-medium">{inf.titulo}</p>
                  <p className="text-inkmuted text-sm">
                    {new Date(inf.fecha).toLocaleDateString("es-MX", { day: "2-digit", month: "short", year: "numeric" })} · Dr(a). {inf.medico.usuario.nombre}
                  </p>
                </div>
                <a href={`/informes/${inf.id}/imprimir`} target="_blank" className="btn-secondary px-3 py-1.5 text-sm">Ver / imprimir</a>
              </li>
            ))}
          </ul>
        )}

        <h2 className="font-display text-lg mb-3">Mis recetas</h2>
        {paciente.recetas.length === 0 ? (
          <p className="text-inkmuted text-sm">No tienes recetas emitidas.</p>
        ) : (
          <ul className="space-y-3">
            {paciente.recetas.map((r: any) => (
              <li key={r.id} className="card p-4 flex items-center justify-between">
                <div>
                  <p className="font-medium">{r.medicamentos.map((m: any) => m.nombre).join(", ")}</p>
                  <p className="text-inkmuted text-sm">
                    {new Date(r.fecha).toLocaleDateString("es-MX", { day: "2-digit", month: "short", year: "numeric" })} · Dr(a). {r.medico.usuario.nombre}
                  </p>
                </div>
                <a href={`/recetas/${r.id}/imprimir`} target="_blank" className="btn-secondary px-3 py-1.5 text-sm">Ver / imprimir</a>
              </li>
            ))}
          </ul>
        )}
      </main>
    </div>
  );
}
