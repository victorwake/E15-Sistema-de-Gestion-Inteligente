# API de Autenticación — eConsent Platform

## Base URL

```
http://localhost:8080
```

Configurable via variable de entorno `NEXT_PUBLIC_AUTH_URL` en `.env.local`.

---

## Endpoints

### POST `/auth/login`

Autentica al usuario y retorna un token JWT + datos básicos del usuario.

**Request:**

```json
{
  "email": "guadalupe.garcia@ecix.tech",
  "password": "tu_password"
}
```

**Response (200):**

```json
{
  "token": "eyJ0eXAiOiJKV1QiLCJhbGciOiJIUzI1NiJ9...",
  "user": {
    "id": 1,
    "email": "guadalupe.garcia@ecix.tech",
    "name": "Guadalupe",
    "last_name": "García-Murga Alcántara",
    "hash": "655c43164bebf6f856b8851e22f84812",
    "role_id": 6
  }
}
```

**Response (401):** Credenciales inválidas.

**Response (500):** Error del servidor.

---

### GET `/auth/me`

Obtiene los datos completos del usuario autenticado. Requiere header `Authorization`.

**Headers:**

```
Authorization: Bearer <token>
Content-Type: application/json
```

**Response (200):**

```json
{
  "user": {
    "id": 1,
    "email": "guadalupe.garcia@ecix.tech",
    "name": "Guadalupe",
    "last_name": "García-Murga Alcántara",
    "hash": "655c43164bebf6f856b8851e22f84812",
    "role_id": 6,
    "lang": "es_ES",
    "photo_path": "/files/photos/a4c4bdb0a63320adb4619c3d644335a8.PNG",
    "position": "Técnico privacy",
    "telephone": "91 001 67 67"
  }
}
```

**Response (401):** Token inválido o expirado.

---

### GET `/api/v1/session`

Obtiene los datos completos de la sesión del usuario: entidades asociadas, entidad activa, módulos, permisos y ambiente. Requiere header `Authorization`.

**Headers:**

```
Authorization: Bearer <token>
Content-Type: application/json
```

**Response (200):**

```json
{
  "status": "success",
  "data": {
    "user": {
      "id": 1,
      "email": "guadalupe.garcia@ecix.tech",
      "name": "Guadalupe",
      "last_name": "García-Murga Alcántara",
      "hash": "655c43164bebf6f856b8851e22f84812",
      "role_id": 6,
      "role_name": "unknown",
      "lang": "es_ES"
    },
    "activeEntity": {
      "id": 1,
      "name": "PRIVACY - PRE",
      "hash": "f5c12a17e290d1080944d9e092cae42b",
      "parent_id": 0,
      "uModulesData": { "1": "bbddca3fcc0d8e5220216ec369321665" }
    },
    "entities": [
      { "id": 1, "name": "PRIVACY - PRE", "hash": "f5c12a17e290d1080944d9e092cae42b", "parent_id": 0, "uModulesData": { "1": "..." } }
    ],
    "modules": [
      {
        "id": 1, "order": 1, "name": "PRIVACY", "folder": "privacy",
        "slug": "privacy", "description": "Privacy: RGPD y LOPDGDD",
        "hash": "bbddca3fcc0d8e5220216ec369321665", "active": 1
      }
    ],
    "modulesAsoc": {
      "1": { "id": 1, "name": "PRIVACY", "slug": "privacy", "hash": "bbddca3fcc0d8e5220216ec369321665" }
    },
    "moduleAct": 1,
    "subModuleAct": "no-submodule-active",
    "responsibleTypeIds": [],
    "responsibleTypeKeys": [],
    "accessibleControllerGroupsIds": [],
    "permissionsByType": [],
    "environment": "pre"
  }
}
```

**Campos de `data`:**

| Campo | Tipo | Descripción |
|---|---|---|
| `user` | User | Datos del usuario autenticado |
| `activeEntity` | SessionEntity | Entidad activa actual del usuario |
| `entities` | SessionEntity[] | Todas las entidades a las que tiene acceso |
| `modules` | SessionModule[] | Módulos disponibles en la plataforma |
| `modulesAsoc` | Record | Módulos asociados indexados por ID |
| `moduleAct` | number | ID del módulo activo actualmente |
| `subModuleAct` | string | Sub-módulo activo |
| `responsibleTypeIds` | number[] | IDs de tipos de responsable |
| `responsibleTypeKeys` | string[] | Keys de tipos de responsable |
| `accessibleControllerGroupsIds` | number[] | IDs de grupos de controladores accesibles |
| `permissionsByType` | unknown[] | Permisos del usuario por tipo |
| `environment` | string | Ambiente actual (`"pre"`, `"prod"`, etc.) |

