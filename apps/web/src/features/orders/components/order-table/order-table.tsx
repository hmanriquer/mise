import { useTable } from "@tanstack/react-table"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@workspace/ui/components/table"
import { useMemo } from "react"
import { ORDERS_COPY } from "../../constants/copy"
import type { OrderRow } from "../../types/orders-view"
import {
  buildOrderColumns,
  OPEN_COLUMN,
  ORDER_TABLE_FEATURES,
  RIGHT_ALIGNED_COLUMN,
} from "./order-columns"

interface OrderTableProps {
  rows: OrderRow[]
  selectedId?: string
  onOpen: (orderId: string) => void
}

function columnClass(columnId: string): string | undefined {
  if (columnId === RIGHT_ALIGNED_COLUMN) return "text-right"
  if (columnId === OPEN_COLUMN) return "w-12 text-right"
  return undefined
}

export function OrderTable({ rows, selectedId, onOpen }: OrderTableProps) {
  const columns = useMemo(() => buildOrderColumns(onOpen), [onOpen])
  const table = useTable({
    features: ORDER_TABLE_FEATURES,
    columns,
    data: rows,
    getRowId: (row) => row.id,
  })

  return (
    <Table aria-label={ORDERS_COPY.table.label}>
      <TableHeader>
        {table.getHeaderGroups().map((group) => (
          <TableRow key={group.id}>
            {group.headers.map((header) => (
              <TableHead key={header.id} className={columnClass(header.column.id)}>
                <table.FlexRender header={header} />
              </TableHead>
            ))}
          </TableRow>
        ))}
      </TableHeader>
      <TableBody>
        {table.getRowModel().rows.map((row) => (
          <TableRow
            key={row.id}
            data-state={row.id === selectedId ? "selected" : undefined}
            className="h-14 cursor-pointer"
            onClick={() => onOpen(row.id)}
          >
            {row.getAllCells().map((cell) => (
              <TableCell key={cell.id} className={columnClass(cell.column.id)}>
                <table.FlexRender cell={cell} />
              </TableCell>
            ))}
          </TableRow>
        ))}
      </TableBody>
    </Table>
  )
}
