"use client";

import { useState } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";

export default function RestablecerPage({ params }: { params: { token: string } }) {
  const router = useRouter();
  const [password, setPassword] = useState("");
  const [confirmar, setConfirmar] = useState("");
  const [error, setError] = useState("");
  const [enviando, setEnviando] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");

    if (password !== confirmar) {
      setError("Las contraseñas no coinciden");
      return;
    }

    setEnviando(true);

    const res = await fetch(`/api/recuperar/${params.token}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ password }),
    });

    setEnviando(false);

    if (!res.ok) {
      const data = await res.json().catch(() => ({}));
      setError(data.error || "Error al cambiar la contraseña. Intenta de nuevo.");
      return;
    }

    router.push("/login?recuperado=1");
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-bg px-4">
      <div className="w-full max-w-sm">
        <div className="text-center mb-6">
          <Image src="/logo.png" alt="Intermed Guayana" width={220} height={62} className="mx-auto mb-4 h-14 w-auto" priority />
        </div>

        <form onSubmit={handleSubmit} className="card p-6 space-y-3">
          <h1 className="font-display text-xl mb-1">Nueva contraseña</h1>
          <p className="text-inkmuted text-sm mb-2">Elige una contraseña segura de al menos 8 caracteres.</p>

          <div>
            <label className="block text-sm font-medium mb-1">Nueva contraseña</label>
            <input required type="password" minLength={8} className="input-field w-full px-3 py-2" value={password} onChange={(e) => setPassword(e.target.value)} />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Confirmar contraseña</label>
            <input required type="password" minLength={8} className="input-field w-full px-3 py-2" value={confirmar} onChange={(e) => setConfirmar(e.target.value)} />
          </div>

          {error && <p className="text-error text-sm">{error}</p>}

          <button type="submit" disabled={enviando} className="btn-primary w-full py-2 font-medium">
            {enviando ? "Guardando..." : "Cambiar contraseña"}
          </button>
        </form>
      </div>
    </div>
  );
}
