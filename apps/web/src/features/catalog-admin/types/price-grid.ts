export const PRICE_GRID_KIND = {
  // Two option groups: rows × columns (Sabor × Relleno).
  matrix: "matrix",
  // Any other set of variants: one row per variant.
  list: "list",
  // A simple product: one variant and no options, edited as three plain fields.
  single: "single",
} as const

export interface GridHeader {
  id: string
  name: string
}

export interface MatrixCell {
  column: GridHeader
  // Null where no variant has that combination.
  variantId: string | null
}

export interface MatrixRow extends GridHeader {
  cells: MatrixCell[]
}

export interface ListRow {
  variantId: string
  label: string
}

export type PriceGrid =
  | {
      kind: typeof PRICE_GRID_KIND.matrix
      corner: string
      columns: GridHeader[]
      rows: MatrixRow[]
    }
  | { kind: typeof PRICE_GRID_KIND.list; rows: ListRow[] }
  | { kind: typeof PRICE_GRID_KIND.single; variantId: string }

// A product edited with the Mostrador / DiDi Food / Costo estimado tabs.
export type MultiVariantGrid = Exclude<PriceGrid, { kind: typeof PRICE_GRID_KIND.single }>
