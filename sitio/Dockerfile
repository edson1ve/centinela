# Sitio CENTINELA - Ingenieria de agentes (Empresa Agentica)
# Runtime unico vigente: Docker (regla de Edson, 2026-11-28).
# Imagen minima de servidor estatico: solo entra el contenido que la
# pagina referencia (index.html, design/, src/). Nada de docs/,
# pruebas/, logs/, tools/ ni github/ dentro de la imagen.
FROM nginx:alpine

COPY index.html /usr/share/nginx/html/index.html
COPY design/ /usr/share/nginx/html/design/
COPY src/ /usr/share/nginx/html/src/

EXPOSE 80
