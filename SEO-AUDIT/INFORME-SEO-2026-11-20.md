# Auditoría SEO — BPR Soluciones

**Fecha:** 20 de noviembre de 2026  
**Dominio auditado:** `https://bprsoluciones.uy`  
**Alcance:** SEO técnico, on-page, local, contenido, GEO/IA, conversión y competencia. No se modificó código, configuración ni producción.

## Resumen ejecutivo

**Salud SEO estimada: 68/100.** Es una evaluación heurística basada en el HTML de producción, el build local y la estructura del repositorio; no reemplaza Search Console ni datos de campo.

| Área | Puntaje | Lectura |
|---|---:|---|
| Rastreo e indexabilidad | 23/25 | Base sana: robots, sitemap, HTTPS, redirecciones y páginas públicas correctas. |
| Metadatos y canonicalización | 22/25 | 14 URLs con metadatos únicos y canonicals correctos; falta reforzar intención en páginas clave. |
| Contenido y semántica | 12/20 | Buena base comercial, pero poca profundidad demostrable, pocos casos verificables y escaso contenido por sector. |
| Datos estructurados y social | 11/15 | Organization, WebSite, Service, FAQ y BlogPosting presentes; faltan señales locales, autoría y fechas. |
| Calidad técnica | 11/15 | Build correcto y assets optimizados en parte; CWV de campo no disponibles y pruebas SEO desfasadas. |

La ventaja defendible no debe ser “más de 10 años”: BPR puede competir con una propuesta clara y verificable de **web rápida + captación de consultas + precio/alcance transparente + automatización**, pero necesita evidencias (casos, metodología, testimonios y presencia local) y landings que correspondan a cada intención comercial.

## Metodología y límites

### Evidencia verificada

- Solicitudes HTTP de producción el 20/11/2026, HTML renderizado de las 14 URLs del sitemap y el build local de Next.js.
- `robots.txt`, `sitemap.xml`, redirecciones HTTP/HTTPS y `www`, metadatos, JSON-LD, imágenes y código fuente.
- Búsquedas web para las seis consultas solicitadas y revisión de páginas públicas de competidores.
- `npm run lint` y `npm run build`: correctos. Las pruebas de SEO se ejecutaron contra build actual.

### Límites

- No hubo acceso a Google Search Console, GA4, Google Business Profile ni a una herramienta de backlinks. Por eso **no se informan rankings exactos, tráfico, impresiones, dificultad, autoridad de dominio ni enlaces**.
- Los resultados web son observaciones del índice/herramienta disponible; no equivalen a una SERP geolocalizada, personalizada y en tiempo real de Google Uruguay. Las posiciones no se inventan.
- PageSpeed Insights respondió 429. No se pudieron medir Core Web Vitals de campo ni Lighthouse remoto. El navegador local de Playwright tampoco está instalado, por lo que el script interno de laboratorio no pudo correr.
- `seo-b12` fue solicitado pero no está instalado bajo ese nombre. Se utilizó la auditoría SEO disponible y los módulos avanzados de SEO local/GEO/competencia.

## Fase 1 — Auditoría de BPR

### Cobertura indexable

El sitemap publica **14 URLs canónicas**: inicio, 6 páginas de negocio/contenedor y 7 artículos. Todas devolvieron **200**, con un solo `title`, meta description, canonical y H1; no se detectó `noindex`. Los títulos, descriptions y canonicals son únicos.

| URL | Intención actual | Estado observado |
|---|---|---|
| `/` | páginas web para empresas / oferta de entrada | Indexable; title local-comercial, H1 centrado en precio. |
| `/servicios` | páginas web económicas / planes | Indexable; precios y Service schema. |
| `/desarrollo-web-uruguay` | desarrollo web Uruguay | Indexable; landing comercial principal. |
| `/proyectos` | prueba de capacidad | Indexable; requiere casos con resultados verificables. |
| `/preguntas-frecuentes` | objeciones, precio y proceso | Indexable; FAQPage presente. |
| `/blog` | cluster editorial | Indexable; 7 posts. |
| `/contacto` | presupuesto | Indexable; formulario, email y WhatsApp. |
| 7 URLs `/blog/*` | información/preconsideración | Indexables, BlogPosting y breadcrumbs presentes. |

### Fundaciones técnicas

