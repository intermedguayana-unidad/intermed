import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { enviarCorreo, correoDocumento, APP_URL } from "@/lib/correo";

// POST /api/compartir — envía un documento por correo al paciente
// body: { tipo: "receta"|"informe"|"factura"|"orden", id: string }
export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session) return NextResponse.json({ error: "No autorizado" }, { status: 401 });

    const rol = (session.user as any).rol;
    if (!["MEDICO", "PERSONAL", "ADMIN"].includes(rol)) {
      return NextResponse.json({ error: "No autorizado" }, { status: 403 });
    }

    const { tipo, id, recordatorio } = await req.json();
    if (!tipo || !id) return NextResponse.json({ error: "tipo e id son requeridos" }, { status: 400 });

    // Obtiene el nombre y correo del paciente según el tipo de documento
    let nombrePaciente = "";
    let emailPaciente: string | null = null;
    let telefonoPaciente: string | null = null;
    let enlace = "";
    let facturaDoc: any = null;

    if (tipo === "receta") {
      const doc = await prisma.receta.findUnique({ where: { id }, include: { paciente: true } });
      if (!doc) return NextResponse.json({ error: "No encontrado" }, { status: 404 });
      nombrePaciente = doc.paciente.nombreCompleto;
      emailPaciente = doc.paciente.email;
      telefonoPaciente = doc.paciente.telefono;
      enlace = `${APP_URL}/recetas/${id}/imprimir`;
    } else if (tipo === "informe") {
      const doc = await prisma.informe.findUnique({ where: { id }, include: { paciente: true } });
      if (!doc) return NextResponse.json({ error: "No encontrado" }, { status: 404 });
      nombrePaciente = doc.paciente.nombreCompleto;
      emailPaciente = doc.paciente.email;
      telefonoPaciente = doc.paciente.telefono;
      enlace = `${APP_URL}/informes/${id}/imprimir`;
    } else if (tipo === "factura") {
      const doc = await prisma.pago.findUnique({ where: { id }, include: { paciente: true, abonos: true } });
      if (!doc) return NextResponse.json({ error: "No encontrado" }, { status: 404 });
      nombrePaciente = doc.paciente.nombreCompleto;
      emailPaciente = doc.paciente.email;
      telefonoPaciente = doc.paciente.telefono;
      enlace = `${APP_URL}/pagos/${id}/factura`;
      facturaDoc = doc;
    } else if (tipo === "orden") {
      const doc = await prisma.ordenExamen.findUnique({ where: { id }, include: { paciente: true } });
      if (!doc) return NextResponse.json({ error: "No encontrado" }, { status: 404 });
      nombrePaciente = doc.paciente.nombreCompleto;
      emailPaciente = doc.paciente.email;
      telefonoPaciente = doc.paciente.telefono;
      enlace = `${APP_URL}/ordenes-examen/${id}/imprimir`;
    } else {
      return NextResponse.json({ error: "Tipo de documento no válido" }, { status: 400 });
    }

    const resultados: Record<string, any> = {};

    // Envío por correo
    if (emailPaciente) {
      const resultado = await enviarCorreo({
        para: emailPaciente,
        asunto: recordatorio ? `Recordatorio de saldo pendiente — Intermed Guayana` : `Tu documento de Intermed Guayana`,
        html: correoDocumento(nombrePaciente, tipo, enlace),
      });
      resultados.correo = resultado;
    } else {
      resultados.correo = { ok: false, error: "El paciente no tiene correo registrado" };
    }

    // Enlace de WhatsApp (se devuelve al cliente para que abra WhatsApp)
    if (telefonoPaciente) {
      const numero = telefonoPaciente.replace(/[^\d]/g, "");
      let mensaje: string;

      if (tipo === "factura" && facturaDoc) {
        const METODO_LABEL: Record<string, string> = {
          EFECTIVO: "Efectivo", TARJETA: "Tarjeta", TRANSFERENCIA: "Transferencia",
          PAGO_MOVIL: "Pago móvil", CASHEA: "Cashea", OTRO: "Otro",
        };
        const lineas = (facturaDoc.lineas as any[]) || [];
        const totalAbonado = (facturaDoc.abonos || []).reduce((acc: number, a: any) => acc + Number(a.monto), 0);
        const saldo = Number(facturaDoc.total) - totalAbonado;

        const detalleLineas = lineas
          .map((l) => `• ${l.descripcion} (x${l.cantidad}): $${(l.cantidad * l.precioUnit).toFixed(2)}`)
          .join("\n");

        const partes = [
          `Hola ${nombrePaciente} 👋`,
          ``,
          recordatorio
            ? `Te escribimos de *Intermed Guayana* para recordarte que tienes un saldo pendiente en tu factura *${facturaDoc.numeroFactura}*:`
            : `Aquí está el detalle de tu factura *${facturaDoc.numeroFactura}* de Intermed Guayana:`,
          ``,
          detalleLineas,
          ``,
          `Subtotal: $${Number(facturaDoc.subtotal).toFixed(2)}`,
          Number(facturaDoc.descuento) > 0 ? `Descuento: -$${Number(facturaDoc.descuento).toFixed(2)}` : "",
          Number(facturaDoc.iva) > 0 ? `IVA (${facturaDoc.iva}%): $${Number(facturaDoc.ivaMonro).toFixed(2)}` : "",
          `*Total: $${Number(facturaDoc.total).toFixed(2)}*`,
          totalAbonado > 0 ? `Abonado: $${totalAbonado.toFixed(2)}` : "",
          saldo > 0.01 ? `*Saldo pendiente: $${saldo.toFixed(2)}*` : `✅ Factura pagada por completo`,
          ``,
          recordatorio ? `Cuando puedas, acércate a la clínica o contáctanos para coordinar el pago. ¡Gracias!` : `Método: ${METODO_LABEL[facturaDoc.metodo] || facturaDoc.metodo}`,
          ``,
          `Puedes ver la factura completa aquí: ${enlace}`,
        ].filter((l) => l !== "");

        mensaje = partes.join("\n");
      } else {
        const TIPO_LABEL: Record<string, string> = {
          receta: "receta médica", informe: "informe médico", orden: "orden de exámenes",
        };
        mensaje = `Hola ${nombrePaciente}, te compartimos tu ${TIPO_LABEL[tipo] || "documento"} desde Intermed Guayana. Puedes verlo aquí: ${enlace}`;
      }

      resultados.whatsappUrl = `https://wa.me/${numero}?text=${encodeURIComponent(mensaje)}`;
    } else {
      resultados.whatsappUrl = null;
    }

    return NextResponse.json(resultados);
  } catch (err: any) {
    console.error("Error compartir:", err);
    return NextResponse.json({ error: "Error al compartir el documento" }, { status: 500 });
  }
}
