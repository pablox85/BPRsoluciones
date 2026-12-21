# Lista de proyectos para probar el diagnóstico de BPR

La lista en [`src/config/seo-portfolio.json`](../src/config/seo-portfolio.json) sirve como referencia para pruebas manuales en `preview`. No se muestra en el diagnóstico ni se usa para calcular notas.

Para agregar un caso de prueba, guardá el nombre del proyecto y el dominio canónico, sin `https://`, `www` ni ruta. Ejemplo:

```json
{ "name": "Nombre del proyecto", "domain": "negocio.uy" }
```

Para probarlo, ingresá el dominio a mano en el diagnóstico. Todos los sitios pasan por los mismos chequeos y la misma puntuación automática.
