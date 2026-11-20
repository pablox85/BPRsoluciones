# Implementación SEO — 20/11/2026

## Aplicado

- Email público corregido a `info@bprsoluciones.uy`.
- Nueva landing indexable: `/diseno-web-uruguay`, con title, description, H1, canonical y breadcrumb únicos.
- Nueva landing incluida en sitemap y enlazada desde desarrollo web y el blog.
- Guía de precio actualizada con los precios de inicio ya publicados: USD 150, USD 450 y USD 1000, más alcance y aclaración sobre renovaciones/mantenimiento.
- Organization JSON-LD completado con el teléfono público como `ContactPoint` para Uruguay.
- Sitemap sin `lastModified` artificiales generados en cada build.
- Pruebas SEO actualizadas para validar el inventario real de URLs y el favicon actual.

## No aplicado

- No se modificó `/proyectos` ni se crearon casos de éxito, por indicación expresa.
- No se agregaron autores, fechas, testimonios, perfiles sociales, dirección, reseñas o datos legales: no había evidencia verificable.
- No se realizaron cambios de rendimiento basados solo en hipótesis; sigue pendiente medición de Core Web Vitals de campo.
- No se conectaron Search Console, GA4 ni Google Business Profile porque requieren acceso de cuenta.

## Validación

- `npm run build` pasó y generó `/diseno-web-uruguay` como ruta estática.
- `npm run test:seo` pasó: 6 de 6 tests.
- `npm run lint` pasó.
