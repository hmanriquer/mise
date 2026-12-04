import {
  bulkVariantEditRequestSchema,
  generateVariantsRequestSchema,
  PRODUCT_VARIANTS_GENERATE_PATH,
  PRODUCT_VARIANTS_PATH,
  updateVariantCostRequestSchema,
  updateVariantPricesRequestSchema,
  VARIANT_COST_PATH,
  VARIANT_PRICES_PATH,
} from "@workspace/contracts"
import { Hono } from "hono"
import type { AppEnv } from "../../shared"
import {
  variantEditServiceFrom,
  variantGenerationServiceFrom,
} from "../providers/catalog-edit-providers"
import { editHandler } from "./edit-handler"

export const variantRoutes = new Hono<AppEnv>()
  .post(
    PRODUCT_VARIANTS_GENERATE_PATH,
    editHandler(generateVariantsRequestSchema, ({ body, id, variables }) =>
      variantGenerationServiceFrom(variables).generate(id, body),
    ),
  )
  .put(
    PRODUCT_VARIANTS_PATH,
    editHandler(bulkVariantEditRequestSchema, ({ body, id, variables }) =>
      variantEditServiceFrom(variables).bulkEdit(id, body),
    ),
  )
  .put(
    VARIANT_PRICES_PATH,
    editHandler(updateVariantPricesRequestSchema, ({ body, id, variables }) =>
      variantEditServiceFrom(variables).updatePrices(id, body),
    ),
  )
  .put(
    VARIANT_COST_PATH,
    editHandler(updateVariantCostRequestSchema, ({ body, id, variables }) =>
      variantEditServiceFrom(variables).updateCost(id, body),
    ),
  )
