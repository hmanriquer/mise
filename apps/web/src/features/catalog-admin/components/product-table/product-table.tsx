import { Card, CardContent } from "@workspace/ui/components/card"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@workspace/ui/components/table"
import { CATALOG_ADMIN_COPY } from "../../constants/copy"
import type { ProductSummary } from "../../types/product-summary"
import { ProductTableRow } from "./product-table-row"

const COPY = CATALOG_ADMIN_COPY.table
const COLUMNS = 8
const NONE = 0

interface ProductTableProps {
  products: readonly ProductSummary[]
  // The product whose switch is being saved: its switch waits for the answer.
  pendingProductId: string | null
  onActiveChange: (productId: string, isActive: boolean) => void
  onEdit: (productId: string) => void
}

export function ProductTable({
  products,
  pendingProductId,
  onActiveChange,
  onEdit,
}: ProductTableProps) {
  return (
    <Card size="sm">
      <CardContent>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>{COPY.product}</TableHead>
              <TableHead>{COPY.category}</TableHead>
              <TableHead className="text-right">{COPY.variants}</TableHead>
              <TableHead>{COPY.counter}</TableHead>
              <TableHead>{COPY.didi}</TableHead>
              <TableHead>{COPY.cost}</TableHead>
              <TableHead>{COPY.active}</TableHead>
              <TableHead className="w-12">
                <span className="sr-only">{COPY.editColumn}</span>
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {products.map((summary) => (
              <ProductTableRow
                key={summary.id}
                summary={summary}
                activeDisabled={pendingProductId === summary.id}
                onActiveChange={(isActive) => onActiveChange(summary.id, isActive)}
                onEdit={() => onEdit(summary.id)}
              />
            ))}
            {products.length === NONE ? (
              <TableRow>
                <TableCell colSpan={COLUMNS} className="text-muted-foreground h-14 text-center">
                  {COPY.empty}
                </TableCell>
              </TableRow>
            ) : null}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  )
}
