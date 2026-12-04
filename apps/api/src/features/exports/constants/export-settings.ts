// D1 Free allows 50 queries per Worker invocation, the session check included, and each page
// is one query. 2,000 orders (or expenses) a page keeps a busy year, ~150 orders a day, at
// ~28 pages, while one page stays a few MB in memory.
export const EXPORT_PAGE_SIZE = 2000

export const CSV_CONTENT_TYPE = "text/csv; charset=utf-8"
// Business data: never kept by a browser or proxy cache.
export const EXPORT_CACHE_CONTROL = "no-store"

export const ORDERS_FILE_PREFIX = "pedidos"
export const EXPENSES_FILE_PREFIX = "gastos"
export const FILE_NAME_SEPARATOR = "_"
export const CSV_EXTENSION = ".csv"
