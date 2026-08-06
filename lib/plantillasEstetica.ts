// Plantillas de recomendaciones post-tratamiento, editables por el esteticista antes de guardar.
// Basadas en buenas prácticas generales de la industria — no reemplazan el criterio profesional
// de cada esteticista, quien puede y debe ajustarlas según el caso de cada paciente.

export const PLANTILLAS_POST_TRATAMIENTO: Record<string, string> = {
  LIMPIEZA_FACIAL: `• No laves ni toques el rostro en las próximas 12-24 horas — deja que la piel respire y se regenere.
• Evita el sol directo y usa protector solar (mínimo FPS 30) al salir, incluso en días nublados.
• No uses maquillaje el resto del día si es posible.
• Espera al menos 5-7 días antes de volver a exfoliar o usar mascarillas activas.
• Evita actividades que generen sudoración excesiva (gimnasio, sauna) durante las primeras 24-48 horas.
• Mantente bien hidratada(o) bebiendo suficiente agua.
• Es normal ver la piel algo enrojecida o sensible las primeras horas — si notas irritación que no mejora, contáctanos.
• Retoma tu rutina de cuidado facial habitual de forma gradual y con productos suaves.`,

  MASAJE_RELAJANTE: `• Tómate unos minutos para reposar antes de retomar tus actividades — no salgas corriendo.
• Bebe abundante agua en las próximas horas para ayudar a tu cuerpo a eliminar toxinas.
• Evita actividades estresantes o pantallas por al menos un rato; prolonga la sensación de calma.
• Un baño tibio o estiramientos suaves pueden ayudar a mantener la relajación lograda.
• Es normal sentir somnolencia o mucha relajación — evita conducir largas distancias inmediatamente después si te sientes así.
• Procura una buena noche de descanso.`,

  MASAJE_DESCONTRACTURANTE: `• Evita ejercicio físico intenso o cargar peso en las próximas 24 horas.
• Bebe al menos 2 litros de agua en las siguientes 24 horas — ayuda a tu cuerpo a procesar la liberación de tensión muscular.
• Es normal sentir algo de sensibilidad o "agujetas" en la zona tratada por 1-2 días; no es motivo de alarma.
• Aplica calor local suave (compresa tibia) si sientes molestia, nunca hielo salvo indicación contraria.
• Evita forzar la zona trabajada — deja que el músculo se recupere con normalidad.
• Mantén una buena postura en tus actividades diarias para prolongar el beneficio del tratamiento.
• Si el dolor aumenta en vez de disminuir después de 48 horas, contáctanos.`,

  MASAJE_CORPORAL: `• Bebe abundante agua durante el resto del día.
• Evita comidas muy pesadas inmediatamente después de la sesión.
• Descansa lo que puedas el resto del día para que tu cuerpo aproveche el tratamiento.
• Evita exposición solar directa sobre la piel tratada por al menos 24 horas.
• Usa ropa cómoda y holgada al salir de tu sesión.`,

  TRATAMIENTO_CORPORAL: `• Sigue las indicaciones específicas de hidratación de la piel según el producto usado en tu sesión.
• Evita el sol directo sobre la zona tratada por al menos 24-48 horas y usa protector solar si vas a exponerte.
• No apliques otros productos o tratamientos sobre la misma zona hasta la próxima indicación.
• Bebe abundante agua para apoyar el proceso natural de tu piel y cuerpo.
• Usa ropa holgada que no roce la zona tratada las primeras horas.`,

  OTRO: `• Sigue las indicaciones específicas que te dio tu esteticista para este tratamiento.
• Mantente bien hidratada(o) y evita el sol directo sobre la zona tratada.
• Ante cualquier reacción inusual, contáctanos.`,
};

export const TIPO_TRATAMIENTO_LABEL: Record<string, string> = {
  LIMPIEZA_FACIAL: "Limpieza facial",
  MASAJE_RELAJANTE: "Masaje relajante",
  MASAJE_DESCONTRACTURANTE: "Masaje descontracturante",
  MASAJE_CORPORAL: "Masaje corporal",
  TRATAMIENTO_CORPORAL: "Tratamiento corporal",
  OTRO: "Otro tratamiento",
};
