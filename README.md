<div align="center">

# 🖥️ InfraMonitor
### Sistema de Monitoreo de Infraestructura TI

[![React](https://img.shields.io/badge/React-18.3-61DAFB?style=for-the-badge&logo=react&logoColor=white)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.5-3178C6?style=for-the-badge&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Vite](https://img.shields.io/badge/Vite-5.4-646CFF?style=for-the-badge&logo=vite&logoColor=white)](https://vitejs.dev/)
[![TailwindCSS](https://img.shields.io/badge/Tailwind-3.4-06B6D4?style=for-the-badge&logo=tailwindcss&logoColor=white)](https://tailwindcss.com/)
[![Supabase](https://img.shields.io/badge/Supabase-BaaS-3ECF8E?style=for-the-badge&logo=supabase&logoColor=white)](https://supabase.com/)
[![Docker](https://img.shields.io/badge/Docker-Ready-2496ED?style=for-the-badge&logo=docker&logoColor=white)](https://www.docker.com/)

*Plataforma web en tiempo real para monitorear dispositivos, ubicaciones, métricas y alertas de infraestructura TI*

---

</div>

## 📋 Tabla de Contenidos

- [Descripción](#-descripción)
- [Características](#-características)
- [Tecnologías](#-tecnologías)
- [Arquitectura](#-arquitectura)
- [Requisitos Previos](#-requisitos-previos)
- [Instalación y Ejecución](#-instalación-y-ejecución)
  - [Modo Desarrollo Local](#1-modo-desarrollo-local-sin-docker)
  - [Modo Docker Producción](#2-modo-docker-producción)
  - [Modo Docker Desarrollo](#3-modo-docker-desarrollo-con-hot-reload)
- [Variables de Entorno](#-variables-de-entorno)
- [Estructura del Proyecto](#-estructura-del-proyecto)
- [Módulos del Sistema](#-módulos-del-sistema)
- [Base de Datos](#-base-de-datos-supabase)
- [Docker — Detalles Técnicos](#-docker--detalles-técnicos)
- [Comandos Útiles](#-comandos-útiles)
- [Equipo](#-equipo)

---

## 📌 Descripción

**InfraMonitor** es una aplicación web full-stack desarrollada como **Proyecto Integrador** para la asignatura de **Desarrollo Orientado a Servicios (6A)**. Permite a los equipos de TI visualizar en tiempo real el estado de su infraestructura: servidores, switches, routers, y demás dispositivos de red.

La plataforma centraliza la gestión de:
- 🔴 **Alertas críticas** con niveles de severidad configurables
- 🟢 **Estado en tiempo real** de dispositivos (online / offline / warning / critical)
- 📍 **Ubicaciones geográficas** de los equipos
- 📊 **Métricas históricas** de rendimiento
- 👥 **Gestión de usuarios** del sistema

---

## ✨ Características

| Característica | Descripción |
|---|---|
| 🔐 **Autenticación segura** | Login con Supabase Auth, sesión persistente |
| 📊 **Dashboard en tiempo real** | KPIs, disponibilidad general, alertas recientes |
| 🖥️ **Gestión de Dispositivos** | CRUD completo con tipos, IPs y estados |
| 📍 **Gestión de Ubicaciones** | Mapeo físico de la infraestructura |
| 📈 **Métricas** | Registro histórico de CPU, RAM, red, etc. |
| 🔔 **Sistema de Alertas** | Severidades, estados y resolución de incidencias |
| 👤 **Administración de Usuarios** | Roles y permisos del sistema |
| 🎨 **UI Premium** | Dark mode, animaciones, glassmorphism con Tailwind |
| 🐳 **Docker Ready** | Multi-stage build + Nginx para producción |
| 📱 **Responsive** | Adaptado para escritorio, tablet y móvil |

---

## 🛠️ Tecnologías

### Frontend
- **[React 18](https://react.dev/)** — Librería UI con hooks modernos
- **[TypeScript 5](https://www.typescriptlang.org/)** — Tipado estático
- **[Vite 5](https://vitejs.dev/)** — Bundler ultrarrápido
- **[Tailwind CSS 3](https://tailwindcss.com/)** — Estilos utilitarios
- **[Lucide React](https://lucide.dev/)** — Iconografía SVG

### Backend & Datos
- **[Supabase](https://supabase.com/)** — BaaS: PostgreSQL, Auth, Realtime, API REST automática

### Infraestructura & DevOps
- **[Docker](https://www.docker.com/)** — Contenedorización multi-stage
- **[Nginx](https://nginx.org/)** — Servidor web de producción con SPA fallback
- **[Docker Compose](https://docs.docker.com/compose/)** — Orquestación de servicios

---

## 🏗️ Arquitectura

```
┌─────────────────────────────────────────────────────────┐
│                    BROWSER (Cliente)                     │
│                React + TypeScript + Vite                 │
└─────────────────────┬───────────────────────────────────┘
                      │ HTTPS
                      ▼
┌─────────────────────────────────────────────────────────┐
│               Docker Container (Nginx)                   │
│           Puerto 3000 → 80 (interno)                    │
│     • Sirve el bundle estático (dist/)                  │
│     • SPA fallback → index.html                         │
│     • Compresión Gzip + Cache Headers                   │
└─────────────────────┬───────────────────────────────────┘
                      │ REST API / Realtime WebSocket
                      ▼
┌─────────────────────────────────────────────────────────┐
│                  Supabase Cloud                          │
│     ┌──────────┐  ┌──────────┐  ┌──────────────────┐   │
│     │PostgreSQL│  │   Auth   │  │   Realtime API   │   │
│     └──────────┘  └──────────┘  └──────────────────┘   │
└─────────────────────────────────────────────────────────┘
```

---

## ✅ Requisitos Previos

Asegúrate de tener instalado:

| Herramienta | Versión mínima | Verificar |
|---|---|---|
| Node.js | 20.x | `node --version` |
| npm | 10.x | `npm --version` |
| Docker Desktop | 24.x | `docker --version` |
| Docker Compose | v2.x | `docker compose version` |

---

## 🚀 Instalación y Ejecución

### Paso 0 — Clonar el Repositorio

```bash
git clone <url-del-repositorio>
cd project
```

### Paso 1 — Configurar Variables de Entorno

```bash
# Copiar la plantilla
cp .env.example .env

# Editar con tus credenciales de Supabase
# VITE_SUPABASE_URL=https://tu-proyecto.supabase.co
# VITE_SUPABASE_ANON_KEY=tu_anon_key_aqui
```

---

### 1. Modo Desarrollo Local (sin Docker)

```bash
# Instalar dependencias
npm install

# Iniciar servidor de desarrollo con hot-reload
npm run dev
```

> 🌐 La aplicación estará disponible en: **http://localhost:5173**

---

### 2. Modo Docker — Producción

Construye y levanta la aplicación optimizada con Nginx:

```bash
# Construir imagen y levantar contenedor
docker compose up --build -d

# Ver logs en tiempo real
docker compose logs -f
```

> 🌐 La aplicación estará disponible en: **http://localhost:3000**

Para detener:

```bash
docker compose down
```

---

### 3. Modo Docker — Desarrollo (con Hot-Reload)

```bash
# Levantar con el archivo de desarrollo
docker compose -f docker-compose.dev.yml up --build

# La app se recarga automáticamente al editar archivos
```

> 🌐 Disponible en: **http://localhost:5173**

---

## 🔑 Variables de Entorno

| Variable | Descripción | Requerida |
|---|---|---|
| `VITE_SUPABASE_URL` | URL del proyecto Supabase | ✅ Sí |
| `VITE_SUPABASE_ANON_KEY` | Clave anónima pública de Supabase | ✅ Sí |

> ⚠️ **Importante:** El archivo `.env` está en el `.gitignore`. Nunca subas tus credenciales al repositorio. Usa `.env.example` como plantilla.

---

## 📁 Estructura del Proyecto

```
project/
├── 🐳 Dockerfile               # Multi-stage build (producción)
├── 🐳 Dockerfile.dev           # Imagen para desarrollo con hot-reload
├── 🐳 docker-compose.yml       # Orquestación producción
├── 🐳 docker-compose.dev.yml   # Orquestación desarrollo
├── 🔧 nginx.conf               # Config Nginx (SPA, gzip, cache, seguridad)
├── 📄 .dockerignore            # Exclusiones del contexto Docker
├── 📄 .env.example             # Plantilla de variables de entorno
├── 📄 .env                     # Variables locales (NO en Git)
├── 📄 index.html               # HTML de entrada (Vite)
├── 📦 package.json             # Dependencias y scripts npm
├── ⚙️  vite.config.ts           # Configuración Vite
├── ⚙️  tailwind.config.js       # Configuración Tailwind CSS
├── ⚙️  tsconfig.json            # Configuración TypeScript
├── 📁 src/
│   ├── main.tsx                # Punto de entrada React
│   ├── App.tsx                 # Componente raíz + routing
│   ├── index.css               # Estilos globales
│   ├── 📁 components/
│   │   └── Layout.tsx          # Layout principal (sidebar + header)
│   ├── 📁 pages/
│   │   ├── LoginPage.tsx       # Pantalla de inicio de sesión
│   │   ├── DashboardPage.tsx   # Panel de control con KPIs
│   │   ├── DevicesPage.tsx     # Gestión de dispositivos
│   │   ├── LocationsPage.tsx   # Gestión de ubicaciones
│   │   ├── MetricsPage.tsx     # Métricas de rendimiento
│   │   ├── AlertsPage.tsx      # Sistema de alertas
│   │   └── UsersPage.tsx       # Administración de usuarios
│   ├── 📁 context/
│   │   └── AuthContext.tsx     # Contexto de autenticación
│   └── 📁 lib/
│       └── supabase.ts         # Cliente Supabase + tipos TypeScript
└── 📁 supabase/                # Migraciones y configuración Supabase
```

---

## 📦 Módulos del Sistema

### 🏠 Dashboard
Vista general con KPIs en tiempo real: total de dispositivos, disponibilidad general, alertas activas y dispositivos críticos. Incluye barra de uptime y listas de alertas recientes.

### 🖥️ Dispositivos
CRUD completo de equipos de red: servidores, switches, routers. Cada dispositivo tiene tipo, IP, ubicación y estado (`online` / `offline` / `warning` / `critical`).

### 📍 Ubicaciones
Gestión de las sedes o salas donde se encuentran físicamente los equipos, permitiendo filtrar por zona geográfica.

### 📊 Métricas
Registro histórico de métricas de rendimiento (CPU, RAM, tráfico de red) asociadas a cada dispositivo.

### 🔔 Alertas
Sistema de alertas con severidades configurables (niveles 1–5), estados (`active` / `acknowledged` / `resolved`) y asignación a dispositivos.

### 👥 Usuarios
Administración de los usuarios que tienen acceso al sistema, con gestión de roles y permisos vía Supabase Auth.

---

## 🗄️ Base de Datos (Supabase)

El proyecto utiliza **Supabase** como Backend-as-a-Service sobre **PostgreSQL**. Las tablas principales son:

```
devices           → Dispositivos de red
device_types      → Tipos de dispositivo (servidor, switch, router...)
locations         → Ubicaciones físicas
metrics           → Métricas de rendimiento
alerts            → Alertas del sistema
alert_severities  → Niveles de severidad
users (auth)      → Usuarios gestionados por Supabase Auth
```

---

## 🐳 Docker — Detalles Técnicos

### Multi-Stage Build

El `Dockerfile` usa dos etapas para minimizar el tamaño de la imagen final:

| Etapa | Imagen base | Propósito |
|---|---|---|
| `builder` | `node:20-alpine` | Instala deps y genera el bundle con `npm run build` |
| `production` | `nginx:1.27-alpine` | Sirve solo los archivos estáticos compilados |

**Resultado:** imagen final ~25 MB (vs ~500 MB con Node completo).

### Nginx — Características

- ✅ **SPA Fallback** — Redirige todas las rutas a `index.html`
- ✅ **Gzip** — Compresión automática de JS, CSS y SVG
- ✅ **Cache inmutable** — Assets con hash cacheados 1 año
- ✅ **Cabeceras de seguridad** — X-Frame-Options, X-Content-Type-Options, etc.
- ✅ **Bloqueo de archivos ocultos** — Protección de `.env` y similares

---

## ⚡ Comandos Útiles

```bash
# ── Desarrollo local ────────────────────────────────────────
npm run dev          # Servidor de desarrollo (http://localhost:5173)
npm run build        # Build de producción (genera dist/)
npm run preview      # Previsualizar el build localmente
npm run lint         # Ejecutar ESLint
npm run typecheck    # Verificar tipos TypeScript

# ── Docker ─────────────────────────────────────────────────
docker compose up --build -d          # Producción en background
docker compose up --build             # Producción con logs
docker compose down                   # Detener y eliminar contenedores
docker compose logs -f                # Ver logs en tiempo real
docker compose ps                     # Estado de los contenedores

# Modo desarrollo con hot-reload
docker compose -f docker-compose.dev.yml up --build

# Inspeccionar la imagen generada
docker images inframonitor
docker inspect inframonitor-app

# Limpiar recursos Docker
docker compose down --rmi all --volumes  # Eliminar todo (imágenes + volúmenes)
docker system prune -f                   # Limpiar caché general
```

---

## 👥 Equipo

Desarrollado en el marco del **Proyecto Integrador — Semestre VI**

> **Asignatura:** Desarrollo Orientado a Servicios  
> **Carrera:** Ingeniería en Tecnologías de la Información  
> **Período:** 2026

---

<div align="center">

Hecho con ❤️ y mucho ☕  
**InfraMonitor** — Proyecto Integrador DOS 6A

</div>
