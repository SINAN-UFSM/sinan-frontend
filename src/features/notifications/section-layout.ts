type SectionColumns = 1 | 2 | 3

export function getSectionGridClass(columns: SectionColumns = 2) {
  if (columns === 1) {
    return "grid-cols-1"
  }

  if (columns === 3) {
    return "grid-cols-1 md:grid-cols-2 xl:grid-cols-3"
  }

  return "grid-cols-1 md:grid-cols-2"
}

export function getFieldSpanClass(columns: SectionColumns = 2) {
  if (columns === 3) {
    return "md:col-span-2 xl:col-span-3"
  }

  if (columns === 2) {
    return "md:col-span-2"
  }

  return "col-span-1"
}
