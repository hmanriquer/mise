import { formatMxn, type TopProduct } from "@workspace/contracts"
import { Card, CardContent, CardHeader, CardTitle } from "@workspace/ui/components/card"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@workspace/ui/components/table"
import { DASHBOARD_COPY } from "../constants/copy"
import { formatCount } from "../helpers/format-figures"
import { productLabel } from "../helpers/product-label"

const copy = DASHBOARD_COPY.topProducts

export function TopProductsCard({ products }: { products: readonly TopProduct[] }) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>{copy.title}</CardTitle>
      </CardHeader>
      <CardContent>
        {products.length === 0 ? (
          <p className="text-muted-foreground text-sm">{copy.empty}</p>
        ) : (
          <Table aria-label={copy.title}>
            <TableHeader>
              <TableRow>
                <TableHead>{copy.product}</TableHead>
                <TableHead className="text-right">{copy.quantity}</TableHead>
                <TableHead className="text-right">{copy.sales}</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {products.map((product) => (
                <TableRow key={product.variantId}>
                  <TableCell className="whitespace-normal">{productLabel(product)}</TableCell>
                  <TableCell className="text-right tabular-nums">
                    {formatCount(product.quantity)}
                  </TableCell>
                  <TableCell className="text-right tabular-nums">
                    {formatMxn(product.salesCents)}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        )}
      </CardContent>
    </Card>
  )
}
