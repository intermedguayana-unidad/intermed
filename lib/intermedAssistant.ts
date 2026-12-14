export const INTERMED_ASSISTANT = [
  { id: "cita-medica", label: "Pedir cita médica", answer: "Puedes enviar una solicitud de cita médica desde esta página. Recepción te confirma el día y la hora.", action: "medica" },
  { id: "cita-estetica", label: "Facial y corporal", answer: "Tenemos limpieza facial, tratamientos corporales y masajes, según disponibilidad. Puedes solicitar una cita de estética aparte de la consulta médica.", action: "estetica" },
  { id: "ubicacion", label: "Ubicación y horario", answer: "Estamos en Vía Brasil 01-20, Villa Antillana, Puerto Ordaz. Atendemos de lunes a sábado, de 8:00 a. m. a 12:00 p. m., con cita previa.", action: null },
  { id: "primera-consulta", label: "Primera consulta", answer: "En la primera cita, el equipo revisa tu caso antes de recomendar opciones. No hace falta enviar síntomas, fotos ni estudios para reservar.", action: "medica" },
  { id: "recepcion", label: "Hablar con recepción", answer: "Para confirmar disponibilidad, envía tu solicitud desde la página y recepción se pondrá en contacto. Este asistente no confirma citas ni atiende emergencias.", action: "medica" },
] as const;