| Control | Evidencia | Estado |
|---|---|---|
| HTTPS | Inicio 200 con HSTS `max-age=63072000`. | Correcto |
| Variante `www` | `https://www.bprsoluciones.uy/` devuelve 308; HTTP también devuelve 308. | Correcto; confirmar destino en GSC. |
| `robots.txt` | Permite `OAI-SearchBot` y `*`; referencia el sitemap. | Correcto |
| Sitemap | 14 URLs canónicas, sin API; XML accesible. | Correcto con mejora |
| Canonicals | Autorreferentes y coherentes con `https://bprsoluciones.uy`. | Correcto |
| Renderizado | Next.js prerenderiza las páginas públicas; contenido disponible en HTML. | Correcto |
| Arquitectura URL | Cortas, minúsculas y descriptivas; blog con slugs legibles. | Correcto |
| Imágenes | HTML de producción: imágenes con `alt`; hero WebP y `next/image`. | Correcto; optimizar PNG pesados no críticos. |

### Hallazgos priorizados

| Prioridad | URL | Problema | Evidencia | Solución | Impacto | Esfuerzo |
|---|---|---|---|---|---|---|
| P0 | Todo el sitio | Email público mal escrito en configuración por defecto. | `src/config/site.ts` define `info@bprsoulciones.uy`; el dominio correcto sí posee MX. | Corregir a la casilla real, probar envío y revisar producción. | Alto en confianza y conversiones | Bajo |
| P0 | QA SEO | Pruebas SEO rotas por inventario desactualizado. | Tras build, `test:seo` falla: espera 13 archivos/URLs y encuentra 14. | Actualizar el conteo o, mejor, derivarlo del sitemap/listado de rutas. | Medio: evita regresiones SEO no detectadas | Bajo |
| P1 | `/proyectos` | Portfolio no demuestra resultado/experiencia suficiente. | La página existe, pero no hay case studies individuales, métricas, testimonio, alcance, fecha ni método visibles en la estructura. | Publicar 3–5 casos con cliente autorizado, problema, solución, stack/alcance, resultado medible y enlace vivo. | Alto | Medio/alto |
| P1 | `/`, `/servicios`, `/desarrollo-web-uruguay` | Cobertura comercial concentrada en pocas páginas; falta una landing específica para “diseño web Uruguay”. | No existe URL dedicada a esa intención; homepage combina servicios. | Crear una landing única para esa intención; evitar duplicar `/desarrollo-web-uruguay`. | Alto | Medio |
| P1 | `/blog/cuanto-cuesta-pagina-web-uruguay` | La intención de precio se responde sin rangos, matriz ni criterios comparables. | Artículo explica factores; los competidores visibles publican precios, entregables y plazos. | Añadir tabla de rangos/alcances propios, qué incluye/no incluye, costos recurrentes, cronograma y CTA de presupuesto. | Alto | Medio |
| P1 | Todo el sitio | E-E-A-T/local insuficiente para una agencia de servicios. | Organization schema sin `sameAs`, contacto estructurado, dirección/base, persona responsable ni página “Nosotros”; posts sin autor/fechas. | Añadir entidad local verificable, perfiles sociales, responsables, política de privacidad y autoría/actualización. | Alto | Medio |
| P1 | Artículos | BlogPosting incompleto para confianza y citabilidad. | Tiene headline, description, publisher y URL, pero no `author`, `datePublished`, `dateModified` ni imagen. | Añadir fechas reales, autor con bio, imagen y revisión editorial. | Medio/alto | Bajo/medio |
| P2 | `/sitemap.xml` | `lastmod` es la fecha/hora de ejecución, no el cambio real de cada página. | `sitemap.ts` usa `new Date()` para todas las rutas. | Mantener `lastmod` solo con fecha real de cambio por URL o omitirlo. | Medio | Bajo |
| P2 | `robots.txt` / GEO | Acceso general habilitado, pero no se declara por bot la política de descubrimiento/entrenamiento. | `* Allow` permite rastreo; no hay bloqueo, que es positivo para búsqueda. | Mantenerlo; definir política deliberada para GPTBot, ClaudeBot, PerplexityBot y Google-Extended si la marca la necesita. | Medio | Bajo |
| P2 | `/servicios` | La promesa “económicas” puede atraer tráfico sensible al precio y competir con una propuesta de valor más amplia. | Title/H1 se enfocan en “económicas”. | Mantener la URL para intención económica, pero distinguir calidad, proceso, alcance y soporte; no prometer resultados de ranking. | Medio | Bajo |
| P2 | Todas | Medición de CWV pendiente. | PSI remoto 429 y sin GSC. | Revisar informe CWV de Search Console y ejecutar PSI con datos de campo; medir móvil primero. | Medio | Bajo |
| P2 | Assets | Varios PNG públicos pesan entre 0,6 y 1,2 MB. | `screenpde*.png`, logo y favicons en `public/images`. | Convertir capturas no críticas a AVIF/WebP, usar tamaños responsivos; conservar calidad visual. | Medio | Bajo/medio |
| P2 | Legal/confianza | No se localizaron URLs de privacidad, términos/cookies. | Búsqueda en `src` no encontró páginas o enlaces de estos documentos. | Publicar política de privacidad, datos de responsable y tratamiento de formularios. | Medio | Bajo |

