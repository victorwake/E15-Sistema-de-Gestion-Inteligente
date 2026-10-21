"use client"

import { useCallback, useState, type ReactNode } from "react"
import type { OfficeItem } from "@/lib/api"
import dynamic from "next/dynamic"
import {
  createConsultationConfirmed,
  type ConsultationResponse,
  type LocationCandidate,
} from "@/lib/api"
import { useConsultation } from "@/contexts/ConsultationContext"

const ConsultationMap = dynamic(
  () => import("@/components/map/ConsultationMap"),
  {
    ssr: false,
    loading: () => (
      <div className="flex min-h-[220px] items-center justify-center rounded-xl border border-zinc-200 bg-zinc-50 text-sm text-zinc-500">
        Cargando mapa…
      </div>
    ),
  },
)

function StatusBadge({ status }: { status: string }) {
  const styles: Record<string, string> = {
    complete: "bg-emerald-100 text-emerald-800",
    partial: "bg-amber-100 text-amber-900",
    needs_location_confirmation: "bg-amber-100 text-amber-900",
    needs_clarification: "bg-zinc-200 text-zinc-800",
    location_not_found: "bg-red-100 text-red-800",
    activity_unknown: "bg-red-100 text-red-800",
    out_of_scope: "bg-zinc-200 text-zinc-700",
  }
  const cls = styles[status] ?? "bg-zinc-100 text-zinc-700"
  return (
    <span className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${cls}`}>
      {status.replaceAll("_", " ")}
    </span>
  )
}

function Section({
  title,
  children,
}: {
  title: string
  children: ReactNode
}) {
  if (!children) return null
  return (
    <section className="rounded-xl border border-zinc-200 bg-white p-5 shadow-sm">
      <h2 className="mb-3 text-sm font-semibold uppercase tracking-wide text-zinc-500">
        {title}
      </h2>
      {children}
    </section>
  )
}

type Props = {
  data: ConsultationResponse
}

export default function ConsultationResultView({ data }: Props) {
  const { setActiveConsultation, clearConsultation } = useConsultation()
  const [confirming, setConfirming] = useState(false)
  const [confirmError, setConfirmError] = useState<string | null>(null)

  const act = data.interpretation?.activity
  const loc = data.location
  const needsConfirm = data.status === "needs_location_confirmation"
  const candidates = loc.candidates ?? []

  const handleSelectCandidate = useCallback(
    async (candidate: LocationCandidate) => {
      const code = act?.normalized_category
      if (!code) {
        setConfirmError("No hay actividad detectada para confirmar la dirección.")
        return
      }
      setConfirming(true)
      setConfirmError(null)
      try {
        const updated = await createConsultationConfirmed(code, {
          normalized_address: candidate.normalized_address,
          latitude: candidate.latitude,
          longitude: candidate.longitude,
          commune: candidate.commune,
          neighborhood: candidate.neighborhood,
          city: candidate.city ?? "Ciudad Autonoma de Buenos Aires",
          precision: candidate.precision ?? "rooftop",
        })
        setActiveConsultation(updated)
      } catch (e) {
        setConfirmError(
          e instanceof Error ? e.message : "No se pudo confirmar la ubicación.",
        )
      } finally {
        setConfirming(false)
      }
    },
    [act?.normalized_category, setActiveConsultation],
  )

  const sortedSteps = [...(data.steps ?? [])].sort((a, b) => a.order - b.order)

  return (
    <div className="flex min-h-full flex-col bg-zinc-50">
      <header className="sticky top-0 z-30 flex shrink-0 items-center justify-between border-b border-zinc-200 bg-white py-2 pl-12 pr-6 shadow-sm">
        <div className="flex h-14 items-center overflow-hidden md:h-16">
          <img
            src="/img/logo_ba_v2.svg"
            alt="Buenos Aires Ciudad"
            className="h-[4.75rem] w-auto md:h-[5.5rem]"
          />
        </div>
        <button
          type="button"
          onClick={clearConsultation}
          className="rounded-lg border border-zinc-200 px-3 py-2 text-sm text-zinc-700 hover:bg-zinc-50"
        >
          Nueva consulta
        </button>
      </header>

      <div className="mx-auto w-full max-w-6xl flex-1 px-4 py-8 pb-28 md:px-6">
        <div className="mb-6 flex flex-col gap-3 md:flex-row md:items-start md:justify-between">
          <div>
            <p className="text-xs font-medium uppercase tracking-wide text-zinc-500">
              Orientación ciudadana
            </p>
            <h1 className="mt-1 text-2xl font-bold text-zinc-900 md:text-3xl">
              {act?.display_name ?? act?.normalized_category ?? "Tu consulta"}
            </h1>
            {loc.normalized_address && (
              <p className="mt-2 text-sm text-zinc-600">{loc.normalized_address}</p>
            )}
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <StatusBadge status={data.status} />
            {data.data_status?.overall && (
              <span className="text-xs text-zinc-500">
                Datos: {data.data_status.overall}
              </span>
            )}
          </div>
        </div>

        {data.message && (
          <div className="mb-6 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-950">
            {data.message}
          </div>
        )}

        <div className="mb-8 grid gap-6 lg:grid-cols-5">
          <div className="lg:col-span-2">
            <div className="sticky top-24 space-y-4">
              <Section title="Ubicación en el mapa">
                <div className="h-[280px] md:h-[320px]">
                  <ConsultationMap
                    location={loc}
                    showCandidates={needsConfirm && candidates.length > 0}
                    candidates={candidates}
                    offices={needsConfirm ? [] : (data.physical_offices ?? [])}
                    onSelectCandidate={
                      needsConfirm ? handleSelectCandidate : undefined
                    }
                    confirming={confirming}
                  />
                </div>
                {(loc.commune || loc.neighborhood) && (
                  <p className="mt-3 text-sm text-zinc-600">
                    {[loc.neighborhood, loc.commune].filter(Boolean).join(" · ")}
                  </p>
                )}
                {needsConfirm && (
                  <div className="mt-3 space-y-2">
                    <p className="text-sm text-zinc-700">
                      Elegí la dirección correcta en el mapa o en la lista:
                    </p>
                    <ul className="space-y-2">
                      {candidates.map((c, i) => (
                        <li key={`${c.normalized_address}-${i}`}>
                          <button
                            type="button"
                            disabled={confirming}
                            onClick={() => void handleSelectCandidate(c)}
                            className="w-full rounded-lg border border-zinc-200 px-3 py-2 text-left text-sm hover:border-[#035c80] hover:bg-sky-50 disabled:opacity-50"
                          >
                            {c.normalized_address}
                          </button>
                        </li>
                      ))}
                    </ul>
                    {confirmError && (
                      <p className="text-sm text-red-600">{confirmError}</p>
                    )}
                  </div>
                )}
              </Section>

              {(data.map_layers?.length ?? 0) > 0 && (
                <Section title="Capas de referencia">
                  <ul className="space-y-2 text-sm">
                    {data.map_layers!.map((layer) => (
                      <li key={layer.id}>
                        <p className="font-medium text-zinc-800">{layer.name}</p>
                        {layer.description && (
                          <p className="text-zinc-600">{layer.description}</p>
                        )}
                        {layer.url && (
                          <a
                            href={layer.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-[#035c80] underline"
                          >
                            Ver recurso
                          </a>
                        )}
                      </li>
                    ))}
                  </ul>
                </Section>
              )}
            </div>
          </div>

          <div className="space-y-6 lg:col-span-3">
            <Section title="Resumen">
              <p className="text-sm leading-relaxed text-zinc-800">{data.summary}</p>
            </Section>

            {data.zoning &&
              (data.zoning.parcel?.smp ||
                data.zoning.mixtura != null ||
                data.zoning.message) && (
                <Section title="Normativa del lote">
                  <ul className="space-y-1 text-sm text-zinc-800">
                    {data.zoning.parcel?.smp && (
                      <li>SMP: {data.zoning.parcel.smp}</li>
                    )}
                    {data.zoning.mixtura != null && (
                      <li>Mixtura: {data.zoning.mixtura}</li>
                    )}
                    {data.zoning.rubro_allowed === true && (
                      <li>Rubro: compatible según datos disponibles</li>
                    )}
                    {data.zoning.rubro_allowed === false && (
                      <li>Rubro: puede no estar permitido en este lote</li>
                    )}
                    {data.zoning.message && <li>{data.zoning.message}</li>}
                  </ul>
                </Section>
              )}

            {(data.requirements?.length ?? 0) > 0 && (
              <Section title="Requisitos">
                <ul className="space-y-4">
                  {data.requirements!.map((r) => (
                    <li key={r.id} className="border-b border-zinc-100 pb-4 last:border-0">
                      <p className="font-medium text-zinc-900">{r.title}</p>
                      <p className="mt-1 text-sm text-zinc-700">{r.description}</p>
                      {(r.documents?.length ?? 0) > 0 && (
                        <ul className="mt-2 list-disc pl-5 text-sm text-zinc-600">
                          {r.documents!.map((d, i) => (
                            <li key={`${d.name}-${i}`}>{d.name}</li>
                          ))}
                        </ul>
                      )}
                    </li>
                  ))}
                </ul>
              </Section>
            )}

            {sortedSteps.length > 0 && (
              <Section title="Pasos sugeridos">
                <ol className="space-y-3">
                  {sortedSteps.map((s) => (
                    <li key={`${s.order}-${s.title}`} className="flex gap-3 text-sm">
                      <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#035c80] text-xs font-semibold text-white">
                        {s.order}
                      </span>
                      <div>
                        <p className="font-medium text-zinc-900">{s.title}</p>
                        {s.description && (
                          <p className="text-zinc-600">{s.description}</p>
                        )}
                        {s.url_fuente && (
                          <a
                            href={s.url_fuente}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-[#035c80] underline"
                          >
                            Más información
                          </a>
                        )}
                      </div>
                    </li>
                  ))}
                </ol>
              </Section>
            )}

            {(data.documents?.length ?? 0) > 0 && (
              <Section title="Documentación">
                <ul className="space-y-2 text-sm">
                  {data.documents!.map((d, i) => (
                    <li key={`${d.name}-${i}`}>
                      <span className="font-medium">{d.name}</span>
                      {d.details && (
                        <span className="text-zinc-600"> — {d.details}</span>
                      )}
                    </li>
                  ))}
                </ul>
              </Section>
            )}

            {(data.territorial_information?.length ?? 0) > 0 && (
              <Section title="Información territorial">
                <ul className="space-y-3 text-sm">
                  {data.territorial_information!.map((t, i) => (
                    <li key={`${t.title}-${i}`}>
                      <p className="font-medium text-zinc-900">{t.title}</p>
                      <p className="text-zinc-700">{t.description}</p>
                    </li>
                  ))}
                </ul>
              </Section>
            )}

            {(data.online_procedures?.length ?? 0) > 0 && (
              <Section title="Trámites en línea">
                <OfficeList items={data.online_procedures!} />
              </Section>
            )}

            {(data.physical_offices?.length ?? 0) > 0 && (
              <Section title="Oficinas y puntos de atención">
                <OfficeList items={data.physical_offices!} />
              </Section>
            )}

            {(data.sources?.length ?? 0) > 0 && (
              <Section title="Fuentes oficiales">
                <ul className="space-y-2 text-sm">
                  {data.sources!.map((s) => (
                    <li key={s.id}>
                      <span className="font-medium">{s.name}</span>
                      {s.organization && (
                        <span className="text-zinc-500"> — {s.organization}</span>
                      )}
                      {s.url && (
                        <>
                          {" "}
                          <a
                            href={s.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-[#035c80] underline"
                          >
                            enlace
                          </a>
                        </>
                      )}
                    </li>
                  ))}
                </ul>
              </Section>
            )}

            {data.data_status?.warnings && data.data_status.warnings.length > 0 && (
              <Section title="Advertencias">
                <ul className="list-disc pl-5 text-sm text-zinc-700">
                  {data.data_status.warnings.map((w, i) => (
                    <li key={i}>{w}</li>
                  ))}
                </ul>
              </Section>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}

function OfficeList({ items }: { items: OfficeItem[] }) {
  if (!items?.length) return null
  return (
    <ul className="space-y-3 text-sm">
      {items.map((o) => (
        <li
          key={o.id}
          className="rounded-lg border border-zinc-100 bg-zinc-50/80 px-3 py-2"
        >
          <p className="font-medium text-zinc-900">{o.name}</p>
          <p className="text-zinc-600">{o.organization}</p>
          <p className="text-zinc-700">{o.address}</p>
          {o.opening_hours && (
            <p className="text-zinc-500">{o.opening_hours}</p>
          )}
          {o.url && (
            <a
              href={o.url}
              target="_blank"
              rel="noopener noreferrer"
              className="text-[#035c80] underline"
            >
              Sitio / trámite
            </a>
          )}
        </li>
      ))}
    </ul>
  )
}
