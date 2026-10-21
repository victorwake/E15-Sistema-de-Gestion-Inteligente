# Plan de Desarrollo por Fases

## Estado actual

| Fase | Descripción | Estado |
|------|-------------|--------|
| Fase 0 | Setup del proyecto (Next.js, Tailwind, estructura) | Completada |
| Fase 1 | Chatbot + vistas estáticas | Completada |
| Fase 2 | Transiciones y animaciones (Framer Motion) | Completada |
| **Fase 3** | **Migración a ePrivacy** | **Completada** |
| Fase 4 | Integración con API login (PHP Slim) | En progreso |
| Fase 5 | Integración con API de ePrivacy | Pendiente |
| Fase 6 | Ollama (IA local) con dominio ePrivacy | Pendiente |
| Fase 7 | Mejoras UX (responsive, testing) | Pendiente |
| Fase 8 | Producción (deploy) | Pendiente |

---

## Fase 3 — Migración a ePrivacy (Completada)

**Objetivo**: Transformar el dominio de eConsent a ePrivacy (cumplimiento RGPD).

### Tareas completadas

- [x] Reescribir tipos (`types/index.ts`) — Tipos ePrivacy (Processing, RightRequest, Incident, EntityRisk, DashboardData)
- [x] Reemplazar mock data médica/consent por datos ePrivacy (tratamientos, derechos, incidentes, riesgos)
- [x] Eliminar vistas de eConsent (Catalogs, Certificates, Search, Config)
- [x] Crear vistas ePrivacy (Dashboard, Processings, Rights, Incidents, Risks, RiskMatrix)
- [x] Actualizar ViewRenderer con nuevas vistas
- [x] Reescribir actionRegistry con comandos ePrivacy (tratamientos, derechos, incidentes, riesgos, heatmap)
- [x] Actualizar API client con endpoints reales de la API ePrivacy + fallback mock
- [x] Simplificar Chatbot (saludo ePrivacy, nuevos comandos)
- [x] Actualizar Backend Express (rutas mock para processings, rights, incidents, risks, dashboard)
- [x] Renombrar proyecto (package.json, WelcomeView, AuthContext, AppHeader)
- [x] Verificar build exitoso

---

## Fase 4 — Integración con API Login (PHP Slim)

**Objetivo**: Conectar el login con la API existente en `http://localhost:8080`.

### Endpoints disponibles

- `POST /auth/login` → devuelve token
- `GET /auth/me` → datos del usuario autenticado
- `GET /api/v1/session` → sesión completa

### Tareas

- [ ] Configurar proxy o CORS para llamadas a localhost:8080
- [ ] Modificar LoginView para llamar a la API real
- [ ] Guardar token en localStorage/session
- [ ] Agregar interceptor de autenticación en API calls

---

## Fase 5 — Integración con API de ePrivacy

**Objetivo**: Conectar las vistas con endpoints reales de la API PHP.

### Endpoints disponibles

| Endpoint | Descripción |
|----------|-------------|
| `GET /api/v1/dashboard` | Dashboard completo |
| `GET /api/v1/processings` | Listado tratamientos (ROPA) |
| `GET /api/v1/processings/{hash}` | Detalle tratamiento |
| `GET /api/v1/rights` | Listado derechos ARCO+ |
| `GET /api/v1/rights/{hash}` | Detalle derecho |
| `GET /api/v1/rights/counters` | Contadores de derechos |
| `GET /api/v1/incidences` | Listado brechas |
| `GET /api/v1/incidences/{hash}` | Detalle brecha |
| `GET /api/v1/entity-risks` | Listado riesgos |
| `GET /api/v1/risk-assessments/heatmap` | Heatmap global |

### Tareas

- [ ] Verificar conexión con API real
- [ ] Conectar Dashboard con datos reales
- [ ] Conectar Processings con datos reales
- [ ] Conectar Rights con datos reales
- [ ] Conectar Incidents con datos reales
- [ ] Conectar Risks con datos reales
- [ ] Manejo de errores y loading states

---

## Fase 6 — Ollama con dominio ePrivacy

**Objetivo**: Que el chatbot entienda comandos de cumplimiento RGPD.

### Tareas

- [ ] System prompt con contexto ePrivacy (ROPA, ARCO+, brechas, riesgos)
- [ ] Definir tools disponibles (show_view, respond)
- [ ] Testing con frases naturales ePrivacy

---

## Fase 7 — Mejoras UX

### Tareas

- [ ] Responsive (mobile: chatbot como overlay)
- [ ] Modo oscuro
- [ ] Testing con Vitest
- [ ] E2E con Playwright

---

## Fase 8 — Producción

### Tareas

- [ ] Variables de entorno para API keys
- [ ] Dockerizar frontend + backend
- [ ] Deploy

---

## Resumen visual del plan

```
Fase 0  ████████████████████████████  Setup
Fase 1  ████████████████████████████  Chatbot + vistas
Fase 2  ████████████████████████████  Transiciones
Fase 3  ████████████████████████████  Migración ePrivacy ✓
Fase 4  ████████░░░░░░░░░░░░░░░░░░░░  API Login
Fase 5  ░░░░░░░░░░░░░░░░░░░░░░░░░░░░  API ePrivacy
Fase 6  ░░░░░░░░░░░░░░░░░░░░░░░░░░░░  Ollama ePrivacy
Fase 7  ░░░░░░░░░░░░░░░░░░░░░░░░░░░░  UX
Fase 8  ░░░░░░░░░░░░░░░░░░░░░░░░░░░░  Producción
```

> **Leyenda**: █ = completado, ░ = pendiente
