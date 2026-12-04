import { Hono } from "hono"
import type { AppEnv } from "../../shared"
import { catalogEditorRoutes } from "./catalog-editor-routes"
import { catalogReadRoutes } from "./catalog-read-routes"
import { categoryRoutes } from "./category-routes"
import { costSuggestionRoutes } from "./cost-suggestion-routes"
import { optionRoutes } from "./option-routes"
import { productRoutes } from "./product-routes"
import { variantRoutes } from "./variant-routes"

// The read devices sync from, plus the owner's online-only edits.
export const catalogRoutes = new Hono<AppEnv>()
  .route("/", catalogReadRoutes)
  .route("/", catalogEditorRoutes)
  .route("/", categoryRoutes)
  .route("/", productRoutes)
  .route("/", optionRoutes)
  .route("/", variantRoutes)
  .route("/", costSuggestionRoutes)
