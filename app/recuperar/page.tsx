"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";

export default function RecuperarPage() {
  const [email, setEmail] = useState("");
  const [enviado, setEnviado] = useState(false);
  const [error, setError] = useState("");
  const [enviando, setEnviando] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setEnviando(true);
    setError("");

    const res = await fetch("/api/recuperar", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email }),
    });

    setEnviando(false);

    if (!res.ok) {
      const data = await res.json().catch(() => ({}));
      setError(data.error || "Error al enviar el correo. Intenta de nuevo.");
      return;
    }

    setEnviado(true);
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-bg px-4">
      <div className="w-full max-w-sm">
        <div className="text-center mb-6">
          <Image src="/logo.png" alt="Intermed Guayana" width={220} height={62} className="mx-auto mb-4 h-14 w-auto" priority />
        </div>

        <div className="card p-6">
          {enviado ? (
            <div className="text-center">
              <p className="font-display text-lg mb-3">Revisa tu correo</p>
              <p className="text-inkmuted text-sm mb-4">
                Si el correo <strong>{email}</strong> está registrado, recibirás un enlace para restablecer tu contraseña. El enlace expira en 1 hora.
              </p>
              <Link href="/login" className="text-primary text-sm">Volver al inicio de sesión</Link>
            </div>
          ) : (
            <>
              <h1 className="font-display text-xl mb-1">¿Olvidaste tu contraseña?</h1>
              <p className="text-inkmuted text-sm mb-4">Escribe tu correo y te enviaremos un enlace para restablecerla.</p>

              <form onSubmit={handleSubmit} className="space-y-3">
                <div>
                  <label className="block text-sm font-medium mb-1">Correo electrónico</label>
                  <input required type="email" className="input-field w-full px-3 py-2" value={email} onChange={(e) => setEmail(e.target.value)} />
                </div>
                {error && <p className="text-error text-sm">{error}</p>}
                <button type="submit" disabled={enviando} className="btn-primary w-full py-2 font-medium">
                  {enviando ? "Enviando..." : "Enviar enlace"}
                </button>
                <p className="text-center text-sm">
                  <Link href="/login" className="text-primary">Volver al inicio de sesión</Link>
                </p>
              </form>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
