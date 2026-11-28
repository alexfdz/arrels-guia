# Guía de calle de Arrels · Hack the Map

## Para el jurado

1. [Ver la presentación final (PDF)](presentacion-final/presentacion-arrels-final.pdf).
2. [Abrir la guía de duchas de Ciutat Vella (PDF)](ENTREGA-JURADO/guia-duchas-ciutat-vella.pdf). Es el resultado imprimible de una búsqueda por necesidad y distrito.
3. [Consultar la guía completa generada (PDF)](ENTREGA-JURADO/guia-completa-arrels.pdf). Incluye 39 de las 40 referencias iniciales. El generador detectó una discrepancia entre distrito y coordenadas de la referencia 4.

## Probar la web

Desde esta carpeta, ejecuta `python3 -B server.py --port 8459` y abre http://127.0.0.1:8459/ en ese mismo equipo. Para probar el mapa, selecciona Duchas y Ciutat Vella y abre una ficha. La consulta en vivo necesita el servicio de datos del equipo. Generar un PDF nuevo requiere el servicio PDF de Guy. Los PDF anteriores se pueden abrir directamente.

### Si la fuente del evento está apagada

En un clon nuevo, el túnel del evento puede devolver HTTP 530 y dejar el catálogo en directo sin datos. Para revisar el recorrido del mapa de forma independiente, para el servidor con Ctrl+C y ejecuta desde esta carpeta:

```sh
python3 -B server.py --port 8459 --public-api-base local
```

Abre http://127.0.0.1:8459/. La muestra de ensayo contiene 11 recursos y 3 puntos de Servicios Sociales. Para verificar una publicación en vivo, arranca con `--public-api-base URL` apuntando a la API aprobada que esté activa. Para revisar el resultado impreso sin instalar el generador externo, abre los dos PDF enlazados arriba.

[Documentación técnica y configuración](DOCUMENTACION.md) · [Código de la interfaz](static/) · [Servidor e integraciones](guia_arrels/) · [Pruebas](tests/) · [Ejemplos de resultados](samples/)
