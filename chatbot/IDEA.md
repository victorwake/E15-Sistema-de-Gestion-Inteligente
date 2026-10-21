# ePrivacy Platform

## Concepto

Sistema de gestión de cumplimiento RGPD donde **no hay navegación tradicional**. El usuario conversa con un chatbot y la interfaz se transforma dinámicamente en el panel principal según lo que pide, todo sin recargar la página ni cambiar de URL.

## ¿Qué es ePrivacy?

ePrivacy es una plataforma **SaaS multi-tenant** de gestión de cumplimiento del **RGPD (Reglamento General de Protección de Datos)** que permite a las organizaciones gestionar de forma integral sus obligaciones de privacidad y protección de datos.

### Módulos principales

| Módulo | Descripción |
|--------|-------------|
| **ROPA (CPD)** | Registro de Actividades de Tratamiento — gestionar tratamientos, fines, sistemas, categorías, transferencias |
| **Derechos ARCO+** | Gestión de solicitudes de acceso, rectificación, supresión, limitación, portabilidad y oposición |
| **Gestión de Brechas** | Registro y notificación de incidentes de seguridad a autoridades y afectados |
| **Evaluación de Riesgos** | Matrices de probabilidad/impacto, heatmaps, evaluaciones de riesgo por entidad |
| **Gestión de Cookies** | Catálogo y gestión de consentimiento de cookies (eConsent) |
| **Lista Robinson** | Gestión de listas de exclusión de comunicaciones comerciales (eRobinson) |
| **Gestión de Terceros** | Seguimiento de encargados de tratamiento, contratos y certificaciones |
| **Diseño de Privacidad** | Evaluaciones, DPIA (EIPD/LIA) y consultas previas |
| **Auditoría e Informes** | Generación de reportes de cumplimiento, checklists, seguimiento normativo |
| **Evaluación de Impacto IA (RIA)** | Evaluación de sistemas de IA bajo la EU AI Act |

## Arquitectura General

```
┌─────────────────────────────────────────────┐
│                   Pantalla                    │
├──────────────┬──────────────────────────────┤
│              │                              │
│   Chatbot    │   Panel Principal            │
│   (fijo)     │   (dinámico)                 │
│              │                              │
│              │   ┌──────────────────────┐   │
│              │   │                      │   │
│              │   │   Contenido          │   │
│              │   │   (dashboard,        │   │
│              │   │    tratamientos,     │   │
│              │   │    derechos, etc.)   │   │
│              │   │                      │   │
│              │   └──────────────────────┘   │
│              │                              │
├──────────────┴──────────────────────────────┤
│              Barra de estado                │
└─────────────────────────────────────────────┘
```

### Flujo de datos

```
Usuario
   │
   ▼
Chatbot (interfaz de chat)
   │
   ▼
Mensaje → Ollama (IA local) / Keyword matching
   │
   ▼
Acción JSON: { "view": "processings", "data": {...} }
   │
   ▼
React interpreta la acción
   │
   ├── Cambia el estado de la vista
   ├── Renderiza el componente adecuado
   └── Transición fluida del panel principal
```

## Stack Tecnológico

| Capa | Tecnología |
|------|-----------|
| Frontend | React 19 + Next.js 16 + TypeScript |
| Estilos | Tailwind CSS 4 |
| Animaciones | Framer Motion |
| Backend | Node.js + Express (mock local) |
| API | PHP Slim 4 (ePrivacy en localhost:8080) |
| IA | Ollama (local, opcional) |
| Base de datos | MySQL (eprivacy6) |

## Experiencia de Usuario

1. El usuario entra y ve el chatbot + pantalla de bienvenida.
2. Escribe: *"Quiero ver los tratamientos"*.
3. El chatbot responde y el panel muestra la ROPA.
4. Escribe: *"Ver derechos ARCO+"*.
5. El chatbot procesa y muestra las solicitudes de derechos.
6. Escribe: *"Ver dashboard"*.
7. El panel cambia a métricas y resumen de cumplimiento.
8. Todo sin recargar ni cambiar de URL.

## API ePrivacy

El frontend consume la API real de ePrivacy cuando está disponible:

```
POST /auth/login          → Login con JWT
GET  /auth/me             → Datos del usuario
GET  /api/v1/session      → Sesión completa
GET  /api/v1/dashboard    → Dashboard de cumplimiento
GET  /api/v1/processings  → ROPA (tratamientos)
GET  /api/v1/rights       → Derechos ARCO+
GET  /api/v1/incidences   → Brechas
GET  /api/v1/entity-risks → Evaluación de riesgos
```

Si la API no está disponible, el sistema usa datos mock del backend Express.
