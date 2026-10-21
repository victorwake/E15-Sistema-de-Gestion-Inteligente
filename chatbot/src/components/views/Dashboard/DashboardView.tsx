"use client"

import { useCallback, useEffect, useMemo, useState } from "react"
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Line,
  LineChart,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts"
import { useAuth } from "@/contexts/AuthContext"
import { fetchAdminConsultations, fetchAdminStats } from "@/lib/api"
import type { AdminConsultationItem, AdminStatsSummary, CountBucket } from "@/types"

const COLORS = ["#035c80", "#0ea5e9", "#64748b", "#14b8a6", "#f59e0b", "#8b5cf6", "#ef4444"]

function toChart(rows: CountBucket[]) {
  return rows.map((r) => ({
    name: (r.label || r.key).slice(0, 28),
    key: r.key,
    count: r.count,
  }))
}

function ChartCard({
  title,
  children,
  empty,
}: {
  title: string
  children: React.ReactNode
  empty?: boolean
}) {
  return (
    <section className="rounded-2xl border border-zinc-200 bg-white p-4 shadow-sm">
      <h2 className="mb-3 text-sm font-semibold text-zinc-800">{title}</h2>
      {empty ? (
        <p className="py-10 text-center text-sm text-zinc-400">Sin datos en el período</p>
      ) : (
        <div className="h-64 w-full">{children}</div>
      )}
    </section>
  )
}

