import { HugeiconsIcon } from "@hugeicons/react"
import {
  ArrowRight01Icon,
  Calculator01Icon,
  InformationCircleIcon,
  PlusSignIcon,
} from "@hugeicons/core-free-icons"

import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Switch } from "@/components/ui/switch"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { PageHeader } from "@/components/v2/page-header"
import { CATALOG_COPY } from "@/copy/catalog"
import { CATALOG_ROWS, type CatalogRow } from "@/lib/data-v2"
import { CostSuggestionsSheet } from "@/screens/catalog/cost-suggestions-sheet"
import { ProductEditorSheet } from "@/screens/catalog/product-editor-sheet"

const COPY = CATALOG_COPY

function PriceCell({
  value,
  pending,
  label,
}: {
  value: string | null
  pending: boolean
  label: string
}) {
  return (
    <div className="flex flex-col items-start gap-1">
      <span className="tabular-nums">{value ?? "—"}</span>
      {pending ? <Badge variant="outline">{label}</Badge> : null}
    </div>
  )
}

function ProductRow({ row, selected }: { row: CatalogRow; selected: boolean }) {
  return (
    <TableRow className="h-14" data-state={selected ? "selected" : undefined}>
      <TableCell className="font-medium">{row.name}</TableCell>
      <TableCell>{row.category}</TableCell>
      <TableCell className="text-right tabular-nums">{row.variants}</TableCell>
      <TableCell className="tabular-nums">{row.counter}</TableCell>
      <TableCell>
        <PriceCell
          value={row.didi}
          pending={row.didiPlaceholder}
          label={COPY.badges.didiPending}
        />
      </TableCell>
      <TableCell>
        <PriceCell
          value={row.cost}
          pending={row.cost === null}
          label={COPY.badges.costPending}
        />
      </TableCell>
      <TableCell>
        <label className="flex min-h-11 items-center">
          <Switch
            defaultChecked={row.active}
            aria-label={`${COPY.table.active}: ${row.name}`}
          />
        </label>
      </TableCell>
      <TableCell className="text-right">
        <Button variant="ghost" size="icon" className="min-h-11 min-w-11">
          <HugeiconsIcon icon={ArrowRight01Icon} strokeWidth={2} />
          <span className="sr-only">
            {COPY.table.edit} {row.name}
          </span>
        </Button>
      </TableCell>
    </TableRow>
  )
}

export function CatalogScreen({
  tablet,
  params,
}: {
  tablet: boolean
  params: URLSearchParams
}) {
  const product = params.get("producto")
  const suggest = params.get("sugerir")

  return (
    <div className="mx-auto flex w-full max-w-7xl flex-col gap-4 p-6">
      <PageHeader
        title={COPY.title}
        subtitle={COPY.subtitle}
        actions={
          <>
            <Button variant="outline" className="min-h-11">
              <HugeiconsIcon
                icon={Calculator01Icon}
                strokeWidth={2}
                data-icon="inline-start"
              />
              {COPY.suggestCosts}
            </Button>
            <Button className="min-h-11">
              <HugeiconsIcon
                icon={PlusSignIcon}
                strokeWidth={2}
                data-icon="inline-start"
              />
              {COPY.newProduct}
            </Button>
          </>
        }
      />

      <Alert data-contrast="didi-pending-alert">
        <HugeiconsIcon icon={InformationCircleIcon} strokeWidth={2} />
        <AlertTitle>{COPY.placeholderAlert.title}</AlertTitle>
        <AlertDescription>{COPY.placeholderAlert.body}</AlertDescription>
      </Alert>

      <Tabs defaultValue="todas" className="gap-4">
        <TabsList className="h-auto min-h-11 w-full justify-start">
          {Object.entries(COPY.tabs).map(([value, label]) => (
            <TabsTrigger
              key={value}
              value={value === "all" ? "todas" : value}
              className="min-h-11 flex-1"
            >
              {label}
            </TabsTrigger>
          ))}
        </TabsList>
      </Tabs>

      <Card size="sm">
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>{COPY.table.product}</TableHead>
                <TableHead>{COPY.table.category}</TableHead>
                <TableHead className="text-right">
                  {COPY.table.variants}
                </TableHead>
                <TableHead>{COPY.table.counter}</TableHead>
                <TableHead>{COPY.table.didi}</TableHead>
                <TableHead>{COPY.table.cost}</TableHead>
                <TableHead>{COPY.table.active}</TableHead>
                <TableHead className="w-12">
                  <span className="sr-only">{COPY.table.edit}</span>
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {CATALOG_ROWS.map((row) => (
                <ProductRow
                  key={row.id}
                  row={row}
                  selected={row.id === product}
                />
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      <ProductEditorSheet
        open={product !== null}
        conflict={params.get("conflicto") === "1"}
        tablet={tablet}
      />
      <CostSuggestionsSheet
        open={suggest !== null}
        insufficient={suggest === "insuficiente"}
      />
    </div>
  )
}
