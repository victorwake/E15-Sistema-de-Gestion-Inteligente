import type {
  AdminConsultationList,
  AdminStatsSummary,
  User,
} from "@/types"

type LoginPayload = { email: string; password: string }
type LoginResponse = { token: string; user: User }

export type LocationCandidate = {
  normalized_address: string
  city?: string
  commune?: string | null
  neighborhood?: string | null
  latitude: number
  longitude: number
  precision?: string
}

export type ConsultationLocation = {
  normalized_address?: string | null
  commune?: string | null
  neighborhood?: string | null
  city?: string | null
  latitude?: number | null
  longitude?: number | null
  precision?: string | null
  status?: string
  message?: string | null
  candidates?: LocationCandidate[]
}

export type DocumentItem = {
  name: string
  details?: string | null
  url_fuente?: string | null
  source_ids?: string[]
}

export type StepItem = {
  order: number
  title: string
  description?: string | null
  url_fuente?: string | null
  source_ids?: string[]
}

export type RequirementItem = {
  id: string
  title: string
  description: string
  status?: string
  documents?: DocumentItem[]
  steps?: StepItem[]
  source_ids?: string[]
}

export type OfficeItem = {
  id: string
  name: string
  organization: string
  type: string
  address: string
  opening_hours?: string | null
  url?: string | null
  latitude: number
  longitude: number
  commune?: string | null
  neighborhood?: string | null
  distance_meters?: number | null
  status?: string
  source_ids?: string[]
}

export type SourceItem = {
  id: string
  name: string
  organization?: string
  url?: string | null
  source_type?: string
  validity_status?: string
  ingested_at?: string | null
}

export type MapLayerItem = {
  id: string
  name: string
  description?: string | null
  layer_type: string
  url?: string | null
  status: string
  source_ids?: string[]
}

export type TerritorialItem = {
  title: string
  description: string
  source_ids?: string[]
}

export type ConfirmedLocation = {
  normalized_address: string
  latitude: number
  longitude: number
  commune?: string | null
  neighborhood?: string | null
  city?: string
  precision?: string
}

export type ConsultationResponse = {
  consultation_id: string
  status: string
  summary: string
  message?: string | null
  interpretation?: {
    intent?: string
    activity?: {
      normalized_category?: string
      display_name?: string
      confidence?: number
    }
    original_query?: string
  } | null
  location: ConsultationLocation
  requirements?: RequirementItem[]
  documents?: DocumentItem[]
  steps?: StepItem[]
  territorial_information?: TerritorialItem[]
  online_procedures?: OfficeItem[]
  physical_offices?: OfficeItem[]
  map_layers?: MapLayerItem[]
  sources?: SourceItem[]
  data_status?: {
    overall?: string
    missing?: string[]
    warnings?: string[]
  }
  zoning?: {
    mixtura?: number | null
    rubro_allowed?: boolean | null
    message?: string | null
    parcel?: { smp?: string } | null
  } | null
}

/** Admin login against TECBA API (hidden /admin). */
export async function adminLogin(payload: LoginPayload): Promise<LoginResponse | null> {
  const email = payload.email.trim()
  const password = payload.password.trim()
  if (!email || !password) return null

  const res = await fetch("/api/v1/admin/login", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email, password }),
  })
  if (!res.ok) return null
  const data = (await res.json()) as LoginResponse
  if (!data.token || !data.user) return null
  return {
    token: data.token,
    user: {
      id: data.user.id ?? 1,
      email: data.user.email,
      name: data.user.name ?? "Admin",
      last_name: data.user.last_name ?? "TECBA",
      hash: "admin",
      role_id: data.user.role_id ?? 99,
      lang: "es",
      position: data.user.position ?? "Administrador",
    },
  }
}

async function postConsultation(body: Record<string, unknown>): Promise<ConsultationResponse> {
  const res = await fetch("/api/v1/consultations", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  })
  if (!res.ok) {
    const text = await res.text()
    throw new Error(text || `Error ${res.status} al consultar la API`)
  }
  return (await res.json()) as ConsultationResponse
}

export async function createConsultation(query: string): Promise<ConsultationResponse> {
  return postConsultation({ query: query.trim() })
}

export async function createConsultationConfirmed(
  activityCode: string,
  confirmed: ConfirmedLocation,
): Promise<ConsultationResponse> {
  return postConsultation({
    activity_code: activityCode,
    confirmed_location: confirmed,
  })
}

function firstSentence(text: string, maxLen = 160): string {
  const trimmed = text.trim()
  if (!trimmed) return ""
  const match = trimmed.match(/^[^.!?]+[.!?]?/)
  const sentence = (match?.[0] ?? trimmed).trim()
  if (sentence.length <= maxLen) return sentence
  return `${sentence.slice(0, maxLen - 1).trim()}…`
}

function statusHeadline(status: string): string {
  switch (status) {
    case "complete":
    case "partial":
      return "**Encontré una orientación** para tu consulta."
    case "needs_location_confirmation":
      return "**Hay varias direcciones posibles.** Elegí la correcta en la pantalla principal."
    case "needs_clarification":
      return "**Necesito un poco más de detalle** para orientarte."
    case "location_not_found":
      return "**No pude ubicar la dirección.** Revisá calle y altura en CABA."
    case "activity_unknown":
      return "**No reconocí la actividad.** Probá describirla de otra forma."
    case "out_of_scope":
      return "**Esta consulta está fuera del alcance** del asistente por ahora."
    default:
      return "**Recibí una respuesta** de la orientación ciudadana."
  }
}

/** Mensaje breve para el chat FAB (detalle en la vista principal). */
export function formatConsultationChatTeaser(res: ConsultationResponse): string {
  const lines: string[] = [statusHeadline(res.status)]

  const act = res.interpretation?.activity
  const actLabel = act?.display_name ?? act?.normalized_category
  const loc = res.location
  const locLine = [
    actLabel ? `Actividad: ${actLabel}` : null,
    loc?.normalized_address ? `Ubicación: ${loc.normalized_address}` : null,
  ]
    .filter(Boolean)
    .join(" · ")
  if (locLine) lines.push(locLine)

  const snippet = res.summary
    ? firstSentence(res.summary)
    : res.message
      ? firstSentence(res.message)
      : ""
  if (snippet) lines.push(snippet)

  lines.push(
    "\nLos detalles, requisitos y el mapa están en la **pantalla principal**.",
  )

  return lines.join("\n").trim()
}

export async function fetchAdminStats(
  token: string,
  params?: { from?: string; to?: string },
): Promise<AdminStatsSummary | null> {
  const qs = new URLSearchParams()
  if (params?.from) qs.set("from", params.from)
  if (params?.to) qs.set("to", params.to)
  const q = qs.toString()
  const res = await fetch(`/api/v1/admin/stats/summary${q ? `?${q}` : ""}`, {
    headers: { "X-Admin-Key": token },
  })
  if (!res.ok) return null
  return (await res.json()) as AdminStatsSummary
}

export async function fetchAdminConsultations(
  token: string,
  params?: { from?: string; to?: string; limit?: number; offset?: number },
): Promise<AdminConsultationList | null> {
  const qs = new URLSearchParams()
  if (params?.from) qs.set("from", params.from)
  if (params?.to) qs.set("to", params.to)
  qs.set("limit", String(params?.limit ?? 50))
  qs.set("offset", String(params?.offset ?? 0))
  const res = await fetch(`/api/v1/admin/consultations?${qs.toString()}`, {
    headers: { "X-Admin-Key": token },
  })
  if (!res.ok) return null
  return (await res.json()) as AdminConsultationList
}
