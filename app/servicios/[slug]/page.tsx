import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import styles from "@/components/LandingPage.module.css";
import { notFound } from "next/navigation";
import { SERVICIOS } from "@/lib/intermedPublicServices";
type Props = { params: { slug: string } };
export function generateStaticParams() { return SERVICIOS.map(({ slug }) => ({ slug })); }
export function generateMetadata({ params }: Props): Metadata {
  const servicio = SERVICIOS.find((s) => s.slug === params.slug);
  if (!servicio) notFound();
  return { title: `${servicio.titulo} | Intermed Guayana en Puerto Ordaz`, description: servicio.resumen };
}
export default function ServicioPage({ params }: Props) {
  const servicio = SERVICIOS.find((s) => s.slug === params.slug);
  if (!servicio) notFound();
  return <div className={styles.publicSubpage}>
    <header className="border-b border-border bg-surface"><nav className="mx-auto max-w-3xl px-5 py-4 flex flex-wrap items-center justify-between gap-4">
      <Link href="/"><Image src="/logo.png" width={160} height={45} alt="Intermed Guayana, inicio" className="h-10 w-auto" /></Link>
      <Link href="/#terapias" className="underline">Consultas y terapias</Link>
    </nav></header>
    <main className="mx-auto max-w-3xl px-5 py-12">
      <div className={styles.subHero}><p className="text-sm font-bold uppercase tracking-wider mb-3">Intermed Guayana · Puerto Ordaz</p>
      <h1 className="font-display text-4xl sm:text-5xl mb-5">{servicio.titulo}</h1>
      <p className="text-lg">{servicio.resumen}</p></div>
      <section className="card p-6 mb-6"><h2 className="font-display text-2xl mb-3">Cómo es la valoración</h2><p>{servicio.consulta}</p></section>
      <section className="card p-6 mb-8"><h2 className="font-display text-2xl mb-3">Tu primera visita</h2><p>{servicio.primeraVisita}</p></section>
      <Link href="/#solicitar-cita" className="btn-primary px-5 py-3 inline-block">Pedir cita médica</Link>
      <p className="text-inkmuted mt-4">Recepción confirma la disponibilidad. El sitio no atiende emergencias.</p>
    </main>
  </div>;
}