export default function DashboardView() {
  const { token } = useAuth()
  const [from, setFrom] = useState("")
  const [to, setTo] = useState("")
  const [stats, setStats] = useState<AdminStatsSummary | null>(null)
  const [rows, setRows] = useState<AdminConsultationItem[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState("")

  const load = useCallback(async () => {
    if (!token) return
    setLoading(true)
    setError("")
    const params = {
      from: from || undefined,
      to: to || undefined,
    }
    const [summary, list] = await Promise.all([
      fetchAdminStats(token, params),
      fetchAdminConsultations(token, { ...params, limit: 40 }),
    ])
    if (!summary || !list) {
      setError("No se pudieron cargar las estadísticas (revisá la API y la clave admin).")
      setStats(null)
      setRows([])
    } else {
      setStats(summary)
      setRows(list.items)
    }
    setLoading(false)
  }, [token, from, to])

  useEffect(() => {
    void load()
  }, [load])

  const activityData = useMemo(() => toChart(stats?.by_activity ?? []), [stats])
  const communeData = useMemo(() => toChart(stats?.by_commune ?? []), [stats])
  const barrioData = useMemo(() => toChart(stats?.by_neighborhood ?? []), [stats])
  const statusData = useMemo(() => toChart(stats?.by_status ?? []), [stats])
  const dayData = useMemo(() => toChart(stats?.by_day ?? []), [stats])
  const mixturaData = useMemo(() => toChart(stats?.by_zoning_mixtura ?? []), [stats])

  return (
    <div className="min-h-[calc(100vh-3.5rem)] bg-zinc-50 px-4 py-6 md:px-8">
      <div className="mx-auto max-w-7xl">
        <div className="mb-6 flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
          <div>
            <h1 className="text-2xl font-bold text-zinc-900">Dashboard de búsquedas</h1>
            <p className="mt-1 text-sm text-zinc-500">
              Registro de consultas ciudadanas (rubros, barrios, comunas y estados).
            </p>
          </div>
          <div className="flex flex-wrap items-end gap-2">
            <label className="flex flex-col gap-1 text-xs text-zinc-600">
              Desde
              <input
                type="date"
                value={from}
                onChange={(e) => setFrom(e.target.value)}
                className="rounded-lg border border-zinc-200 bg-white px-3 py-2 text-sm"
              />
            </label>
            <label className="flex flex-col gap-1 text-xs text-zinc-600">
              Hasta
              <input
                type="date"
                value={to}
                onChange={(e) => setTo(e.target.value)}
                className="rounded-lg border border-zinc-200 bg-white px-3 py-2 text-sm"
              />
            </label>
            <button
              type="button"
              onClick={() => void load()}
              className="rounded-lg bg-[#035c80] px-4 py-2 text-sm font-semibold text-white hover:bg-[#024a68]"
            >
              Actualizar
            </button>
          </div>
        </div>

        {error && (
          <div className="mb-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
            {error}
          </div>
        )}

        {loading && !stats ? (
          <p className="py-20 text-center text-sm text-zinc-500">Cargando estadísticas…</p>
        ) : (
          <>
            <div className="mb-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <div className="rounded-2xl border border-zinc-200 bg-white p-5 shadow-sm">
                <p className="text-xs uppercase tracking-wide text-zinc-400">Total consultas</p>
                <p className="mt-2 text-3xl font-bold text-[#035c80]">{stats?.total ?? 0}</p>
              </div>
              <div className="rounded-2xl border border-zinc-200 bg-white p-5 shadow-sm">
                <p className="text-xs uppercase tracking-wide text-zinc-400">Rubros distintos</p>
                <p className="mt-2 text-3xl font-bold text-zinc-800">
                  {stats?.by_activity.length ?? 0}
                </p>
              </div>
              <div className="rounded-2xl border border-zinc-200 bg-white p-5 shadow-sm">
                <p className="text-xs uppercase tracking-wide text-zinc-400">Comunas</p>
                <p className="mt-2 text-3xl font-bold text-zinc-800">
                  {stats?.by_commune.length ?? 0}
                </p>
              </div>
              <div className="rounded-2xl border border-zinc-200 bg-white p-5 shadow-sm">
                <p className="text-xs uppercase tracking-wide text-zinc-400">Barrios</p>
                <p className="mt-2 text-3xl font-bold text-zinc-800">
                  {stats?.by_neighborhood.length ?? 0}
                </p>
              </div>
            </div>

            <div className="grid gap-4 lg:grid-cols-2">
              <ChartCard title="Top rubros solicitados" empty={!activityData.length}>
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={activityData} layout="vertical" margin={{ left: 8, right: 8 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#e4e4e7" />
                    <XAxis type="number" allowDecimals={false} />
                    <YAxis type="category" dataKey="name" width={120} tick={{ fontSize: 11 }} />
                    <Tooltip />
                    <Bar dataKey="count" fill="#035c80" radius={[0, 4, 4, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </ChartCard>

              <ChartCard title="Comunas" empty={!communeData.length}>
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={communeData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#e4e4e7" />
                    <XAxis dataKey="name" tick={{ fontSize: 11 }} />
                    <YAxis allowDecimals={false} />
                    <Tooltip />
                    <Bar dataKey="count" fill="#0ea5e9" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </ChartCard>

              <ChartCard title="Barrios más solicitados" empty={!barrioData.length}>
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={barrioData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#e4e4e7" />
                    <XAxis dataKey="name" tick={{ fontSize: 11 }} />
                    <YAxis allowDecimals={false} />
                    <Tooltip />
                    <Bar dataKey="count" fill="#14b8a6" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </ChartCard>

              <ChartCard title="Estado de consultas (funnel)" empty={!statusData.length}>
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={statusData}
                      dataKey="count"
                      nameKey="name"
                      cx="50%"
                      cy="50%"
                      outerRadius={90}
                      label
                    >
                      {statusData.map((_, i) => (
                        <Cell key={i} fill={COLORS[i % COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip />
                    <Legend />
                  </PieChart>
                </ResponsiveContainer>
              </ChartCard>

              <ChartCard title="Consultas por día" empty={!dayData.length}>
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={dayData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#e4e4e7" />
                    <XAxis dataKey="name" tick={{ fontSize: 11 }} />
                    <YAxis allowDecimals={false} />
                    <Tooltip />
                    <Line
                      type="monotone"
                      dataKey="count"
                      stroke="#035c80"
                      strokeWidth={2}
                      dot={{ r: 3 }}
                    />
                  </LineChart>
                </ResponsiveContainer>
              </ChartCard>

              <ChartCard title="Mixtura urbanística (zoning)" empty={!mixturaData.length}>
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={mixturaData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#e4e4e7" />
                    <XAxis dataKey="name" tick={{ fontSize: 11 }} />
                    <YAxis allowDecimals={false} />
                    <Tooltip />
                    <Bar dataKey="count" fill="#8b5cf6" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </ChartCard>
            </div>

            <section className="mt-6 overflow-hidden rounded-2xl border border-zinc-200 bg-white shadow-sm">
              <div className="border-b border-zinc-100 px-4 py-3">
                <h2 className="text-sm font-semibold text-zinc-800">Consultas recientes</h2>
              </div>
              <div className="overflow-x-auto">
                <table className="min-w-full text-left text-sm">
                  <thead className="bg-zinc-50 text-xs uppercase text-zinc-500">
                    <tr>
                      <th className="px-3 py-2">Fecha</th>
                      <th className="px-3 py-2">Rubro</th>
                      <th className="px-3 py-2">Comuna</th>
                      <th className="px-3 py-2">Barrio</th>
                      <th className="px-3 py-2">Status</th>
                      <th className="px-3 py-2">Query</th>
                    </tr>
                  </thead>
                  <tbody>
                    {rows.length === 0 ? (
                      <tr>
                        <td colSpan={6} className="px-3 py-8 text-center text-zinc-400">
                          Todavía no hay consultas persistidas. Generá algunas con POST
                          /consultations.
                        </td>
                      </tr>
                    ) : (
                      rows.map((r) => (
                        <tr key={r.id} className="border-t border-zinc-100">
                          <td className="whitespace-nowrap px-3 py-2 text-zinc-600">
                            {new Date(r.created_at).toLocaleString("es-AR")}
                          </td>
                          <td className="px-3 py-2">
                            <span className="font-medium text-zinc-800">
                              {r.activity_code ?? "—"}
                            </span>
                            {r.activity_name ? (
                              <span className="mt-0.5 block max-w-[220px] truncate text-xs text-zinc-400">
                                {r.activity_name}
                              </span>
                            ) : null}
                          </td>
                          <td className="px-3 py-2 text-zinc-700">{r.commune ?? "—"}</td>
                          <td className="px-3 py-2 text-zinc-700">{r.neighborhood ?? "—"}</td>
                          <td className="px-3 py-2">
                            <span className="rounded-full bg-zinc-100 px-2 py-0.5 text-xs text-zinc-700">
                              {r.status}
                            </span>
                          </td>
                          <td className="max-w-[240px] truncate px-3 py-2 text-zinc-500">
                            {r.original_query ?? "—"}
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </section>
          </>
        )}
      </div>
    </div>
  )
}
