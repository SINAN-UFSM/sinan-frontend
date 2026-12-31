/** Posição em porcentagem do lado do mapa, que é quadrado. */
type MapPosition = { x: number; y: number }

export type MapMarker = MapPosition & {
  id: string
  name: string
  label: string
  total: number
}

type MarkerLabel = {
  /** Distância, em px, entre o centro da etiqueta e o do marcador. */
  offsetX: number
  offsetY: number
  width: number
}

export type MarkerGroup = {
  anchor: MapMarker
  members: MapMarker[]
  total: number
  name: string
  size: number
  /** Ausente quando não há espaço livre em volta do marcador. */
  label?: MarkerLabel
}

type GroupMarkersOptions = {
  mapWidth: number
  maxTotal: number
  /** Nome de um grupo com mais de um marcador. */
  getGroupName: (count: number) => string
}

type Coordinates = [longitude: number, latitude: number]

// As duas faixas têm a mesma amplitude, para um grau medir o mesmo em x e em y.
const mapBounds = {
  minLongitude: -77.2,
  maxLongitude: -30.2,
  minLatitude: -39,
  maxLatitude: 8,
}

// Porcentagem livre em cada borda, para o marcador não ser cortado.
const MAP_MARGIN = 5

const brazilOutline: Coordinates[] = [
  [-60.2, 5.3],
  [-59.9, 4.6],
  [-59.5, 3.9],
  [-59.9, 2.7],
  [-59.6, 1.8],
  [-58.5, 1.3],
  [-57.3, 1.9],
  [-55.9, 1.9],
  [-55.9, 2.5],
  [-54.5, 2.3],
  [-52.9, 2.1],
  [-52.5, 2.5],
  [-51.7, 4.1],
  [-51.2, 4.2],
  [-50.6, 2.0],
  [-49.9, 1.6],
  [-49.9, 0.9],
  [-50.3, 0.1],
  [-48.4, -0.2],
  [-47.8, -0.6],
  [-46.4, -0.9],
  [-44.8, -1.5],
  [-44.1, -2.3],
  [-43.4, -2.3],
  [-41.5, -2.8],
  [-40.0, -2.7],
  [-38.4, -3.6],
  [-37.2, -4.7],
  [-35.4, -5.0],
  [-35.0, -5.9],
  [-34.7, -7.2],
  [-34.8, -8.3],
  [-35.6, -9.8],
  [-36.9, -11.0],
  [-37.6, -12.3],
  [-38.4, -13.1],
  [-38.9, -13.8],
  [-38.8, -15.7],
  [-39.1, -17.6],
  [-39.6, -18.4],
  [-39.7, -19.6],
  [-40.2, -20.5],
  [-40.9, -21.4],
  [-40.9, -22.0],
  [-41.9, -23.0],
  [-43.2, -23.1],
  [-44.6, -23.4],
  [-45.4, -23.9],
  [-46.4, -24.2],
  [-47.6, -25.0],
  [-48.3, -25.9],
  [-48.3, -27.6],
  [-48.7, -28.7],
  [-49.6, -29.3],
  [-50.2, -30.4],
  [-51.0, -31.4],
  [-52.0, -32.2],
  [-52.6, -33.2],
  [-53.4, -33.8],
  [-53.6, -33.2],
  [-53.2, -32.7],
  [-54.0, -31.9],
  [-55.6, -30.9],
  [-56.0, -30.9],
  [-57.0, -30.2],
  [-57.6, -30.2],
  [-56.3, -28.9],
  [-55.2, -27.9],
  [-53.8, -27.1],
  [-53.7, -26.2],
  [-54.1, -25.6],
  [-54.6, -25.7],
  [-54.3, -24.1],
  [-55.4, -24.0],
  [-55.7, -22.4],
  [-56.5, -22.1],
  [-57.9, -22.1],
  [-57.9, -20.7],
  [-58.1, -20.2],
  [-57.6, -18.2],
  [-58.4, -17.0],
  [-58.3, -16.3],
  [-60.2, -16.3],
  [-60.5, -13.9],
  [-61.8, -13.5],
  [-63.2, -12.6],
  [-64.4, -12.5],
  [-65.4, -11.6],
  [-65.4, -9.7],
  [-66.7, -9.9],
  [-68.3, -11.0],
  [-70.6, -11.0],
  [-70.6, -9.6],
  [-71.3, -10.0],
  [-72.2, -10.0],
  [-73.2, -9.4],
  [-74.0, -7.5],
  [-73.2, -6.7],
  [-73.0, -5.3],
  [-71.8, -4.6],
  [-69.9, -4.3],
  [-69.4, -1.2],
  [-70.0, -0.2],
  [-70.0, 0.6],
  [-69.3, 0.7],
  [-69.8, 1.7],
  [-67.9, 1.7],
  [-67.5, 2.0],
  [-67.0, 1.2],
  [-66.3, 0.7],
  [-65.5, 0.8],
  [-64.1, 1.6],
  [-63.4, 2.3],
  [-64.2, 2.5],
  [-64.6, 4.1],
  [-63.1, 3.8],
  [-61.0, 4.5],
  [-60.7, 5.2],
]

