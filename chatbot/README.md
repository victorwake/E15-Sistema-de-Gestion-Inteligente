# TECBA · Orientación ciudadana (CABA)

Frontend Next.js para el asistente de orientación sobre habilitación de actividades y trámites en la Ciudad Autónoma de Buenos Aires. El chat envía consultas en lenguaje natural a la **API TECBA** (FastAPI en el repo [`../api`](../api)); la respuesta detallada se muestra en la pantalla principal con mapa de ubicación.

## Requisitos

- Node.js 20+
- API TECBA en ejecución (por defecto `http://127.0.0.1:8000`)

## Instalación

```powershell
npm install
```

## Configuración

Creá `.env.local` en la raíz del chatbot:

```env
TECBA_API_URL=http://127.0.0.1:8000
```

Next.js reescribe las peticiones del navegador `/api/v1/*` hacia esa URL (ver [`next.config.ts`](next.config.ts)). No hace falta CORS en el frontend para esas rutas.

## Uso en desarrollo

| Terminal | Comando | Puerto |
|----------|---------|--------|
| API (repo `api`) | Ver README del backend (p. ej. `uvicorn`) | 8000 |
| Chatbot | `npm run dev` | 3000 |

Abrí `http://localhost:3000`.

- **`/`** — Ciudadano: bienvenida, chat flotante (FAB) y vista de orientación con mapa tras cada consulta.
- **`/admin`** — Panel de estadísticas y listado de consultas (login contra `POST /api/v1/admin/login`; credenciales definidas en el `.env` de la API).

## Flujo ciudadano

1. El usuario escribe en el chat (ej.: *Quiero abrir una cafetería en Av. Corrientes 2500*).
2. El frontend llama `POST /api/v1/consultations` con `{ "query": "..." }`.
3. En el chat aparece un **resumen breve**; el **detalle** (requisitos, pasos, fuentes, zoning, oficinas) se muestra en la vista principal.
4. Un mapa (Leaflet + OpenStreetMap) centra la **ubicación geocodificada** para que la persona valide la dirección.
5. Si la API responde `needs_location_confirmation`, la vista permite elegir un candidato y reenviar con `activity_code` + `confirmed_location`.

## Endpoints usados por el frontend

| Ruta (vía rewrite) | Uso |
|--------------------|-----|
| `POST /api/v1/consultations` | Consulta NL y confirmación de ubicación |
| `POST /api/v1/admin/login` | Login admin |
| `GET /api/v1/admin/stats/summary` | Dashboard |
| `GET /api/v1/admin/consultations` | Tabla de consultas |

Contrato completo y colección Postman: repo `api` (`postman/`, `documents/`).

## Scripts

| Comando | Descripción |
|---------|-------------|
| `npm run dev` | Servidor de desarrollo |
| `npm run build` | Build de producción |
| `npm run start` | Servir build |
| `npm run lint` | ESLint |

## Stack

| Capa | Tecnología |
|------|------------|
| Framework | Next.js 16 + React 19 + TypeScript |
| Estilos | Tailwind CSS 4 |
| Animaciones | Framer Motion |
| Gráficos (admin) | Recharts |
| Mapa | Leaflet + react-leaflet |
| Backend | API TECBA (FastAPI), no incluida en este repo |

## Estructura

```
chatbot/
├── src/
│   ├── app/                 # Rutas `/` y `/admin`
│   ├── components/
│   │   ├── chatbot/         # Chat FAB
│   │   ├── layout/          # AppShell, header
│   │   ├── map/             # Mapa de consulta
│   │   └── views/           # Welcome, resultado, dashboard, login admin
│   ├── contexts/            # AuthContext, ConsultationContext
│   ├── lib/api.ts           # Cliente HTTP y tipos de consulta
│   └── types/
├── public/                  # Logo, video, assets
└── next.config.ts           # Rewrite a TECBA_API_URL
```

## Notas

- **No** se usa Ollama ni un backend Express local: toda la lógica de orientación vive en la API TECBA.
- Para pruebas sin geocoder externo, la API puede configurarse con `GEOCODER_PROVIDER=mock` (ver documentación del repo `api`).
