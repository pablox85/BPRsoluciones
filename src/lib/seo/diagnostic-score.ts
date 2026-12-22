import type { SeoDiagnosis } from "./diagnostic";

const genericTitle = /^(inicio|home|portada|página de inicio|bienvenid[oa]s?|sin título|untitled)$/i;

export function scoreSeo({ title, description, noindex }: SeoDiagnosis) {
  const titleText = title?.trim() ?? "";
  const descriptionText = description?.trim() ?? "";
  const titleLead = titleText.split(/\s*(?:[|–—]| - |:)\s*/, 1)[0].trim();
  const titleWeak = Boolean(titleText) && (titleLead.length < 8 || genericTitle.test(titleLead));
  const descriptionWeak = Boolean(descriptionText) && descriptionText.length < 45;
  const titlePoints = titleText ? (titleWeak ? 1 : 3) : 0;
  const descriptionPoints = descriptionText ? (descriptionWeak ? 2 : 3) : 0;
  const measured = (noindex ? 0 : 4) + titlePoints + descriptionPoints;
  return {
    score: Math.max(1, Math.min(noindex ? 4 : 10, measured)),
    indexation: {
      score: noindex ? 1 : 10,
      status: noindex ? "Revisar" : "Sin noindex detectado",
      detail: noindex
        ? "La página tiene una señal noindex. Si querés que aparezca en Google, revisá por qué está configurada."
        : "No vimos noindex en el HTML ni en la respuesta. Esto no confirma que la página esté indexada.",
    },
    title: {
      score: !titleText ? 1 : titleWeak ? 4 : 10,
      status: !titleText ? "Falta" : titleWeak ? "Revisar" : "Encontrado",
      detail: !titleText ? "Falta el título SEO: agregá uno que explique qué ofrecés."
        : titleWeak ? "El título empieza con un texto corto o genérico. Poné primero el servicio o producto de esta página."
        : "Hay un título y no empieza con un texto genérico de los que revisamos.",
    },
    description: {
      score: !descriptionText ? 1 : descriptionWeak ? 6 : 10,
      status: !descriptionText ? "Falta" : descriptionWeak ? "Revisar" : "Encontrada",
      detail: !descriptionText ? "Falta la descripción SEO: resumí qué ofrecés y por qué le sirve al cliente."
        : descriptionWeak ? "La descripción es muy breve. Aprovechá ese espacio para explicar qué ofrecés y a quién."
        : "Hay una descripción. Revisá que deje claro qué va a encontrar quien abra la página.",
    },
    priority: noindex ? "Si querés que esta página aparezca en Google, revisá primero por qué tiene noindex."
      : !titleText || titleWeak ? "Empezá por el título: decí qué ofrecés y, si aplica, en qué zona."
      : !descriptionText || descriptionWeak ? "Mejorá la descripción: resumí el beneficio y qué puede hacer el visitante."
      : null,
  };
}


// Results arrive from the browser; validate the measured fields and recompute
// the score with the same rules rather than trusting a client-supplied score.
export function parseSeoLeadDiagnosis(value: unknown, host: string): SeoDiagnosis | null {
  if (!value || typeof value !== "object" || Array.isArray(value)) return null;
  const data = value as Record<string, unknown>;
  const validText = (text: unknown) => text === null || (typeof text === "string" && text.length <= 300);
  if (data.host !== host || typeof data.noindex !== "boolean" ||
      !validText(data.title) || !validText(data.description)) return null;
  const clean = (text: unknown) => typeof text === "string"
    ? text.replace(/[\u0000-\u001f\u007f-\u009f\u202a-\u202e\u2066-\u2069]/g, " ").trim() || null
    : null;
  return { host, noindex: data.noindex, title: clean(data.title), description: clean(data.description) };
}

export function formatSeoLeadEmail(email: string, diagnosis: SeoDiagnosis) {
  const assessment = scoreSeo(diagnosis);
  const check = (label: string, item: typeof assessment.title, value?: string | null) => [
    `${label}: ${item.score}/10 — ${item.status}`,
    item.detail,
    ...(value !== undefined ? [`Valor detectado: ${value ?? "No encontrado"}`] : []),
  ].join("\n");
  return [
    "Un visitante completó el diagnóstico SEO de BPR.",
    "",
    `Correo: ${email}`,
    `Dominio revisado: ${diagnosis.host}`,
    `Puntuación SEO inicial: ${assessment.score}/10`,
    "",
    "RESULTADO DE LOS CHEQUEOS",
    check("Señal de indexación", assessment.indexation),
    "",
    check("Título SEO", assessment.title, diagnosis.title),
    "",
    check("Descripción SEO", assessment.description, diagnosis.description),
    "",
    assessment.priority ? `Qué corregir primero: ${assessment.priority}`
      : "No detectamos problemas en estos tres chequeos. Eso no equivale a una auditoría completa.",
    "",
    "Solo se revisa el HTML inicial y la respuesta de una página. No confirma la indexación real ni posición en Google.",
    "",
    "Podés usar Responder para darle seguimiento a esta consulta.",
  ].join("\n");
}
