"use client";

import { useState } from "react";

type Tipo = "receta" | "informe" | "factura" | "orden";

interface Props {
  tipo: Tipo;
  id: string;
  tieneEmail: boolean;
  tieneTelefono: boolean;
  recordatorio?: boolean; // si es true, envía el mensaje con tono de recordatorio de deuda
  etiqueta?: string; // texto del botón, por si se quiere personalizar
}

export default function CompartirDocumento({ tipo, id, tieneEmail, tieneTelefono, recordatorio, etiqueta }: Props) {
  const [estado, setEstado] = useState<"idle" | "enviando" | "listo" | "error">("idle");
  const [mensaje, setMensaje] = useState("");

  async function compartir() {
    setEstado("enviando");
    setMensaje("");

    const res = await fetch("/api/compartir", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ tipo, id, recordatorio: !!recordatorio }),
    });

    const data = await res.json().catch(() => ({}));

    if (!res.ok) {
      setEstado("error");
      setMensaje(data.error || "Error al compartir");
      return;
    }

    // Abre WhatsApp si hay enlace disponible
    if (data.whatsappUrl) {
      window.open(data.whatsappUrl, "_blank");
    }

    if (data.correo?.ok) {
      setMensaje("✓ Correo enviado" + (data.whatsappUrl ? " · WhatsApp abierto" : ""));
    } else if (data.whatsappUrl) {
      setMensaje("WhatsApp abierto" + (data.correo?.error ? ` (correo: ${data.correo.error})` : ""));
    } else {
      setMensaje("El paciente no tiene correo ni teléfono registrado");
    }

    setEstado("listo");
    setTimeout(() => setEstado("idle"), 5000);
  }

  if (!tieneEmail && !tieneTelefono) return null;

  return (
    <div className="inline-flex items-center gap-2">
      <button
        onClick={compartir}
        disabled={estado === "enviando"}
        className="btn-secondary px-3 py-1.5 text-xs"
        style={recordatorio ? { color: "var(--accent)", borderColor: "rgba(201,123,74,.4)" } : undefined}
        title={recordatorio ? "Enviar recordatorio de saldo pendiente por correo y WhatsApp" : "Enviar al paciente por correo y/o WhatsApp"}
      >
        {estado === "enviando" ? "Enviando..." : (etiqueta || (recordatorio ? "🔔 Enviar recordatorio" : "Compartir"))}
      </button>
      {mensaje && (
        <span className={`text-xs ${estado === "error" ? "text-error" : "text-success"}`}>
          {mensaje}
        </span>
      )}
    </div>
  );
}
