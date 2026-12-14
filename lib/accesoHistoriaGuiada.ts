import { getServerSession } from "next-auth";
import { NextResponse } from "next/server";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export const PRIVADO = {"Cache-Control":"private, no-store","X-Content-Type-Options":"nosniff"};
export const jsonPrivado = (body: unknown, status = 200) => NextResponse.json(body, { status, headers: PRIVADO });

export async function verificarAccesoHistoria(id: string) {
  const session = await getServerSession(authOptions);
  const usuarioId = (session?.user as {id?: string; rol?: string} | undefined)?.id;
  if (!usuarioId) return { error: jsonPrivado({error:"No autorizado"},401) };
  const usuario = await prisma.usuario.findUnique({where:{id:usuarioId},select:{activo:true,rol:true}});
  if (!usuario?.activo || !["MEDICO","ADMIN"].includes(usuario.rol)) {
    return { error: jsonPrivado({error:"No autorizado"},403) };
  }
  const paciente = await prisma.paciente.findUnique({where:{id},select:{id:true}});
  if (!paciente) return {error:jsonPrivado({error:"No encontrado"},404)};
  return {usuarioId};
}
