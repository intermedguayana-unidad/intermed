"use client";

import Link from "next/link";
import Image from "next/image";
import { signOut, useSession } from "next-auth/react";

export default function NavBar() {
  const { data: session } = useSession();
  const rol = (session?.user as any)?.rol;

  return (
    <header className="border-b border-border bg-surface no-print">
      <div className="max-w-5xl mx-auto px-4 py-3 flex items-center justify-between">
        <Link href="/dashboard" className="flex items-center gap-2">
          <Image src="/logo.png" alt="Intermed Guayana" width={140} height={40} className="h-9 w-auto" priority />
        </Link>

        <nav className="flex items-center gap-5 text-sm">
          {(rol === "MEDICO" || rol === "PERSONAL" || rol === "ADMIN" || rol === "ESTETICISTA") && (
            <Link href="/pacientes" className="hover:text-primary">Pacientes</Link>
          )}
          {(rol === "PERSONAL" || rol === "ADMIN" || rol === "MEDICO") && (
            <Link href="/citas" className="hover:text-primary">Citas</Link>
          )}
          {(rol === "PERSONAL" || rol === "ADMIN") && (
            <Link href="/pagos" className="hover:text-primary">Pagos</Link>
          )}
          {(rol === "PERSONAL" || rol === "ADMIN") && (
            <Link href="/reportes" className="hover:text-primary">Reportes</Link>
          )}
          {(rol === "PERSONAL" || rol === "ADMIN" || rol === "MEDICO" || rol === "ESTETICISTA") && (
            <Link href="/inventario" className="hover:text-primary">Inventario</Link>
          )}
          {(rol === "MEDICO" || rol === "ADMIN") && (
            <Link href="/blog" className="hover:text-primary">Blog</Link>
          )}
          {rol === "PACIENTE" && (
            <>
              <Link href="/mi-expediente" className="hover:text-primary">Mi expediente</Link>
              <Link href="/mis-citas" className="hover:text-primary">Mis citas</Link>
            </>
          )}
          {rol === "ADMIN" && (
            <Link href="/admin/usuarios" className="hover:text-primary">Usuarios</Link>
          )}
          <Link href="/perfil" className="hover:text-primary">Mi perfil</Link>
          <span className="text-inkmuted">{session?.user?.name}</span>
          <button
            onClick={() => signOut({ callbackUrl: "/login" })}
            className="btn-secondary px-3 py-1.5"
          >
            Salir
          </button>
        </nav>
      </div>
    </header>
  );
}
