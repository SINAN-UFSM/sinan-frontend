"use client"

import * as React from "react"
import { MapPin } from "lucide-react"

import { ErrorAlert } from "@/components/feedback/error-alert"
import {
  brazilOutlinePath,
  groupMarkers,
  MARKER_LABEL_HEIGHT,
  projectCoordinates,
  statePositions,
  type MapMarker,
} from "@/components/maps/brazil-map"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { Skeleton } from "@/components/ui/skeleton"
import { cn } from "@/lib/utils"
import type { NotificationWithRelations } from "@/types/notification"
import type { Unit } from "@/types/unit"

type DiseaseMapContentProps = {
  notifications: NotificationWithRelations[]
  units: Unit[]
}

type DiseaseMapProps = Partial<DiseaseMapContentProps> & {
  error?: unknown
  onRetry?: () => void
  isRetrying?: boolean
}

type StateSummary = {
  state: string
  total: number
  diseases: Record<string, number>
}

type LocationSummary = {
  id: string
  name: string
  city: string
  state: string
  latitude?: number
  longitude?: number
  total: number
  diseases: Record<string, number>
}

const numberFormatter = new Intl.NumberFormat("pt-BR")

function formatRecordCount(total: number) {
  return `${numberFormatter.format(total)} ${total === 1 ? "registro" : "registros"}`
}

function normalizeState(state?: string) {
  const normalized = state?.trim().toUpperCase()

  if (!normalized || normalized.length !== 2) {
    return "UF não informada"
  }

  return normalized
}

function buildStateSummaries(
  notifications: NotificationWithRelations[],
  units: Unit[],
  selectedDisease: string
) {
  const unitsById = new Map(units.map((unit) => [unit.id, unit]))
  const summaries = new Map<string, StateSummary>()

  notifications.forEach((notification) => {
    const disease = notification.notification_type

    if (selectedDisease !== "all" && disease !== selectedDisease) {
      return
    }

    const unit = unitsById.get(notification.unit_id)
    const state = normalizeState(unit?.state)
    const current = summaries.get(state) ?? {
      state,
      total: 0,
      diseases: {},
    }

    current.total += 1
    current.diseases[disease] = (current.diseases[disease] ?? 0) + 1
    summaries.set(state, current)
  })

  return Array.from(summaries.values()).sort((left, right) => {
    if (right.total !== left.total) {
      return right.total - left.total
    }

    return left.state.localeCompare(right.state)
  })
}

function hasCoordinates({ latitude, longitude }: LocationSummary) {
  return Number.isFinite(latitude) && Number.isFinite(longitude)
}

function buildLocationSummaries(
  notifications: NotificationWithRelations[],
  units: Unit[],
  selectedDisease: string
) {
  const unitsById = new Map(units.map((unit) => [unit.id, unit]))
  const summaries = new Map<string, LocationSummary>()

  notifications.forEach((notification) => {
    const disease = notification.notification_type

    if (selectedDisease !== "all" && disease !== selectedDisease) {
      return
    }

    const unit = unitsById.get(notification.unit_id)
    const id = String(notification.unit_id)
    const current = summaries.get(id) ?? {
      id,
      name: unit?.name || notification.unit_name || "Unidade não identificada",
      city: unit?.city || "Cidade não informada",
      state: normalizeState(unit?.state),
      latitude: unit?.latitude,
      longitude: unit?.longitude,
      total: 0,
      diseases: {},
    }

    current.total += 1
    current.diseases[disease] = (current.diseases[disease] ?? 0) + 1
    summaries.set(id, current)
  })

  return Array.from(summaries.values()).sort((left, right) => {
    if (right.total !== left.total) {
      return right.total - left.total
    }

    return left.name.localeCompare(right.name, "pt-BR")
  })
}

function buildDiseaseOptions(notifications: NotificationWithRelations[]) {
  const diseaseTotals = new Map<string, number>()

  notifications.forEach((notification) => {
    diseaseTotals.set(
      notification.notification_type,
      (diseaseTotals.get(notification.notification_type) ?? 0) + 1
    )
  })

  return Array.from(diseaseTotals.entries())
    .map(([label, total]) => ({ label, total }))
    .sort((left, right) => {
      if (right.total !== left.total) {
        return right.total - left.total
      }

      return left.label.localeCompare(right.label, "pt-BR")
    })
}