### Schema, SEO local y GEO

**Correcto:** se renderizan `Organization`, `WebSite`, `Service`, `FAQPage`, `BreadcrumbList` y `BlogPosting`; los servicios con precio llevan `Offer`. El JSON-LD se debe validar con Rich Results Test antes de cualquier despliegue.

**A mejorar:** no se observan `sameAs`, `ContactPoint`, `founder`/persona, ubicación/base operativa ni señal equivalente de negocio local. No inventar dirección: si BPR no atiende clientes en una ubicación física, usar `Organization`/`ProfessionalService` con `areaServed: Uruguay`, teléfono, email correcto y perfiles reales, sin falsear una dirección para Maps.

`/llms.txt` existe y está bien estructurado. Es opcional: no debe tratarse como factor de ranking de Google. La citabilidad para IA debe basarse en páginas indexables, información comprobable, casos, autores, tablas y respuestas concisas. Los artículos están renderizados del lado servidor y `robots.txt` no bloquea búsqueda de IA por la regla `*`, lo cual es favorable para descubrimiento; no se midió presencia/citación de marca en asistentes.

### Arquitectura y enlazado interno

La navegación global conecta las páginas de negocio y el blog. Los posts incluyen CTA hacia servicios y desarrollo web. La arquitectura debe evolucionar a un clúster comercial explícito:

`Inicio → Diseño web Uruguay / Desarrollo web Uruguay / Páginas web económicas / Precio de página web / Proyectos → Contacto`

Cada artículo debe enlazar contextualmente a una sola landing comercial relevante, un artículo hermano y un caso de éxito. Evitar crear varias páginas que apunten a la misma consulta principal: asignar una intención por URL.

## Fase 2 — Competencia observada

No se asignan posiciones numéricas. Los siguientes son **competidores reales observados** entre resultados para las consultas solicitadas o variantes directas, no una clasificación absoluta de Google Uruguay.

