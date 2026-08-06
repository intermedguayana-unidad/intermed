"use client";

import { useState } from "react";
import { useSession } from "next-auth/react";
import NavBar from "@/components/NavBar";
import { leerError } from "@/lib/fetchHelpers";

export default function PerfilPage() {
  const { data: session } = useSession();
  const [passwordActual, setPasswordActual] = useState("");
  const [passwordNueva, setPasswordNueva] = useState("");
  const [confirmar, setConfirmar] = useState("");
  const [error, setError] = useState("");
  const [exito, setExito] = useState(false);
  const [enviando, setEnviando] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setExito(false);

    if (passwordNueva !== confirmar) {
      setError("Las contraseñas nuevas no coinciden");
      return;
    }

    setEnviando(true);
    const res = await fetch("/api/perfil/password", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ passwordActual, passwordNueva }),
    });
    setEnviando(false);

    if (!res.ok) {
      setError(await leerError(res, "Error al cambiar la contraseña"));
      return;
    }

    setExito(true);
    setPasswordActual("");
    setPasswordNueva("");
    setConfirmar("");
  }

  return (
    <div>
      <NavBar />
      <main className="max-w-md mx-auto px-4 py-10">
        <h1 className="font-display text-2xl mb-1">Mi perfil</h1>
        <p className="text-inkmuted text-sm mb-6">{session?.user?.name} · {session?.user?.email}</p>

        <form onSubmit={handleSubmit} className="card p-5 space-y-3">
          <h2 className="font-medium">Cambiar contraseña</h2>

          <div>
            <label className="block text-sm font-medium mb-1">Contraseña actual</label>
            <input required type="password" className="input-field w-full px-3 py-2" value={passwordActual} onChange={(e) => setPasswordActual(e.target.value)} />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Contraseña nueva</label>
            <input required type="password" minLength={8} className="input-field w-full px-3 py-2" value={passwordNueva} onChange={(e) => setPasswordNueva(e.target.value)} />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Confirmar contraseña nueva</label>
            <input required type="password" minLength={8} className="input-field w-full px-3 py-2" value={confirmar} onChange={(e) => setConfirmar(e.target.value)} />
          </div>

          {error && <p className="text-error text-sm">{error}</p>}
          {exito && <p className="text-success text-sm">Contraseña actualizada correctamente.</p>}

          <button type="submit" disabled={enviando} className="btn-primary px-4 py-2 text-sm font-medium">
            {enviando ? "Guardando..." : "Actualizar contraseña"}
          </button>
        </form>
      </main>
    </div>
  );
}
