"use client";

import { useState } from "react";
import { signIn } from "next-auth/react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import { leerError } from "@/lib/fetchHelpers";

export default function RegistroPage() {
  const router = useRouter();
  const [form, setForm] = useState({ nombreCompleto: "", email: "", password: "", fechaNacimiento: "", telefono: "" });
  const [error, setError] = useState("");
  const [enviando, setEnviando] = useState(false);

  function set(campo: string, valor: string) {
    setForm((f) => ({ ...f, [campo]: valor }));
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setEnviando(true);
    setError("");

    const res = await fetch("/api/registro", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    });

    if (!res.ok) {
      setError(await leerError(res, "Error al registrarte"));
      setEnviando(false);
      return;
    }

    // Registro exitoso: entra directamente con las credenciales que acaba de crear
    const login = await signIn("credentials", { email: form.email, password: form.password, redirect: false });
    setEnviando(false);

    if (login?.error) {
      router.push("/login");
      return;
    }
    router.push("/dashboard");
    router.refresh();
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-bg px-4 py-10">
      <div className="w-full max-w-sm">
        <div className="text-center mb-6">
          <Image src="/logo.png" alt="Intermed Guayana" width={220} height={62} className="mx-auto mb-4 h-14 w-auto" priority />
          <p className="text-inkmuted text-sm mt-1">Crea tu cuenta de paciente</p>
        </div>

        <form onSubmit={handleSubmit} className="card p-6 space-y-3">
          <div>
            <label className="block text-sm font-medium mb-1">Nombre completo *</label>
            <input required className="input-field w-full px-3 py-2" value={form.nombreCompleto} onChange={(e) => set("nombreCompleto", e.target.value)} />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Fecha de nacimiento *</label>
            <input required type="date" className="input-field w-full px-3 py-2" value={form.fechaNacimiento} onChange={(e) => set("fechaNacimiento", e.target.value)} />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Teléfono</label>
            <input className="input-field w-full px-3 py-2" value={form.telefono} onChange={(e) => set("telefono", e.target.value)} />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Correo electrónico *</label>
            <input required type="email" className="input-field w-full px-3 py-2" value={form.email} onChange={(e) => set("email", e.target.value)} />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Contraseña *</label>
            <input required type="password" minLength={8} className="input-field w-full px-3 py-2" value={form.password} onChange={(e) => set("password", e.target.value)} />
          </div>

          {error && <p className="text-error text-sm" role="alert">{error}</p>}

          <button type="submit" disabled={enviando} className="btn-primary w-full py-2 font-medium">
            {enviando ? "Creando cuenta..." : "Crear mi cuenta"}
          </button>

          <p className="text-center text-sm text-inkmuted">
            ¿Ya tienes cuenta? <Link href="/login" className="text-primary">Entra aquí</Link>
          </p>
        </form>
      </div>
    </div>
  );
}
