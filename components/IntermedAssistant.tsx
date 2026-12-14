"use client";
import { useState } from "react";
import { INTERMED_ASSISTANT } from "@/lib/intermedAssistant";
import styles from "./LandingPage.module.css";

type Reply = (typeof INTERMED_ASSISTANT)[number];
export default function IntermedAssistant({ elegirCita }: { elegirCita: (tipo: "medica" | "estetica") => void }) {
  const [reply, setReply] = useState<Reply | null>(null);
  return (
    <section id="asistente" className={styles.assistant} aria-labelledby="asistente-titulo">
      <div>
        <p className={styles.label}>Asistente virtual</p>
        <h2 id="asistente-titulo">Hola, soy el asistente de Intermed.</h2>
        <p>Elige una pregunta. Puedo orientarte sobre reservas, ubicación y servicios. No pido datos de salud ni doy diagnósticos.</p>
      </div>
      <div className={styles.assistantBox}>
        <div className={styles.quickReplies} role="group" aria-label="Preguntas sobre Intermed">
          {INTERMED_ASSISTANT.map((item) => (
            <button type="button" key={item.id} aria-pressed={reply?.id === item.id} onClick={() => setReply(item)}>{item.label}</button>
          ))}
        </div>
        <p className={styles.reply} aria-live="polite">{reply ? reply.answer : "¿En qué puedo orientarte?"}</p>
        {reply?.action && (
          <a className={styles.primary} href="#solicitar-cita" onClick={() => { if (reply.action) elegirCita(reply.action); }}>
            {reply.action === "estetica" ? "Solicitar cita de estética" : "Ir a la solicitud de cita"}
          </a>
        )}
      </div>
    </section>
  );
}
