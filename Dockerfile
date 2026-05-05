# ============================================================
# ETAPA 1: Build — construir la app con Node.js
# ============================================================
FROM node:20-alpine AS builder

# Metadatos
LABEL maintainer="Proyecto Integrador — DOS 6A"
LABEL description="Sistema de Monitoreo de Infraestructura TI"

# Directorio de trabajo dentro del contenedor
WORKDIR /app

# Copiar archivos de dependencias primero (cache layer)
COPY package.json package-lock.json ./

# Instalar todas las dependencias (incluyendo devDependencies para el build)
RUN npm ci --frozen-lockfile

# Copiar el resto del código fuente
COPY . .

# Variables de entorno necesarias en tiempo de BUILD (Vite las incrusta en el bundle)
# Se pasan como build args para no exponer secrets en la imagen
ARG VITE_SUPABASE_URL
ARG VITE_SUPABASE_ANON_KEY

ENV VITE_SUPABASE_URL=$VITE_SUPABASE_URL
ENV VITE_SUPABASE_ANON_KEY=$VITE_SUPABASE_ANON_KEY

# Generar el bundle de producción
RUN npm run build

# ============================================================
# ETAPA 2: Producción — servir con Nginx (imagen mínima)
# ============================================================
FROM nginx:1.27-alpine AS production

# Copiar el build generado al directorio de Nginx
COPY --from=builder /app/dist /usr/share/nginx/html

# Copiar configuración personalizada de Nginx
COPY nginx.conf /etc/nginx/conf.d/default.conf

# Puerto expuesto
EXPOSE 80

# Healthcheck
HEALTHCHECK --interval=30s --timeout=3s --start-period=5s --retries=3 \
  CMD wget --quiet --tries=1 --spider http://localhost/ || exit 1

# Iniciar Nginx en primer plano
CMD ["nginx", "-g", "daemon off;"]
