# ePrivacy - Documentación del Módulo

## ¿Qué es ePrivacy?

**ePrivacy** es una plataforma **SaaS multi-tenant** de gestión de cumplimiento del **RGPD (Reglamento General de Protección de Datos)** desarrollada por **EcixTech**. Permite a las organizaciones gestionar de forma integral sus obligaciones de privacidad y protección de datos bajo la normativa europea y española.

**URLs de producción:**
- `eprivacy6.ecixgroup.com`
- `privacy.elixregtech.com`
- `privacy.ecix.tech`
- `eria.ecix.tech`

---

## ¿Para qué sirve?

ePrivacy resuelve el problema del **cumplimiento normativo de privacidad** en organizaciones que manejan datos personales. Ofrece herramientas para:

| Área | Funcionalidad |
|------|--------------|
| **ROPA (CPD)** | Registro de Actividades de Tratamiento - gestionar tratamientos, fines, sistemas, categorías, transferencias |
| **Derechos ARCO+** | Gestión de solicitudes de acceso, rectificación, supresión, limitación, portabilidad y oposición |
| **Gestión de Brechas** | Registro y notificación de incidentes de seguridad a autoridades y afectados |
| **Evaluación de Riesgos** | Matrices de probabilidad/impacto, heatmaps, evaluaciones de riesgo por entidad |
| **Gestión de Cookies** | Catálogo y gestión de consentimiento de cookies (eConsent) |
| **Lista Robinson** | Gestión de listas de exclusión de comunicaciones comerciales (eRobinson) |
| **Gestión de Terceros** | Seguimiento de encargados de tratamiento, contratos y certificaciones |
| **Diseño de Privacidad** | Evaluaciones, DPIA (EIPD/LIA) y consultas previas |
| **Auditoría e Informes** | Generación de reportes de cumplimiento, checklists, seguimiento normativo |
| **Evaluación de Impacto IA (RIA)** | Evaluación de sistemas de IA bajo la EU AI Act |

---

## Arquitectura del Sistema

### Módulos

ePrivacy se compone de varios módulos:

```
ePrivacy (Core)  - Gestión principal de cumplimiento RGPD
├── eConsent     - Gestión de consentimiento de cookies
├── eRobinson    - Gestión de lista de exclusión (opt-out)
└── RIA          - Evaluación de impacto de Inteligencia Artificial
```

### Stack Tecnológico (Migración en curso)

```
┌─────────────────────────┐     ┌─────────────────────────┐
│     React App (nuevo)   │     │   Laminas MVC (legacy)  │
└────────────┬────────────┘     └────────────┬────────────┘
             │                               │
    ┌────────▼────────┐             ┌────────▼────────┐
    │  Slim 4 API     │             │  Laminas MVC    │
    │  (REST + JWT)   │             │  (Sessions PHP) │
    └────────┬────────┘             └────────┬────────┘
             │                               │
             └───────────┬───────────────────┘
                         │
               ┌─────────▼─────────┐
               │   MySQL (shared)  │
               │    eprivacy6      │
               └───────────────────┘
```

| Aspecto | Legacy (eprivacy) | Nuevo (eprivacy_api) |
|---------|-------------------|----------------------|
| **Framework** | Laminas MVC 3.6.1 | Slim Framework 4 |
| **Arquitectura** | MVC monolítico con `.phtml` | REST API (JSON) |
| **Auth** | Sesiones PHP (`$_SESSION`) | JWT tokens (stateless) |
| **Frontend** | Metronic theme, server-rendered | React (en desarrollo) |
| **Controllers** | ~140 controllers / ~300+ actions | En desarrollo |

---

## Base de Datos

La base de datos MySQL se llama `eprivacy6` y sigue convenciones de nombrado:

| Prefijo | Significado | Ejemplos |
|---------|-------------|----------|
| `e_*` | Datos transaccionales por entidad | `e_users`, `e_entities`, `e_processings`, `e_rights` |
| `b_*` | Datos base/catálogo compartidos | `b_risks`, `b_impacts`, `b_probabilities` |
| `eb_*` | Datos base específicos por entidad | `eb_risks`, `eb_risks_groups` |
| `u_*` | Datos universales del sistema | `u_wizards`, `u_steps`, `u_questions` |

### Entidades Principales

| Modelo | Tabla | Propósito |
|--------|-------|-----------|
| `EentityTable` | `e_entities` | Organizaciones usando la plataforma |
| `EuserTable` | `e_users` | Usuarios del sistema |
| `EprocessingTable` | `e_processings` | Actividades de tratamiento de datos |
| `EpurposeTable` | `e_purposes` | Fines del tratamiento |
| `EsystemTable` | `e_systems` | Sistemas de información |
| `EtransferTable` | `e_transfers` | Transferencias internacionales de datos |
| `EcategoryTable` | `e_categories` | Categorías de datos personales |
| `EincidenceTable` | `e_incidences` | Incidentes/brechas de seguridad |
| `ErightTable` | `e_rights` | Solicitudes ARCO+ |
| `ErequestTable` | `e_requests` | Solicitudes generales |
| `EntityRiskTable` | `e_risks` | Evaluaciones de riesgo |
| `EanswerTable` | `e_answers` | Respuestas de formularios dinámicos |

### Características del Schema

