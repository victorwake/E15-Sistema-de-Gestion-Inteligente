export type Message = {
  id: string
  role: "user" | "bot"
  text: string
}

export type User = {
  id: number
  email: string
  name: string
  last_name: string
  hash: string
  role_id: number
  lang?: string
  photo_path?: string
  position?: string
  telephone?: string
}

export type AuthState = {
  user: User | null
  token: string | null
  isAuthenticated: boolean
  isAdmin: boolean
}

export type CountBucket = {
  key: string
  label?: string | null
  count: number
}

export type AdminStatsSummary = {
  total: number
  from_date?: string | null
  to_date?: string | null
  by_activity: CountBucket[]
  by_commune: CountBucket[]
  by_neighborhood: CountBucket[]
  by_status: CountBucket[]
  by_day: CountBucket[]
  by_zoning_mixtura: CountBucket[]
  by_rubro_allowed: CountBucket[]
}

export type AdminConsultationItem = {
  id: string
  created_at: string
  status: string
  data_status_overall?: string | null
  activity_code?: string | null
  activity_name?: string | null
  original_query?: string | null
  commune?: string | null
  neighborhood?: string | null
  normalized_address?: string | null
  zoning_mixtura?: string | null
  zoning_rubro_allowed?: boolean | null
  message?: string | null
}

export type AdminConsultationList = {
  total: number
  items: AdminConsultationItem[]
}
