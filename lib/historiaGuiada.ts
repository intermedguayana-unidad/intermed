export const ANTECEDENTES = [["asma","Asma"],["hipertension","Hipertensión arterial"],["diabetes","Diabetes"]] as const;
export const HABITOS = [["tabaco","Tabaco"],["drogas","Drogas"],["alcohol","Alcohol"],["cafe","Café"]] as const;
export const OPCIONES = ["Habitual","Ocasional","Dejó de consumir","No consume"] as const;
export const TAMANO_MAX = 2 * 1024 * 1024;

export function validarHistoria(valor: unknown) {
  if (!valor || typeof valor !== "object" || Array.isArray(valor)) return null;
  const h = valor as Record<string, unknown>;
  if (Object.keys(h).some(k => k !== "antecedentes" && k !== "habitos")
      || !Array.isArray(h.antecedentes) || !h.habitos || typeof h.habitos !== "object" || Array.isArray(h.habitos)) return null;
  if (h.antecedentes.some(a => !ANTECEDENTES.some(([k]) => k === a))) return null;
  const habitos: Record<string, string> = {};
  for (const [k,v] of Object.entries(h.habitos)) {
    if (!HABITOS.some(([id]) => id === k) || (v !== "" && !OPCIONES.some(o => o === v))) return null;
    if (v !== "") habitos[k] = v as string;
  }
  return { antecedentes: [...new Set(h.antecedentes as string[])], habitos };
}

export function tipoAdjunto(b: Uint8Array) {
  const inicia = (...magic: number[]) => magic.every((x,i) => b[i] === x);
  if (inicia(37,80,68,70,45)) return "application/pdf";
  if (inicia(255,216,255)) return "image/jpeg";
  if (inicia(137,80,78,71,13,10,26,10)) return "image/png";
  return null;
}
