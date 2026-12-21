# Proyectos destacados en el diagnóstico de BPR

Para agregar un proyecto, editá [`src/config/seo-portfolio.json`](../src/config/seo-portfolio.json) **en la rama `preview`**. Agregá una entrada con el nombre del proyecto y su dominio canónico, sin `https://`, `www` ni ruta. Ejemplo:

```json
{ "name": "Nombre del proyecto", "domain": "negocio.uy" }
```

Guardá el cambio en la rama `preview`. El nuevo despliegue agrega el proyecto a los ejemplos del formulario y muestra la distinción editorial de BPR si alguien lo consulta. La distinción de portafolio no cambia la nota SEO automática ni oculta los problemas o los errores de lectura. Los sitios que no están en la lista reciben el mismo diagnóstico automático sin la distinción.
