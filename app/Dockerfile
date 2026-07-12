# ============================================================================
#  Imagen del NODO app (backend + frontend en una sola imagen).
#  Multi-stage:
#    1) build del frontend (React/Vite) -> dist/
#    2) runtime del backend (Express) que sirve ese dist/ como estático.
#  Esta misma imagen se instancia 3 veces (app1/app2/app3) en docker-compose.
# ============================================================================

# ---------- Etapa 1: compilar el frontend ----------
FROM node:20-alpine AS frontend-build
WORKDIR /frontend

# Instalar dependencias (capa cacheable).
COPY frontend/package*.json ./
RUN npm install

# Copiar el código y generar el build de producción.
COPY frontend/ ./
RUN npm run build      # genera /frontend/dist

# ---------- Etapa 2: runtime del backend ----------
FROM node:20-alpine AS runtime
WORKDIR /app
ENV NODE_ENV=production

# Sólo dependencias de producción del backend.
COPY backend/package*.json ./
RUN npm install --omit=dev && npm cache clean --force

# Código del backend.
COPY backend/src ./src

# Copiar el frontend ya compilado a la carpeta que Express sirve como estática.
COPY --from=frontend-build /frontend/dist ./public

# Ejecutar como usuario no-root (buena práctica de seguridad).
RUN addgroup -S nodejs && adduser -S nodejs -G nodejs && chown -R nodejs:nodejs /app
USER nodejs

EXPOSE 3000
CMD ["node", "src/server.js"]
