import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import NavBar from "@/components/NavBar";
import Link from "next/link";

export default async function Dashboard() {
  const session = await getServerSession(authOptions);
  const rol = (session?.user as any)?.rol;

  const accesos: { href: string; titulo: string; desc: string; roles: string[] }[] = [
    { href: "/pacientes", titulo: "Pacientes", desc: "Expedientes e historial médico", roles: ["MEDICO", "PERSONAL", "ADMIN", "ESTETICISTA"] },
    { href: "/citas", titulo: "Citas", desc: "Agenda de la clínica", roles: ["MEDICO", "PERSONAL", "ADMIN"] },
    { href: "/pagos", titulo: "Pagos", desc: "Registro de cobros", roles: ["PERSONAL", "ADMIN"] },
    { href: "/reportes", titulo: "Reportes", desc: "Ingresos por médico", roles: ["PERSONAL", "ADMIN"] },
    { href: "/inventario", titulo: "Inventario", desc: "Stock de productos e insumos", roles: ["PERSONAL", "ADMIN", "MEDICO", "ESTETICISTA"] },
    { href: "/mi-expediente", titulo: "Mi expediente", desc: "Tu historial médico", roles: ["PACIENTE"] },
    { href: "/mis-citas", titulo: "Mis citas", desc: "Agenda y solicita citas", roles: ["PACIENTE"] },
  ].filter((a) => a.roles.includes(rol));

  return (
    <div>
      <NavBar />
      <main className="max-w-5xl mx-auto px-4 py-10">
        <h1 className="font-display text-2xl mb-1">Hola, {session?.user?.name}</h1>
        <p className="text-inkmuted mb-8">¿Qué necesitas hacer hoy?</p>

        <div className="grid sm:grid-cols-2 gap-4">
          {accesos.map((a) => (
            <Link key={a.href} href={a.href} className="card p-5 block hover:border-primary transition-colors">
              <h2 className="font-display text-lg text-primary">{a.titulo}</h2>
              <p className="text-inkmuted text-sm mt-1">{a.desc}</p>
            </Link>
          ))}
        </div>
      </main>
    </div>
  );
}