**SessionEntity:**

| Campo | Tipo | Descripción |
|---|---|---|
| `id` | number | ID de la entidad |
| `name` | string | Nombre de la entidad |
| `hash` | string | Hash único de la entidad |
| `parent_id` | number | ID de la entidad padre (0 = raíz) |
| `uModulesData` | Record | Módulos asociados a esta entidad |

**SessionModule:**

| Campo | Tipo | Descripción |
|---|---|---|
| `id` | number | ID del módulo |
| `order` | number | Orden de visualización |
| `name` | string | Nombre del módulo |
| `folder` | string | Carpeta del módulo |
| `slug` | string | Slug para URLs |
| `description` | string | Descripción del módulo |
| `hash` | string | Hash único del módulo |
| `active` | number | 1 = activo, 0 = inactivo |

**IDs de Módulos (valores de `moduleAct`):**

| ID | Nombre | Imagen |
|---|---|---|
| 1 | Privacy | `public/img/ePrivacy/ePrivacy.svg` |
| 2 | Radar | *(sin imagen)* |
| 3 | eConsent | `public/img/consent/ConsentLogo.png` |
| 4 | Robinson | `public/img/robinson/RobinsonLogo.png` |
| 5 | eTPC | *(sin imagen)* |
| 6 | eGRC | *(sin imagen)* |
| 7 | eCookies | *(sin imagen)* |

**Response (401):** Token inválido o expirado.

**Uso en el frontend:**

Los datos de sesión se almacenan en `AuthContext` y están disponibles mediante `useAuth()`:

```typescript
const { session, activeEntity, entities, modules } = useAuth()

// Entidad activa actual
console.log(session?.activeEntity.name) // "PRIVACY - PRE"

// Todas las entidades accesibles
session?.entities.forEach(e => console.log(e.name))

// Módulo activo
console.log(session?.moduleAct) // 1

// Ambiente
console.log(session?.environment) // "pre"
```

---

## Flujo de Autenticación

```
1. Usuario ingresa email + password en LoginView
2. Frontend llama POST /auth/login
3. Recibe { token, user: { id, email, name, last_name, ... } }
4. Frontend llama GET /auth/me con el token para obtener datos completos
5. Frontend llama GET /api/v1/session con el token para obtener entidades, módulos y permisos
6. Token, datos del usuario y sesión se guardan en:
   - React state (AuthContext)
   - localStorage (para persistir entre recargas)
7. Se navega a la vista de bienvenida autenticada
8. Todas las llamadas API futuras incluyen header Authorization: Bearer <token>
```

## Protección de Vistas

| Vista | Requiere Auth | Descripción |
|---|---|---|
| `welcome` | No | Pantalla de bienvenida inicial |
| `login` | No | Formulario de login |
| `welcomeAuth` | Sí | Bienvenida post-login con nombre del usuario |
| `dashboard` | Sí | Métricas y resumen |
| `catalogs` | Sí | Catálogos de consentimiento |
| `search` | Sí | Búsqueda de consentimientos |
| `certificates` | Sí | Certificados generados |
| `config` | Sí | Configuración de plataformas |
| `commands` | Sí | Lista de comandos disponibles |

Si un usuario no autenticado intenta acceder a una vista protegida, el chatbot muestra un mensaje indicando que necesita iniciar sesión.

## Cierre de Sesión

- **Botón "Cerrar sesión"** en el header de todas las vistas protegidas
- Limpia el token del state y localStorage
- Redirige a la pantalla de bienvenida inicial

## Almacenamiento

- **Token + User + Session:** `localStorage` key `econsent_auth` → `{ token, user, session }`
- Se restaura automáticamente al recargar la página
- Se limpia al hacer logout
- `session` contiene: entidades, entidad activa, módulos, permisos, ambiente
