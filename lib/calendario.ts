// Genera un enlace para agregar una cita directamente a Google Calendar
export function enlaceGoogleCalendar(cita: {
  fechaHora: string;
  motivo?: string | null;
  paciente: { nombreCompleto: string };
  medico: { usuario: { nombre: string } };
}) {
  const inicio = new Date(cita.fechaHora);
  const fin = new Date(inicio.getTime() + 60 * 60 * 1000); // 1 hora por defecto

  // Formato Google Calendar: YYYYMMDDTHHMMSSZ
  function fmt(d: Date) {
    return d.toISOString().replace(/[-:]/g, "").split(".")[0] + "Z";
  }

  const titulo = `Cita en Intermed Guayana — ${cita.medico.usuario.nombre}`;
  const detalles = [
    `Paciente: ${cita.paciente.nombreCompleto}`,
    cita.motivo ? `Motivo: ${cita.motivo}` : "",
    "Vía Brasil 01-20, Urb. Villa Antillana — Puerto Ordaz",
  ].filter(Boolean).join("\n");

  const params = new URLSearchParams({
    action: "TEMPLATE",
    text: titulo,
    dates: `${fmt(inicio)}/${fmt(fin)}`,
    details: detalles,
    location: "Vía Brasil 01-20, Urb. Villa Antillana, Puerto Ordaz",
  });

  return `https://calendar.google.com/calendar/render?${params}`;
}

// Genera el mensaje de WhatsApp con el enlace de Google Calendar incluido
export function mensajeWhatsAppCita(cita: {
  fechaHora: string;
  motivo?: string | null;
  paciente: { nombreCompleto: string; telefono?: string | null };
  medico: { usuario: { nombre: string } };
}) {
  const fecha = new Date(cita.fechaHora).toLocaleString("es-MX", {
    weekday: "long",
    day: "2-digit",
    month: "long",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });

  const linkCalendar = enlaceGoogleCalendar(cita);

  const partes = [
    `Hola ${cita.paciente.nombreCompleto} 👋`,
    ``,
    `Te recordamos tu cita en *Intermed Guayana*:`,
    `📅 ${fecha}`,
    `👨‍⚕️ Dr(a). ${cita.medico.usuario.nombre}`,
    cita.motivo ? `📋 ${cita.motivo}` : "",
    `📍 Vía Brasil 01-20, Urb. Villa Antillana — Puerto Ordaz`,
    ``,
    `Agrega la cita a tu Google Calendar:\n${linkCalendar}`,
    ``,
    `Si necesitas cambiar o cancelar tu cita, contáctanos. ¡Te esperamos!`,
  ].filter((l) => l !== null && l !== undefined);

  return partes.join("\n");
}

// Arma el enlace completo de wa.me con el mensaje listo
export function enlaceWhatsAppCita(cita: {
  fechaHora: string;
  motivo?: string | null;
  paciente: { nombreCompleto: string; telefono?: string | null };
  medico: { usuario: { nombre: string } };
}) {
  if (!cita.paciente.telefono) return null;
  const numero = cita.paciente.telefono.replace(/[^\d]/g, "");
  const mensaje = mensajeWhatsAppCita(cita);
  return `https://wa.me/${numero}?text=${encodeURIComponent(mensaje)}`;
}
