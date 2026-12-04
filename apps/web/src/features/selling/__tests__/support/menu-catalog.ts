import {
  type CatalogProduct,
  type CatalogResponse,
  type CatalogVariant,
  CHANNEL,
  type Channel,
  toCents,
} from "@workspace/contracts"

// The Reina de Espadas menu as the catalog API sends it, trimmed to what selling needs.
const SABORES = [
  ["sencilla", "Sencilla", [15, 22, 25, 32, 40]],
  ["flamin-hot", "Flamin' Hot", [25, 32, 35, 42, 50]],
  ["coreana", "Coreana", [30, 37, 40, 47, 55]],
] as const
const RELLENOS = [
  ["mini-salchicha", "Mini Salchicha"],
  ["mini-queso", "Mini Queso"],
  ["salchicha", "Salchicha"],
  ["combinada", "Combinada"],
  ["queso", "Queso"],
] as const
const SINGLES = [
  ["papas", "papas-a-la-francesa", "Papas a la francesa", 45],
  ["papas", "papas-preparadas", "Papas preparadas", 60],
  ["bebidas", "refresco", "Refresco", 30],
  ["bebidas", "malteada", "Malteada", 50],
] as const

export const MENU_IDS = {
  coreanaQueso: "banderilla-coreana-queso",
  sencillaQueso: "banderilla-sencilla-queso",
  papasFrancesa: "papas-a-la-francesa",
  refresco: "refresco",
} as const

export interface MenuOptions {
  // DiDi Food prices still equal the counter ones and are flagged as examples.
  didiPlaceholders?: boolean
  // Variant ids DiDi Food does not sell.
  notOnDidi?: readonly string[]
  // Overrides the DiDi Food price of a variant, in pesos.
  didiPrices?: Readonly<Record<string, number>>
}

function variant(
  id: string,
  label: string,
  pesos: number,
  optionValueIds: string[],
  options: MenuOptions,
): CatalogVariant {
  const counterCents = toCents(pesos)
  const prices: Partial<Record<Channel, number>> = { [CHANNEL.counter]: counterCents }
  if (!options.notOnDidi?.includes(id)) {
    prices[CHANNEL.didiFood] = toCents(options.didiPrices?.[id] ?? pesos)
  }
  const placeholders = (options.didiPlaceholders ?? true) && prices[CHANNEL.didiFood] !== undefined
  return {
    id,
    label,
    sortOrder: 0,
    optionValueIds,
    estimatedCostCents: null,
    costSource: null,
    prices,
    placeholderPrices: placeholders ? [CHANNEL.didiFood] : [],
  }
}

function banderilla(options: MenuOptions): CatalogProduct {
  const values = (prefix: string, entries: readonly (readonly [string, string, ...unknown[]])[]) =>
    entries.map(([id, name], index) => ({ id: `${prefix}-${id}`, name, sortOrder: index }))
  return {
    id: "banderilla",
    categoryId: "banderillas",
    name: "Banderilla",
    sortOrder: 0,
    optionGroups: [
      { id: "sabor", name: "Sabor", sortOrder: 0, values: values("sabor", SABORES) },
      { id: "relleno", name: "Relleno", sortOrder: 1, values: values("relleno", RELLENOS) },
    ],
    variants: SABORES.flatMap(([saborId, saborName, prices]) =>
      RELLENOS.map(([rellenoId, rellenoName], index) =>
        variant(
          `banderilla-${saborId}-${rellenoId}`,
          `${saborName} · ${rellenoName}`,
          prices[index] ?? 0,
          [`sabor-${saborId}`, `relleno-${rellenoId}`],
          options,
        ),
      ),
    ),
  }
}

export function buildMenuCatalog(options: MenuOptions = {}): CatalogResponse {
  const singles = SINGLES.map(([categoryId, id, name, pesos], index) => ({
    id,
    categoryId,
    name,
    sortOrder: index,
    optionGroups: [],
    variants: [variant(id, name, pesos, [], options)],
  }))
  return {
    version: "v1",
    generatedAt: 0,
    categories: [
      { id: "banderillas", name: "Banderillas", sortOrder: 0 },
      { id: "papas", name: "Papas", sortOrder: 1 },
      { id: "bebidas", name: "Bebidas", sortOrder: 2 },
    ],
    products: [banderilla(options), ...singles],
  }
}