function getDominantDisease(summary: StateSummary) {
  const [disease] = Object.entries(summary.diseases).sort(
    ([, leftTotal], [, rightTotal]) => rightTotal - leftTotal
  )[0] ?? ["Sem agravo"]

  return disease
}

function listMemberNames(members: Array<{ name: string }>) {
  const names = members.slice(0, 3).map((member) => member.name)
  const hiddenCount = members.length - names.length

  return `${names.join(", ")}${hiddenCount > 0 ? ` e mais ${hiddenCount}` : ""}`
}

/** Sem `notifications` ou `units`, mostra o erro ou, se não houver, o carregamento. */
export function DiseaseMap({
  notifications,
  units,
  error,
  onRetry,
  isRetrying,
}: DiseaseMapProps) {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <MapPin className="size-4 text-brand" />
          Mapa de doenças registradas
        </CardTitle>
        <CardDescription>
          Veja onde os agravos foram registrados e identifique áreas com maior
          concentração de notificações.
        </CardDescription>
      </CardHeader>
      <CardContent className="grid gap-4">
        {error ? (
          <ErrorAlert error={error} onRetry={onRetry} isRetrying={isRetrying} />
        ) : null}
        {notifications && units ? (
          <DiseaseMapContent notifications={notifications} units={units} />
        ) : error ? null : (
          <Skeleton className="h-96 w-full" />
        )}
      </CardContent>
    </Card>
  )
}

