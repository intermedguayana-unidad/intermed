import { randomUUID } from "node:crypto";
import { prisma } from "@/lib/prisma";
import { jsonPrivado, PRIVADO, verificarAccesoHistoria } from "@/lib/accesoHistoriaGuiada";
import { TAMANO_MAX, tipoAdjunto, validarHistoria } from "@/lib/historiaGuiada";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";
type Params = {params:{id:string}};
const noDisponible = () => jsonPrivado({error:"La historia guiada no está disponible en este momento."},503);
const archivoInvalido = () => jsonPrivado({error:"Usa PDF, JPG o PNG de hasta 2 MiB."},415);

export async function GET(req: Request, {params:{id}}: Params) {
  try {
    const acceso = await verificarAccesoHistoria(id);
    if (acceso.error) return acceso.error;
    const archivo = new URL(req.url).searchParams.get("estudio");
    if (archivo) {
      const [estudio] = await prisma.$queryRaw<{contenido:Uint8Array;tipo:string}[]>`
        SELECT "contenido","tipo" FROM "EstudioMedicoPrivado" WHERE "id"=${archivo} AND "pacienteId"=${id}
      `;
      if (!estudio) return jsonPrivado({error:"No encontrado"},404);
      const extension = estudio.tipo === "application/pdf" ? "pdf" : estudio.tipo === "image/png" ? "png" : "jpg";
      return new Response(new Uint8Array(estudio.contenido),{headers:{
        ...PRIVADO,"Content-Type":"application/octet-stream","Content-Disposition":'attachment; filename="estudio.'+extension+'"',
        "Content-Security-Policy":"default-src 'none'; sandbox",
      }});
    }
    const [historia, estudios] = await Promise.all([
      prisma.$queryRaw<{datos:unknown}[]>`SELECT "datos" FROM "HistoriaMedicaGuiada" WHERE "pacienteId"=${id}`,
      prisma.$queryRaw<{id:string; nombre:string;tamano:number;creadoEn:Date}[]>`
        SELECT "id","nombre","tamano","creadoEn" FROM "EstudioMedicoPrivado" WHERE "pacienteId"=${id} ORDER BY "creadoEn" DESC LIMIT 50
      `,
    ]);
    return jsonPrivado({datos:historia[0]?.datos ?? {antecedentes:[],habitos:{}},estudios});
  } catch { return noDisponible(); }
}

export async function PATCH(req: Request, {params:{id}}: Params) {
  try {
    const acceso = await verificarAccesoHistoria(id);
    if (acceso.error) return acceso.error;
    if (Number(req.headers.get("content-length")) > 8192) return jsonPrivado({error:"Solicitud demasiado grande"},413);
    const datos = validarHistoria(await req.json().catch(() => null));
    if (!datos) return jsonPrivado({error:"Selecciones inválidas"},400);
    await prisma.$executeRaw`
      INSERT INTO "HistoriaMedicaGuiada" ("pacienteId","datos","actualizadoPor")
      VALUES (${id},${JSON.stringify(datos)}::jsonb,${acceso.usuarioId})
      ON CONFLICT ("pacienteId") DO UPDATE SET "datos"=EXCLUDED."datos","actualizadoPor"=EXCLUDED."actualizadoPor","actualizadoEn"=NOW()
    `;
    return jsonPrivado({datos});
  } catch { return noDisponible(); }
}

export async function POST(req: Request, {params:{id}}: Params) {
  try {
    const acceso = await verificarAccesoHistoria(id);
    if (acceso.error) return acceso.error;
    const tipo = req.headers.get("content-type");
    if (!req.body || !tipo || !["application/pdf","image/jpeg","image/png"].includes(tipo)) return archivoInvalido();
    if (Number(req.headers.get("content-length")) > TAMANO_MAX) return jsonPrivado({error:"Máximo 2 MiB por estudio"},413);
    const lector = req.body.getReader();
    const partes: Uint8Array[] = [];
    let tamano = 0;
    while (true) {
      const parte = await lector.read();
      if (parte.done) break;
      tamano += parte.value.byteLength;
      if (tamano > TAMANO_MAX) {
        await lector.cancel();
        return jsonPrivado({error:"Máximo 2 MiB por estudio"},413);
      }
      partes.push(parte.value);
    }
    const contenido = Buffer.concat(partes);
    if (tipoAdjunto(contenido) !== tipo) return archivoInvalido();
    const nombre = (new URL(req.url).searchParams.get("nombre") ?? "").replace(/[\x00-\x1f\x7f/\\]/g," ").trim().slice(0,120) || "Estudio médico";
    const estudioId = randomUUID();
    await prisma.$executeRaw`
      INSERT INTO "EstudioMedicoPrivado" ("id","pacienteId","nombre","tipo","tamano","contenido","cargadoPor")
      VALUES (${estudioId},${id},${nombre},${tipo},${tamano},${contenido},${acceso.usuarioId})
    `;
    return jsonPrivado({id:estudioId},201);
  } catch { return noDisponible(); }
}
