import {
  category,
  type Database,
  optionGroup,
  optionValue,
  product,
  type SQL,
  type SQLWrapper,
  sql,
  variant,
  variantOptionValue,
  variantPrice,
} from "@workspace/db"
import type { CatalogStamp } from "../types/catalog-rows"

type ArchivableColumns = { archivedAt: SQLWrapper }
type ActivatableColumns = ArchivableColumns & { isActive: SQLWrapper }

// What one catalog table adds to the stamp. Prices have no archive, and option links carry
// no timestamps, so they only add to the visible row count.
type StampSource = {
  alias: string
  table: SQLWrapper
  updatedAt: SQLWrapper
  archivedAt: SQLWrapper
  isVisible: SQLWrapper
}

const NO_VALUE = sql`NULL`
const ALWAYS_VISIBLE = sql`1`
const MISSING_AS_ZERO = sql`0`
const LAST_UPDATED_AT = "last_updated_at"
const LAST_ARCHIVED_AT = "last_archived_at"
const VISIBLE_ROWS = "visible_rows"

function isUnarchived(table: ArchivableColumns): SQL {
  return sql`(${table.archivedAt} IS NULL)`
}

function isActiveAndUnarchived(table: ActivatableColumns): SQL {
  return sql`(${table.isActive} AND ${table.archivedAt} IS NULL)`
}

const STAMP_SOURCES: readonly StampSource[] = [
  {
    alias: "category_stamp",
    table: category,
    updatedAt: category.updatedAt,
    archivedAt: category.archivedAt,
    isVisible: isActiveAndUnarchived(category),
  },
  {
    alias: "product_stamp",
    table: product,
    updatedAt: product.updatedAt,
    archivedAt: product.archivedAt,
    isVisible: isActiveAndUnarchived(product),
  },
  {
    alias: "option_group_stamp",
    table: optionGroup,
    updatedAt: optionGroup.updatedAt,
    archivedAt: optionGroup.archivedAt,
    isVisible: isUnarchived(optionGroup),
  },
  {
    alias: "option_value_stamp",
    table: optionValue,
    updatedAt: optionValue.updatedAt,
    archivedAt: optionValue.archivedAt,
    isVisible: isUnarchived(optionValue),
  },
  {
    alias: "variant_stamp",
    table: variant,
    updatedAt: variant.updatedAt,
    archivedAt: variant.archivedAt,
    isVisible: isActiveAndUnarchived(variant),
  },
  {
    alias: "variant_price_stamp",
    table: variantPrice,
    updatedAt: variantPrice.updatedAt,
    archivedAt: NO_VALUE,
    isVisible: ALWAYS_VISIBLE,
  },
  {
    alias: "variant_option_value_stamp",
    table: variantOptionValue,
    updatedAt: NO_VALUE,
    archivedAt: NO_VALUE,
    isVisible: ALWAYS_VISIBLE,
  },
]

// One single-row aggregate per table, cross-joined, so each table is scanned once.
// D1 caps the terms of a compound SELECT, which rules out a UNION ALL across the tables.
function aggregateOf(source: StampSource): SQL {
  return sql`(SELECT max(${source.updatedAt}) AS ${sql.identifier(LAST_UPDATED_AT)},
    max(${source.archivedAt}) AS ${sql.identifier(LAST_ARCHIVED_AT)},
    sum(${source.isVisible}) AS ${sql.identifier(VISIBLE_ROWS)}
    FROM ${source.table}) AS ${sql.identifier(source.alias)}`
}

function eachSource(column: string, separator: SQL): SQL {
  const values = STAMP_SOURCES.map(
    (source) =>
      sql`coalesce(${sql.identifier(source.alias)}.${sql.identifier(column)}, ${MISSING_AS_ZERO})`,
  )
  return sql.join(values, separator)
}

const LIST_SEPARATOR = sql`, `
const PLUS = sql` + `

export const EMPTY_CATALOG_STAMP: CatalogStamp = {
  lastUpdatedAt: 0,
  lastArchivedAt: 0,
  visibleRows: 0,
}

// One small aggregate query: what a conditional GET costs.
export function selectCatalogStamp(db: Database) {
  return db
    .select({
      lastUpdatedAt: sql<number>`max(${eachSource(LAST_UPDATED_AT, LIST_SEPARATOR)})`,
      lastArchivedAt: sql<number>`max(${eachSource(LAST_ARCHIVED_AT, LIST_SEPARATOR)})`,
      visibleRows: sql<number>`(${eachSource(VISIBLE_ROWS, PLUS)})`,
    })
    .from(sql.join(STAMP_SOURCES.map(aggregateOf), LIST_SEPARATOR))
}
