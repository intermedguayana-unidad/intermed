"use client";

import { useState } from "react";
import { signIn } from "next-auth/react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import Link from "next/link";

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [cargando, setCargando] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setCargando(true);

    try {
      const res = await signIn("credentials", {
        email,
        password,
        redirect: false,
      });

      if (res?.error) {
        setError("Correo o contraseña incorrectos.");
        return;
      }

      if (!res?.ok) {
        setError("No se pudo iniciar sesión. Intenta de nuevo en unos segundos.");
        return;
      }

      router.push("/dashboard");
      router.refresh();
    } catch (err: any) {
      console.error("Error al iniciar sesión:", err);
      setError("No se pudo conectar con el servidor. Revisa tu conexión e intenta de nuevo.");
    } finally {
      setCargando(false);
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-bg px-4">
      <div className="w-full max-w-sm">
        <div className="text-center mb-8">
          <Image src="/logo.png" alt="Intermed Guayana" width={220} height={62} className="mx-auto mb-4 h-14 w-auto" priority />
          <p className="text-inkmuted text-sm mt-1">Accede a tu cuenta</p>
        </div>

        <form onSubmit={handleSubmit} className="card p-6 space-y-4">
          <div>
            <label className="block text-sm font-medium mb-1">Correo electrónico</label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="input-field w-full px-3 py-2"
              placeholder="tucorreo@ejemplo.com"
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-1">Contraseña</label>
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="input-field w-full px-3 py-2"
              placeholder="••••••••"
            />
          </div>

          {error && (
            <p className="text-error text-sm" role="alert">{error}</p>
          )}

          <button
            type="submit"
            disabled={cargando}
            className="btn-primary w-full py-2 font-medium"
          >
            {cargando ? "Entrando..." : "Entrar"}
          </button>

          <div className="flex items-center justify-between text-sm pt-1">
            <Link href="/recuperar" className="text-primary">¿Olvidaste tu contraseña?</Link>
            <Link href="/registro" className="text-primary">Registrarme</Link>
          </div>
        </form>
      </div>
    </div>
  );
}
