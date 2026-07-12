# Balanceador NGINX con configuración de upstream ponderado.
FROM nginx:1.27-alpine

# Reemplaza la configuración por defecto por la nuestra (con pesos).
COPY nginx.conf /etc/nginx/nginx.conf

EXPOSE 80

# Nota: no ejecutamos `nginx -t` en build porque resuelve los nombres del
# upstream (app1/app2/app3), que sólo existen en runtime dentro de la red de
# Compose. La sintaxis se valida al arrancar el contenedor.