function DiseaseMapContent({ notifications, units }: DiseaseMapContentProps) {
  const [selectedDisease, setSelectedDisease] = React.useState("all")
  const diseaseOptions = buildDiseaseOptions(notifications)
  const stateSummaries = buildStateSummaries(
    notifications,
    units,
    selectedDisease
  )
  const unitSummaries = buildLocationSummaries(
    notifications,
    units,
    selectedDisease
  )
  const locationSummaries = unitSummaries.filter(hasCoordinates)
  const unlocatedTotal = unitSummaries
    .filter((summary) => !hasCoordinates(summary))
    .reduce((total, summary) => total + summary.total, 0)
  const mappedSummaries = stateSummaries.filter(
    (summary) => statePositions[summary.state]
  )
  const unmappedSummaries = stateSummaries.filter(
    (summary) => !statePositions[summary.state]
  )
  const maxTotal = Math.max(
    1,
    ...locationSummaries.map((summary) => summary.total),
    ...stateSummaries.map((summary) => summary.total)
  )
  const hasPreciseLocations = locationSummaries.length > 0

  return (
    <div className="grid gap-4 xl:grid-cols-[1.15fr_0.85fr]">
      <div className="grid gap-3">
        <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
          <button
            className={cn(
              "grid min-h-16 rounded-lg border px-3 py-2 text-left transition-colors",
              selectedDisease === "all"
                ? "border-brand bg-brand text-brand-foreground"
                : "border-border bg-background text-muted-foreground hover:bg-muted"
            )}
            type="button"
            onClick={() => setSelectedDisease("all")}
          >
            <span className="text-sm font-medium">Todas</span>
            <span className="text-xs opacity-80">
              {formatRecordCount(notifications.length)}
            </span>
          </button>
          {diseaseOptions.map((disease) => (
            <button
              className={cn(
                "grid min-h-16 rounded-lg border px-3 py-2 text-left transition-colors",
                selectedDisease === disease.label
                  ? "border-brand bg-brand text-brand-foreground"
                  : "border-border bg-background text-muted-foreground hover:bg-muted"
              )}
              key={disease.label}
              type="button"
              onClick={() => setSelectedDisease(disease.label)}
            >
              <span className="text-sm font-medium">{disease.label}</span>
              <span className="text-xs opacity-80">
                {formatRecordCount(disease.total)}
              </span>
            </button>
          ))}
        </div>

        <BrazilMap
          markers={
            hasPreciseLocations
              ? locationSummaries.map((summary) => ({
                  id: summary.id,
                  name: summary.name,
                  label: `${summary.city}/${summary.state}`,
                  total: summary.total,
                  ...projectCoordinates(
                    summary.latitude ?? 0,
                    summary.longitude ?? 0
                  ),
                }))
              : mappedSummaries.map((summary) => ({
                  id: summary.state,
                  name: summary.state,
                  label: summary.state,
                  total: summary.total,
                  ...statePositions[summary.state],
                }))
          }
          maxTotal={maxTotal}
          groupNoun={hasPreciseLocations ? "unidades" : "UFs"}
        />
      </div>

      <div className="grid content-start gap-3">
        <div className="rounded-xl border border-border p-4">
          <p className="text-sm text-muted-foreground">Total no filtro</p>
          <p className="mt-1 text-3xl font-semibold">
            {numberFormatter.format(
              stateSummaries.reduce(
                (total, summary) => total + summary.total,
                0
              )
            )}
          </p>
          {hasPreciseLocations && unlocatedTotal > 0 ? (
            <p className="mt-1 text-xs text-muted-foreground">
              {numberFormatter.format(unlocatedTotal)} registro(s) fora do mapa
              por falta de coordenadas da unidade.
            </p>
          ) : null}
        </div>

        <div className="grid gap-2">
          {hasPreciseLocations ? (
            unitSummaries.map((summary) => (
              <div
                className="rounded-xl border border-border px-4 py-3"
                key={summary.id}
              >
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <p className="font-medium">{summary.name}</p>
                    <p className="text-xs text-muted-foreground">
                      {summary.city}/{summary.state}
                    </p>
                    {hasCoordinates(summary) ? null : (
                      <p className="mt-1 text-xs font-medium">
                        Fora do mapa (sem coordenadas)
                      </p>
                    )}
                  </div>
                  <p className="text-sm font-semibold">
                    {numberFormatter.format(summary.total)}
                  </p>
                </div>
                <p className="mt-2 text-xs text-muted-foreground">
                  Principal: {getDominantDisease(summary)}
                </p>
              </div>
            ))
          ) : stateSummaries.length > 0 ? (
            stateSummaries.map((summary) => (
              <div
                className="rounded-xl border border-border px-4 py-3"
                key={summary.state}
              >
                <div className="flex items-center justify-between gap-3">
                  <p className="font-medium">{summary.state}</p>
                  <p className="text-sm font-semibold">
                    {numberFormatter.format(summary.total)}
                  </p>
                </div>
                <p className="mt-1 text-xs text-muted-foreground">
                  Principal: {getDominantDisease(summary)}
                </p>
              </div>
            ))
          ) : (
            <div className="rounded-xl border border-dashed border-border px-4 py-6 text-sm text-muted-foreground">
              Nenhum registro para listar.
            </div>
          )}
        </div>

        {!hasPreciseLocations && unmappedSummaries.length > 0 ? (
          <p className="text-xs text-muted-foreground">
            {unmappedSummaries.length} agrupamento(s) sem posição no mapa
            por falta de UF válida.
          </p>
        ) : null}
        {!hasPreciseLocations && stateSummaries.length > 0 ? (
          <p className="text-xs text-muted-foreground">
            Exibição por UF. Quando o backend enviar latitude/longitude das
            unidades via CNES, o mapa passa a mostrar os pontos exatos.
          </p>
        ) : null}
      </div>
    </div>
  )
}

type BrazilMapProps = {
  markers: MapMarker[]
  maxTotal: number
  groupNoun: string
}

