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