const stateCoordinates: Record<string, Coordinates> = {
  AC: [-70.5, -9.2],
  AL: [-36.6, -9.6],
  AM: [-64.7, -4.2],
  AP: [-51.9, 1.4],
  BA: [-41.7, -12.5],
  CE: [-39.6, -5.1],
  DF: [-47.8, -15.8],
  ES: [-40.7, -19.6],
  GO: [-50.2, -16.2],
  MA: [-45.3, -5.1],
  MG: [-44.7, -18.5],
  MS: [-54.8, -20.5],
  MT: [-55.9, -13.0],
  PA: [-52.5, -4.0],
  PB: [-36.8, -7.1],
  PE: [-37.9, -8.4],
  PI: [-42.9, -7.4],
  PR: [-51.6, -24.6],
  RJ: [-42.7, -22.3],
  RN: [-36.5, -5.8],
  RO: [-62.8, -10.9],
  RR: [-61.4, 2.1],
  RS: [-53.3, -29.7],
  SC: [-50.5, -27.2],
  SE: [-37.4, -10.6],
  SP: [-48.7, -22.3],
  TO: [-48.3, -10.2],
}

function toPercentage(value: number, start: number, end: number) {
  const percentage = ((value - start) / (end - start)) * 100

  return Math.min(100 - MAP_MARGIN, Math.max(MAP_MARGIN, percentage))
}

export function projectCoordinates(
  latitude: number,
  longitude: number
): MapPosition {
  return {
    x: toPercentage(longitude, mapBounds.minLongitude, mapBounds.maxLongitude),
    y: toPercentage(latitude, mapBounds.maxLatitude, mapBounds.minLatitude),
  }
}

export const statePositions: Record<string, MapPosition> = Object.fromEntries(
  Object.entries(stateCoordinates).map(([state, [longitude, latitude]]) => [
    state,
    projectCoordinates(latitude, longitude),
  ])
)

/** Contorno do Brasil para um SVG com `viewBox="0 0 100 100"`. */
export const brazilOutlinePath = `M${brazilOutline
  .map(([longitude, latitude]) => {
    const { x, y } = projectCoordinates(latitude, longitude)

    return `${x.toFixed(1)} ${y.toFixed(1)}`
  })
  .join(" L")} Z`

// Medidas em px. A etiqueta tem uma linha, e o texto que não cabe é cortado.
export const MARKER_LABEL_HEIGHT = 16
const MARKER_LABEL_GAP = 2
const MARKER_LABEL_MAX_WIDTH = 96
const MARKER_LABEL_CHARACTER_WIDTH = 6.5
const MARKER_LABEL_PADDING = 8
const MARKER_MIN_SIZE = 24
const MARKER_SIZE_RANGE = 12
const MARKER_DIGIT_WIDTH = 7
const MARKER_GAP = 2
// Espaço que o anel duplo de um grupo tira do texto.
const GROUP_RING_SIZE = 8

const numberFormatter = new Intl.NumberFormat("pt-BR")

type Circle = { x: number; y: number; radius: number }
type Box = { left: number; right: number; top: number; bottom: number }

function buildGroup(
  anchor: MapMarker,
  members: MapMarker[],
  { maxTotal, getGroupName }: GroupMarkersOptions
): MarkerGroup {
  const total = members.reduce((sum, member) => sum + member.total, 0)
  const textWidth =
    numberFormatter.format(total).length * MARKER_DIGIT_WIDTH + 8

  return {
    anchor,
    members,
    total,
    name: members.length > 1 ? getGroupName(members.length) : anchor.name,
    size: Math.max(
      MARKER_MIN_SIZE + Math.min(1, total / maxTotal) * MARKER_SIZE_RANGE,
      members.length > 1 ? textWidth + GROUP_RING_SIZE : textWidth
    ),
  }
}