function BrazilMap({ markers, maxTotal, groupNoun }: BrazilMapProps) {
  const mapRef = React.useRef<HTMLDivElement>(null)
  const detailsId = React.useId()
  const [mapWidth, setMapWidth] = React.useState(320)
  const [selectedMarkerId, setSelectedMarkerId] = React.useState<string>()

  React.useEffect(() => {
    const element = mapRef.current

    if (!element) {
      return
    }

    const observer = new ResizeObserver(([entry]) => {
      setMapWidth(entry.contentRect.width)
    })

    observer.observe(element)

    return () => observer.disconnect()
  }, [])

  const groups = groupMarkers(markers, {
    mapWidth,
    maxTotal,
    getGroupName: (count) => `${numberFormatter.format(count)} ${groupNoun}`,
  })
  const selectedGroup = groups.find((group) =>
    group.members.some((member) => member.id === selectedMarkerId)
  )

  return (
    <div className="grid gap-3">
      <div className="overflow-hidden rounded-xl border border-border bg-muted/30">
        <div
          className="relative mx-auto aspect-square w-full max-w-lg"
          ref={mapRef}
        >
          <svg
            className="absolute inset-0 size-full text-border"
            viewBox="0 0 100 100"
            aria-hidden="true"
          >
            <path
              d={brazilOutlinePath}
              fill="currentColor"
              fillOpacity="0.42"
              stroke="currentColor"
              strokeWidth="0.8"
              strokeLinejoin="round"
            />
          </svg>

          {groups.map((group) => {
            const isSelected = group === selectedGroup
            const isGroup = group.members.length > 1
            const place = isGroup
              ? `${group.name} (${listMemberNames(group.members)})`
              : group.name
            const description = `${place}: ${numberFormatter.format(group.total)} registro(s)`

            return (
              <div
                className="absolute -translate-x-1/2 -translate-y-1/2"
                key={group.anchor.id}
                style={{
                  left: `${group.anchor.x}%`,
                  top: `${group.anchor.y}%`,
                }}
              >
                <button
                  className={cn(
                    "grid place-items-center rounded-full border-background bg-brand text-[0.65rem] font-semibold text-brand-foreground shadow-lg outline-none hover:bg-brand-hover focus-visible:ring-2 focus-visible:ring-ring",
                    isGroup ? "border-6 border-double" : "border-2",
                    isSelected && "bg-brand-strong"
                  )}
                  type="button"
                  title={description}
                  aria-label={description}
                  aria-expanded={isSelected}
                  aria-controls={detailsId}
                  style={{ width: group.size, height: group.size }}
                  onClick={() =>
                    setSelectedMarkerId(
                      isSelected ? undefined : group.anchor.id
                    )
                  }
                >
                  {numberFormatter.format(group.total)}
                </button>
                {group.label ? (
                  <span
                    className="pointer-events-none absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 truncate rounded bg-background/90 px-1 text-center text-[0.65rem] font-medium text-foreground shadow-sm"
                    aria-hidden="true"
                    style={{
                      width: group.label.width,
                      height: MARKER_LABEL_HEIGHT,
                      lineHeight: `${MARKER_LABEL_HEIGHT}px`,
                      marginLeft: group.label.offsetX,
                      marginTop: group.label.offsetY,
                    }}
                  >
                    {isGroup ? group.name : group.anchor.label}
                  </span>
                ) : null}
              </div>
            )
          })}

          {groups.length === 0 ? (
            <div className="absolute inset-0 grid place-items-center px-6 text-center text-sm text-muted-foreground">
              Nenhum registro com UF encontrada para o filtro selecionado.
            </div>
          ) : null}
        </div>
      </div>

      {groups.some((group) => group.members.length > 1) ? (
        <p className="flex items-center gap-2 text-xs text-muted-foreground">
          <span
            className="size-5 shrink-0 rounded-full border-6 border-double border-background bg-brand"
            aria-hidden="true"
          />
          Anel duplo: soma de várias {groupNoun} próximas.
        </p>
      ) : null}

      <div id={detailsId} aria-live="polite">
        {selectedGroup ? (
          <ul
            className="grid max-h-56 gap-2 overflow-y-auto rounded-xl border border-border px-4 py-3 text-sm"
            aria-label="Registros do marcador selecionado"
            tabIndex={0}
          >
            {selectedGroup.members.map((member) => (
              <li
                className="flex items-start justify-between gap-3"
                key={member.id}
              >
                <span className="min-w-0 wrap-anywhere">
                  {member.name}
                  {member.label !== member.name ? (
                    <span className="block text-xs text-muted-foreground">
                      {member.label}
                    </span>
                  ) : null}
                </span>
                <span className="font-semibold">
                  {numberFormatter.format(member.total)}
                </span>
              </li>
            ))}
          </ul>
        ) : groups.length > 0 ? (
          <p className="text-xs text-muted-foreground">
            Selecione um marcador para ver os nomes e os totais.
          </p>
        ) : null}
      </div>
    </div>
  )
}