| Competidor / evidencia pública | Consultas donde apareció | Oferta/contenido observado | Autoridad/casos/backlinks | Oportunidad para BPR |
|---|---|---|---|---|
| [Calex](https://calex.uy/) | diseño web Uruguay | Planes desde US$290, entregables, plazos, FAQ. | Casos/backlinks no medidos. | Hacer más verificable el alcance y los resultados, no solo menor precio. |
| [Arbol.uy](https://www.arbol.uy/) | desarrollo web Uruguay | Apps y sitios a medida; precios, mensualidad y tiempo por formato. | Casos/backlinks no medidos. | Diferenciar con diagnóstico y automatización aplicada a una pyme, no genérica. |
| [Ideasweb](https://www.ideasweb.uy/web-inicial) | páginas web Uruguay | Precio en UYU, 8 diseños, 3 días y proyectos publicados. | Proyectos visibles; enlaces no medidos. | Mostrar portfolio/casos propios con más profundidad. |
| [Emprevia](https://www.empreviauy.com/) | diseño web Uruguay | Planes, dominio/hosting/SSL y precios. | Casos/backlinks no medidos. | Resolver mejor la intención “empresa que busca consultas” y explicar ROI. |
| [MBStudio](https://mbstudio.uy/) | desarrollo web Uruguay | Posicionamiento empresarial, estrategia y UX. | Casos/backlinks no medidos. | Definir verticales y pruebas de resultado para captar búsqueda B2B. |
| [Kyvro](https://kyvro.ai/) | diseño web Uruguay | Oferta llave en mano y publicaciones para negocios locales. | Casos/backlinks no medidos. | Competir con transparencia de alcance y pruebas, no claims generales. |
| [Nibiru](https://nibiru.com.uy/que-hago-para-tener-una-web) | crear página web Uruguay | Guía educativa sobre cómo crear una web; e-commerce/SEO. | Antigüedad o backlinks no verificados. | Crear guía local superior con checklist, costos y decisión por tipo de negocio. |
| [Mundo Web](https://mundoweb.com.uy/servicios/desarrollo-web/) | desarrollo web Uruguay | Muestra clientes y mantenimiento histórico desde 2015/2016. | Casos longevos declarados; enlaces no medidos. | Superar con casos actuales, métricas y especialización concreta. |
| [CreaWeb](https://creaweb.com.uy/diseno-web-en-uruguay/) | diseño páginas web para empresas | Diseño/desarrollo para empresas; declara actividad desde 2009. | Trayectoria declarada; enlaces no medidos. | Convertir la falta de antigüedad en enfoque moderno y evidencia reciente. |
| [AMarketing](https://amarketing.uy/) | diseño/páginas web Uruguay | Planes y guía de precios. | Casos/backlinks no medidos. | Capturar long-tail de precio con tabla y alcance propio más claro. |

**Patrón competitivo confirmado:** los resultados que aparecieron con mayor frecuencia hacen explícitos precio, plazo, entregables, dominio/hosting/SSL, FAQs y proyectos. **Hipótesis a validar en GSC:** BPR podría ganar antes en búsquedas long-tail transaccionales (“precio”, “landing”, “para empresas”, “desde USD…”) que en el head term amplio “diseño web Uruguay”.

## Fase 3 — Gap analysis y mapa de keywords

| URL objetivo | Keyword principal | Secundarias / long-tail | Intención | Acción |
|---|---|---|---|---|
| `/desarrollo-web-uruguay` | desarrollo web Uruguay | desarrollo web para empresas Uruguay, desarrollo web a medida Uruguay | Comercial | Profundizar proceso, entregables, casos y FAQ específica. |
| `/servicios` | páginas web económicas Uruguay | página web desde USD 150, landing page Uruguay precio | Transaccional | Mantener foco de precio, hacer alcance/comparativa transparente. |
| `/` | páginas web para empresas Uruguay | página web profesional Uruguay, web para generar consultas | Comercial | Alinear H1 y primer bloque con una propuesta específica, no solo precio. |
| **Nueva: `/diseno-web-uruguay`** | diseño web Uruguay | diseño de páginas web Uruguay, diseño web para empresas | Comercial | Landing diferenciada: estrategia, UX, responsive, portfolio y CTA. |
| `/blog/cuanto-cuesta-pagina-web-uruguay` | precio página web Uruguay | cuánto cuesta una web en Uruguay, costo landing page Uruguay | Investigación comercial | Tabla propia actualizable, inclusiones/exclusiones, CTA a presupuesto. |
| `/preguntas-frecuentes` | crear página web Uruguay | qué necesito para hacer una página web, plazo diseño web Uruguay | Precompra | Enlazar a servicios, precio y proceso; actualizar solo con preguntas reales. |
| `/proyectos` + casos individuales | empresa de diseño web Uruguay | casos de éxito diseño web, web para [rubro] Uruguay | Prueba/comercial | Crear casos autorizados, no páginas doorway por ciudad/rubro. |
| **Nueva: `/diseno-web-para-[rubro]` solo si hay caso real** | página web para [rubro] Uruguay | web para estudio/servicio/comercio | Comercial local | Empezar con dos verticales comprobables y contenido útil, no escalar plantillas. |

### Contenidos prioritarios

1. Actualizar la guía de precio con tabla, mantenimiento, dominio/hosting, entregables, tiempos y escenarios.
2. Guía “Cómo elegir una agencia de diseño web en Uruguay” con metodología objetiva y señales de alerta; enlazar a proyectos y contacto.
3. Caso de éxito verificable por sector, empezando por el proyecto con mayor evidencia disponible.
4. Checklist descargable o página HTML: “Qué preparar antes de crear una página web para tu empresa”.
5. Comparativa útil “Landing page vs. sitio web corporativo: cuál necesita una empresa uruguaya”, con criterios y CTAs contextuales.

Para cada pieza, el requisito es información nueva: proceso propio, capturas autorizadas, datos de proyecto, cifras con fuente o una herramienta/checklist práctica. No publicar artículos genéricos de relleno.

### Enlaces legítimos

- Reclamar menciones sin enlace, si existen, mediante búsqueda de marca y GSC.
- Pedir enlaces desde páginas de clientes, proveedores, alianzas y casos con consentimiento editorial.
- Construir activos citables: checklist y guía de precio actualizada; enlazarlos internamente a servicios.
- Completar perfiles consistentes donde corresponda (Google Business Profile si cumple elegibilidad, LinkedIn, Instagram y directorios locales confiables).
- No comprar enlaces que transmitan ranking, PBNs, intercambio masivo ni anchors exactos planificados. No se auditó el perfil de backlinks por falta de índice.

## Fase 4 — Plan 30/60/90 días

| Plazo | Entregables | Resultado esperado | KPI |
|---|---|---|---|
| Días 1–30 | Corregir email y test; validar GSC/sitemap; completar datos de entidad; actualizar precio; medir baseline CWV y conversiones. | Base técnica y medición confiables. | Páginas indexadas, errores de indexación, CWV, eventos de WhatsApp/formulario. |
| Días 31–60 | Crear landing de diseño web, 2 casos verificables y una guía comparativa; interlinking desde blog. | Mejor correspondencia intención–URL y evidencia de experiencia. | Impresiones/clics por página y query, CTR, consultas orgánicas. |
| Días 61–90 | Dos activos de demanda/citación, perfil local coherente, reclamación de menciones/partners y actualización editorial. | Primeras señales de autoridad y cobertura long-tail. | Dominios referentes (GSC), consultas no de marca, leads cualificados, engagement. |

### KPIs de Search Console y GA4

| Fuente | KPI | Segmentación / decisión |
|---|---|---|
| Search Console | Clics, impresiones, CTR y posición media | País Uruguay, web, query y página; comparar cada 28 días. |
| Search Console | Indexación y páginas excluidas | Sitemap, canonical de Google, rastreada/no indexada, 404 y redirecciones. |
| Search Console | Core Web Vitals | Móvil primero; URLs afectadas y tendencia de 28 días. |
| Search Console | Enlaces | Dominios referentes y páginas destino, no conteo bruto. |
| GA4 | Sesiones orgánicas y usuarios engaged | Canal Organic Search; landing page y dispositivo. |
| GA4/PostHog | `whatsapp_contact_started`, envíos de formulario, agenda | Evento, landing page, query/campaña cuando esté disponible. |
| GA4 | Tasa de lead cualificado | Leads con origen orgánico / sesiones orgánicas; acordar definición de cualificado. |

## Las 10 acciones de mayor impacto

1. Corregir y probar la dirección de email pública (`info@bprsoulciones.uy` es un typo en el valor por defecto).
2. Reparar las pruebas SEO que aún esperan 13 URLs; el sitemap actual publica 14.
3. Conectar y revisar Google Search Console y GA4 antes de decidir por posiciones/keywords.
4. Transformar `/proyectos` en 3–5 casos verificables con resultado, testimonio autorizado y enlace al sitio.
5. Crear la landing comercial única `/diseno-web-uruguay` sin canibalizar `/desarrollo-web-uruguay`.
6. Rehacer el artículo de precio con tabla propia, alcance, costos recurrentes, plazos y CTA.
7. Añadir entidad y confianza: autoría/fechas, contacto correcto, perfiles reales, privacidad y datos de negocio comprobables.
8. Completar BlogPosting con autor, `datePublished`, `dateModified` e imagen; validar schema en Rich Results Test.
9. Definir enlaces internos desde cada artículo a una landing y a un caso de éxito relacionado.
10. Medir CWV móvil de campo y optimizar los PNG pesados solo si los datos confirman impacto.

## Próximo paso propuesto

Queda pendiente aprobación para implementar. La secuencia recomendada es **1–3 y 7 primero**, luego **4–6 y 8–9**, y por último el trabajo de rendimiento y enlaces basado en datos.