function getBox(x: number, y: number, width: number, height: number): Box {
  return {
    left: x - width / 2,
    right: x + width / 2,
    top: y - height / 2,
    bottom: y + height / 2,
  }
}

function getCircle({ anchor, size }: MarkerGroup, mapWidth: number): Circle {
  return {
    x: (anchor.x / 100) * mapWidth,
    y: (anchor.y / 100) * mapWidth,
    radius: size / 2,
  }
}

function circlesOverlap(left: Circle, right: Circle) {
  return (
    Math.hypot(left.x - right.x, left.y - right.y) <
    left.radius + right.radius + MARKER_GAP
  )
}

function boxOverlapsCircle(box: Box, { x, y, radius }: Circle) {
  const nearestX = Math.max(box.left, Math.min(box.right, x))
  const nearestY = Math.max(box.top, Math.min(box.bottom, y))

  return Math.hypot(x - nearestX, y - nearestY) < radius
}

function boxesOverlap(left: Box, right: Box) {
  return (
    left.left < right.right &&
    right.left < left.right &&
    left.top < right.bottom &&
    right.top < left.bottom
  )
}

/** Procura espaço para cada etiqueta, primeiro para as de maior total. */
function placeLabels(groups: MarkerGroup[], mapWidth: number): MarkerGroup[] {
  const circles = groups.map((group) => getCircle(group, mapWidth))
  const labelBoxes: Box[] = []

  return [...groups]
    .sort((left, right) => right.total - left.total)
    .map((group) => {
      const text = group.members.length > 1 ? group.name : group.anchor.label
      const width = Math.min(
        MARKER_LABEL_MAX_WIDTH,
        text.length * MARKER_LABEL_CHARACTER_WIDTH + MARKER_LABEL_PADDING
      )
      const { x, y } = getCircle(group, mapWidth)
      const distanceX = (group.size + width) / 2 + MARKER_LABEL_GAP
      const distanceY =
        (group.size + MARKER_LABEL_HEIGHT) / 2 + MARKER_LABEL_GAP
      const label = [
        { offsetX: 0, offsetY: distanceY, width },
        { offsetX: 0, offsetY: -distanceY, width },
        { offsetX: distanceX, offsetY: 0, width },
        { offsetX: -distanceX, offsetY: 0, width },
      ].find(({ offsetX, offsetY }) => {
        const box = getBox(x + offsetX, y + offsetY, width, MARKER_LABEL_HEIGHT)

        return (
          box.left >= 0 &&
          box.right <= mapWidth &&
          box.top >= 0 &&
          box.bottom <= mapWidth &&
          !circles.some((circle) => boxOverlapsCircle(box, circle)) &&
          !labelBoxes.some((other) => boxesOverlap(box, other))
        )
      })

      if (label) {
        labelBoxes.push(
          getBox(
            x + label.offsetX,
            y + label.offsetY,
            width,
            MARKER_LABEL_HEIGHT
          )
        )
      }

      return { ...group, label }
    })
}

/**
 * Junta os marcadores que ficariam sobrepostos na largura informada. O grupo
 * fica na posição do membro com o maior total.
 */
export function groupMarkers(
  markers: MapMarker[],
  options: GroupMarkersOptions
): MarkerGroup[] {
  const { mapWidth } = options
  const groups: MarkerGroup[] = []

  markers.forEach((marker) => {
    let group = buildGroup(marker, [marker], options)
    let overlappingIndex = -1

    // O grupo muda de tamanho e de posição ao crescer, então compara de novo.
    while (
      (overlappingIndex = groups.findIndex((other) =>
        circlesOverlap(getCircle(group, mapWidth), getCircle(other, mapWidth))
      )) !== -1
    ) {
      const [other] = groups.splice(overlappingIndex, 1)
      const anchor =
        group.anchor.total > other.anchor.total ? group.anchor : other.anchor

      group = buildGroup(anchor, [...other.members, ...group.members], options)
    }

    groups.push(group)
  })

  return placeLabels(groups, mapWidth)
}
