import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { redirect } from "next/navigation";
import LandingPage from "@/components/LandingPage";

export const metadata = {
  title: "Intermed Guayana | Consulta médica y estética en Puerto Ordaz",
  description: "Consulta médica, estética facial y corporal en Villa Antillana, Puerto Ordaz. Atención con cita previa.",
};

export default async function Home() {
  const session = await getServerSession(authOptions);
  if (session) redirect("/dashboard");
  return <LandingPage />;
}
