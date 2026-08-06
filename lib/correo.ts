// Servicio de correo centralizado usando Resend (https://resend.com)
// Plan gratuito: 100 correos/día, más que suficiente para una clínica pequeña.
//
// Para activarlo:
// 1. Crea cuenta en https://resend.com
// 2. Ve a "API Keys" y genera una clave
// 3. Agrégala a tu .env como RESEND_API_KEY=re_xxxxxxxxx
// 4. En Resend, verifica un dominio o usa el dominio de prueba onboarding@resend.dev
//    (si usas el dominio de prueba, solo puede enviar a tu propio correo registrado en Resend)

const RESEND_API_KEY = process.env.RESEND_API_KEY;
const FROM_EMAIL = process.env.FROM_EMAIL || "Intermed Guayana <noreply@intermedguayana.com>";
const APP_URL = process.env.NEXTAUTH_URL || "http://localhost:3000";

interface CorreoOpciones {
  para: string;
  asunto: string;
  html: string;
}

export async function enviarCorreo({ para, asunto, html }: CorreoOpciones): Promise<{ ok: boolean; error?: string }> {
  if (!RESEND_API_KEY) {
    console.warn("RESEND_API_KEY no configurada — correo no enviado");
    return { ok: false, error: "Servicio de correo no configurado" };
  }

  try {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${RESEND_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ from: FROM_EMAIL, to: para, subject: asunto, html }),
    });

    if (!res.ok) {
      const data = await res.json().catch(() => ({}));
      console.error("Error Resend:", data);
      return { ok: false, error: data?.message || "Error al enviar el correo" };
    }

    return { ok: true };
  } catch (err: any) {
    console.error("Error enviando correo:", err);
    return { ok: false, error: "No se pudo conectar con el servicio de correo" };
  }
}

// ── Plantillas ──────────────────────────────────────────────────────────────

export function plantillaBase(contenido: string): string {
  return `
  <!DOCTYPE html>
  <html lang="es">
  <head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1"></head>
  <body style="margin:0;padding:0;background:#FAF8F4;font-family:-apple-system,Helvetica,Arial,sans-serif;color:#26302C;">
    <table width="100%" cellpadding="0" cellspacing="0" style="padding:32px 16px;">
      <tr><td align="center">
        <table width="560" cellpadding="0" cellspacing="0" style="background:#fff;border:1px solid #E4DFD5;border-radius:10px;overflow:hidden;">
          <tr>
            <td style="background:#0B2844;padding:20px 32px;">
              <p style="margin:0;color:#fff;font-size:20px;font-weight:600;">Intermed Guayana</p>
            </td>
          </tr>
          <tr><td style="padding:32px;">${contenido}</td></tr>
          <tr>
            <td style="padding:16px 32px;border-top:1px solid #E4DFD5;text-align:right;">
              <p style="margin:0;font-size:11px;color:#5B6862;">Vía Brasil 01-20, Urb. Villa Antillana — Puerto Ordaz</p>
            </td>
          </tr>
        </table>
      </td></tr>
    </table>
  </body>
  </html>`;
}

export function correoRecuperacion(nombre: string, enlace: string): string {
  return plantillaBase(`
    <h2 style="margin:0 0 12px;font-size:20px;color:#0B2844;">Recuperar contraseña</h2>
    <p style="margin:0 0 8px;">Hola, <strong>${nombre}</strong>.</p>
    <p style="margin:0 0 20px;color:#5B6862;">Recibimos una solicitud para restablecer la contraseña de tu cuenta en Intermed Guayana. Este enlace es válido por <strong>1 hora</strong>.</p>
    <a href="${enlace}" style="display:inline-block;background:#0B2844;color:#fff;padding:12px 24px;border-radius:8px;text-decoration:none;font-weight:500;">Restablecer contraseña</a>
    <p style="margin:20px 0 0;font-size:12px;color:#5B6862;">Si no solicitaste esto, ignora este correo — tu contraseña no cambiará.</p>
  `);
}

export function correoDocumento(nombre: string, tipo: string, enlace: string): string {
  const TIPO_LABEL: Record<string, string> = {
    receta: "Receta médica",
    informe: "Informe médico",
    factura: "Factura",
    orden: "Orden de exámenes",
  };
  const etiqueta = TIPO_LABEL[tipo] || tipo;
  return plantillaBase(`
    <h2 style="margin:0 0 12px;font-size:20px;color:#0B2844;">${etiqueta}</h2>
    <p style="margin:0 0 8px;">Hola, <strong>${nombre}</strong>.</p>
    <p style="margin:0 0 20px;color:#5B6862;">Tu médico ha compartido contigo un documento desde Intermed Guayana. Puedes verlo e imprimirlo en el enlace de abajo.</p>
    <a href="${enlace}" style="display:inline-block;background:#0B2844;color:#fff;padding:12px 24px;border-radius:8px;text-decoration:none;font-weight:500;">Ver ${etiqueta}</a>
    <p style="margin:20px 0 0;font-size:12px;color:#5B6862;">Este enlace te llevará directamente al documento. Si tienes preguntas, comunícate con la clínica.</p>
  `);
}

export { APP_URL };