- **Soft deletes**: Todas las tablas usan flag `active` (tinyint(1)) en lugar de borrado físico
- **Identificación hash**: Cada registro tiene un campo `hash` VARCHAR(100) (MD5) usado como identificador público en endpoints
- **Campos de auditoría**: `creation_date`, `creation_author`, `modification_date`, `modification_author`
- **Multi-tenancy**: Todos los datos transaccionales están delimitados por `e_entity_id`

---

## API Endpoints Principales

### Autenticación
- `POST /auth/login` - Login con email+password, retorna JWT
- `GET /auth/me` - Usuario autenticado actual
- `GET /api/v1/session` - Datos completos de sesión
- `GET /api/v1/session/entities` - Entidades del usuario
- `GET /api/v1/session/switch/{hash}` - Cambiar entidad activa

### Gestión de Usuarios y Entidades
- CRUD completo de usuarios y entidades
- Admin de usuarios, bloqueo, cambio de contraseña
- Asignación de usuarios a múltiples entidades

### Actividades de Tratamiento
- CRUD de categorías, autoridades, proveedores, tratamientos, fines, sistemas y transferencias

### Evaluación de Riesgos
- CRUD de grupos de riesgo base, riesgos, impactos, probabilidades
- Assessments con heatmap visual
- Historial de evaluaciones

### Incidentes, Derechos y Solicitudes
- CRUD completo con categorías
- Fases ARCO, contadores, gráficos
- Cierre masivo de derechos

### Wizards / Formularios Dinámicos
- 191 wizards configurables con 292 pasos y 2,460 preguntas
- Renderizado dinámico de formularios
- Almacenamiento de respuestas

### Dashboard
- Datos consolidados de derechos, transferencias, tratamientos, sistemas, brechas, responsables, actividades, riesgos y consultas

---

## Usuarios y Roles

### Roles del Sistema

| Rol | ID | Descripción |
|-----|----|-------------|
| `root` | 1 | Super-administrador de plataforma (personal EcixTech) |
| `admin` | 2 | Administrador de entidad |
| `user` | 3 | Miembro regular del equipo de privacidad |
| `external` | 4 | Usuario externo (acceso limitado) |

### Tipos de Responsable (RBAC)

El sistema tiene un sistema de roles granular por entidad:

- DPO (Delegado de Protección de Datos)
- Data Owner (Propietario de Datos)
- CPD (Responsable de Protección de Datos)
- IT
- Auditor
- ARCO
- Compliance
- Risk
- AI Compliance Officer
- AI Owner
- CDO (Chief Data Officer)

Los usuarios pueden pertenecer a **múltiples entidades** y cambiar entre ellas desde una sola sesión.

---

## Proyecto de Migración

El proyecto actual es una **migración** de la aplicación Laminas legacy a una arquitectura moderna:

### Estado de la Migración

**Completado (Fases 1-6):**
- Fundación: Proyecto Slim 4, autenticación JWT, health check
- Usuarios y Entidades: CRUD completo + admin
- Actividades de Tratamiento: Categorías, autoridades, proveedores, tratamientos, fines, sistemas, transferencias
- Riesgos: Grupos base, riesgos, impactos, probabilidades, riesgos de entidad, assessments, heatmaps
- Incidentes/Derechos/Solicitudes: CRUD completo con categorías, fases ARCO, contadores, gráficos
- Wizards: Renderizado dinámico de formularios, almacenamiento de respuestas

**Pendiente (Fases 7-13):**
- Informes y Auditorías
- Alertas y Tareas
- Cookies (eConsent)
- Terceros (TPC)
- eRobinson
- RIA (Evaluación de Impacto IA)
- Autocompletado
- SSO/SAML/LDAP
- Email
- Integración AWS S3
- **Frontend React**

### Estructura del Proyecto

```
eprivacy_react/
├── eprivacy_api/          # Nuevo: API REST Slim 4 (JWT)
│   ├── src/
│   │   ├── Common/Auth/   # Autenticación y sesiones
│   │   ├── ePrivacy/      # Módulo core de privacidad
│   │   └── ...
│   ├── config/
│   ├── docs/
│   └── sql/
├── eprivacy/              # Legacy: Aplicación Laminas MVC
│   ├── module/
│   │   └── Privacy/       # Módulo de privacidad
│   ├── wizards/           # Definiciones de wizards por fase
│   └── config/
└── ePrivacy API.postman_collection.json  # Colección Postman de la API
```

---

## Valor de Negocio

ePrivacy aporta valor a las organizaciones a través de:

1. **Wizard-Driven Forms** - Cuestionarios dinámicos y configurables que guían a los usuarios en procesos de cumplimiento
2. **Multi-Entity Management** - Un solo plataforma para gestionar cumplimiento de múltiples organizaciones
3. **Risk Heatmap Visualization** - Evaluación de riesgos en tiempo real con matrices de probabilidad/impacto
4. **Automated Compliance Tracking** - Dashboards con estado de derechos ARCO, timelines de notificación, vencimientos
5. **Modular Architecture** - Módulos independientes que se pueden activar según necesidades
6. **Report Generation** - Generación de PDF/Excel desde datos de cumplimiento
7. **Audit Trail** - Registro de accesos y trazabilidad completa

---

*Documento generado el 07 de julio de 2026*
