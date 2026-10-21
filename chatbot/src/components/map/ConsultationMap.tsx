"use client"

import { useEffect, useMemo } from "react"
import L from "leaflet"
import {
  MapContainer,
  Marker,
  Popup,
  TileLayer,
  useMap,
} from "react-leaflet"
import type {
  ConsultationLocation,
  LocationCandidate,
  OfficeItem,
} from "@/lib/api"
import "leaflet/dist/leaflet.css"

const CABA_CENTER: [number, number] = [-34.6037, -58.3816]

const defaultIcon = L.icon({
  iconUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png",
  iconRetinaUrl:
    "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png",
  shadowUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png",
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
  shadowSize: [41, 41],
})

const candidateIcon = L.divIcon({
  className: "",
  html: `<span style="display:block;width:14px;height:14px;border-radius:50%;background:#f59e0b;border:2px solid #fff;box-shadow:0 1px 4px rgba(0,0,0,.35)"></span>`,
  iconSize: [14, 14],
  iconAnchor: [7, 7],
})

const officeIcon = L.divIcon({
  className: "",
  html: `<span style="display:block;width:12px;height:12px;border-radius:2px;background:#035c80;border:2px solid #fff;box-shadow:0 1px 3px rgba(0,0,0,.3)"></span>`,
  iconSize: [12, 12],
  iconAnchor: [6, 6],
})

function MapViewport({ points }: { points: [number, number][] }) {
  const map = useMap()

  useEffect(() => {
    if (points.length === 0) {
      map.setView(CABA_CENTER, 12)
      return
    }
    if (points.length === 1) {
      map.setView(points[0], 16)
      return
    }
    map.fitBounds(L.latLngBounds(points), { padding: [48, 48], maxZoom: 16 })
  }, [map, points])

  return null
}

export type ConsultationMapProps = {
  location: ConsultationLocation
  showCandidates?: boolean
  candidates?: LocationCandidate[]
  offices?: OfficeItem[]
  onSelectCandidate?: (candidate: LocationCandidate) => void
  confirming?: boolean
}

export default function ConsultationMap({
  location,
  showCandidates = false,
  candidates = [],
  offices = [],
  onSelectCandidate,
  confirming = false,
}: ConsultationMapProps) {
  const mainPoint = useMemo((): [number, number] | null => {
    if (location.latitude != null && location.longitude != null) {
      return [location.latitude, location.longitude]
    }
    return null
  }, [location.latitude, location.longitude])

  const candidatePoints = useMemo(() => {
    if (!showCandidates) return []
    return candidates.filter(
      (c) => c.latitude != null && c.longitude != null,
    )
  }, [showCandidates, candidates])

  const officePoints = useMemo(
    () =>
      offices.filter((o) => o.latitude != null && o.longitude != null),
    [offices],
  )

  const fitPoints = useMemo((): [number, number][] => {
    const pts: [number, number][] = []
    if (mainPoint) pts.push(mainPoint)
    if (showCandidates) {
      for (const c of candidatePoints) {
        pts.push([c.latitude, c.longitude])
      }
    } else {
      for (const o of officePoints) {
        pts.push([o.latitude, o.longitude])
      }
    }
    return pts
  }, [mainPoint, showCandidates, candidatePoints, officePoints])

  const hasAnyMarker = fitPoints.length > 0

  if (!hasAnyMarker) {
    return (
      <div className="flex h-full min-h-[220px] items-center justify-center rounded-xl border border-zinc-200 bg-zinc-50 px-4 text-center text-sm text-zinc-600">
        No hay coordenadas para mostrar en el mapa. Revisá la dirección indicada
        o elegí una coincidencia si hay varias opciones.
      </div>
    )
  }

  return (
    <div className="consultation-map relative isolate z-0 h-full min-h-[220px] overflow-hidden rounded-xl border border-zinc-200">
      <MapContainer
        center={mainPoint ?? CABA_CENTER}
        zoom={mainPoint ? 16 : 12}
        className="h-full min-h-[220px] w-full"
        scrollWheelZoom
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        <MapViewport points={fitPoints} />

        {mainPoint && !showCandidates && (
          <Marker position={mainPoint} icon={defaultIcon}>
            <Popup>
              <div className="text-sm">
                <p className="font-medium">
                  {location.normalized_address ?? "Ubicación consultada"}
                </p>
                {(location.neighborhood || location.commune) && (
                  <p className="text-zinc-600">
                    {[location.neighborhood, location.commune]
                      .filter(Boolean)
                      .join(" · ")}
                  </p>
                )}
              </div>
            </Popup>
          </Marker>
        )}

        {showCandidates &&
          candidatePoints.map((c, i) => (
            <Marker
              key={`${c.normalized_address}-${i}`}
              position={[c.latitude, c.longitude]}
              icon={candidateIcon}
            >
              <Popup>
                <div className="max-w-[200px] text-sm">
                  <p className="font-medium">{c.normalized_address}</p>
                  {(c.neighborhood || c.commune) && (
                    <p className="text-zinc-600">
                      {[c.neighborhood, c.commune].filter(Boolean).join(" · ")}
                    </p>
                  )}
                  {onSelectCandidate && (
                    <button
                      type="button"
                      disabled={confirming}
                      className="mt-2 w-full rounded-lg bg-[#035c80] px-2 py-1.5 text-xs text-white disabled:opacity-50"
                      onClick={() => onSelectCandidate(c)}
                    >
                      {confirming ? "Confirmando…" : "Usar esta dirección"}
                    </button>
                  )}
                </div>
              </Popup>
            </Marker>
          ))}

        {!showCandidates &&
          officePoints.map((o) => (
            <Marker
              key={o.id}
              position={[o.latitude, o.longitude]}
              icon={officeIcon}
            >
              <Popup>
                <div className="text-sm">
                  <p className="font-medium">{o.name}</p>
                  <p className="text-zinc-600">{o.address}</p>
                </div>
              </Popup>
            </Marker>
          ))}
      </MapContainer>

      <div className="pointer-events-none absolute bottom-2 left-2 rounded-md bg-white/90 px-2 py-1 text-[10px] text-zinc-600 shadow-sm">
        {showCandidates
          ? "Marcadores: posibles direcciones"
          : mainPoint
            ? "Azul: consulta · Cuadrados: oficinas"
            : "Oficinas en el mapa"}
      </div>
    </div>
  )
}
