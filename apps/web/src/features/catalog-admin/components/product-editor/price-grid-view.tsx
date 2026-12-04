import type { ReactNode } from "react"
import { CATALOG_ADMIN_COPY } from "../../constants/copy"
import {
  type ListRow,
  type MatrixRow,
  type MultiVariantGrid,
  PRICE_GRID_KIND,
} from "../../types/price-grid"

const LABEL_SEPARATOR = " · "
const ROW_HEADER_WIDTH = "7.5rem"

// Renders the input for one variant; its accessible name is `${tab} ${row} · ${column}`.
export type RenderCell = (variantId: string, label: string) => ReactNode

interface PriceGridViewProps {
  grid: MultiVariantGrid
  tabLabel: string
  renderCell: RenderCell
}

function MatrixRowCells({
  row,
  tabLabel,
  renderCell,
}: { row: MatrixRow } & Omit<PriceGridViewProps, "grid">) {
  return (
    <div className="contents">
      <span className="font-medium">{row.name}</span>
      {row.cells.map(({ column, variantId }) => (
        <div key={column.id}>
          {variantId === null ? (
            <span className="text-muted-foreground">{CATALOG_ADMIN_COPY.editor.noVariant}</span>
          ) : (
            renderCell(variantId, `${tabLabel} ${row.name}${LABEL_SEPARATOR}${column.name}`)
          )}
        </div>
      ))}
    </div>
  )
}

function ListRows({
  rows,
  tabLabel,
  renderCell,
}: { rows: ListRow[] } & Omit<PriceGridViewProps, "grid">) {
  return (
    <div className="grid grid-cols-[minmax(0,1fr)_10rem] items-center gap-2 text-sm">
      {rows.map((row) => (
        <div key={row.variantId} className="contents">
          <span className="font-medium">{row.label}</span>
          {renderCell(row.variantId, `${tabLabel} ${row.label}`)}
        </div>
      ))}
    </div>
  )
}

// The Sabor × Relleno matrix (or one row per variant) for the tab's price or cost.
export function PriceGridView({ grid, tabLabel, renderCell }: PriceGridViewProps) {
  if (grid.kind === PRICE_GRID_KIND.list) {
    return <ListRows rows={grid.rows} tabLabel={tabLabel} renderCell={renderCell} />
  }
  return (
    <div
      className="grid items-center gap-2 text-sm"
      style={{
        gridTemplateColumns: `${ROW_HEADER_WIDTH} repeat(${grid.columns.length}, minmax(0, 1fr))`,
      }}
    >
      <span className="text-muted-foreground text-xs">{grid.corner}</span>
      {grid.columns.map((column) => (
        <span key={column.id} className="text-muted-foreground truncate text-xs font-medium">
          {column.name}
        </span>
      ))}
      {grid.rows.map((row) => (
        <MatrixRowCells key={row.id} row={row} tabLabel={tabLabel} renderCell={renderCell} />
      ))}
    </div>
  )
}
