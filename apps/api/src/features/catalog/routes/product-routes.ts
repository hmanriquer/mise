import {
  archiveRequestSchema,
  createProductRequestSchema,
  PRODUCT_ARCHIVE_PATH,
  PRODUCT_PATH,
  PRODUCTS_PATH,
  updateProductRequestSchema,
} from "@workspace/contracts"
import { Hono } from "hono"
import { type AppEnv, HTTP_STATUS } from "../../shared"
import { productEditServiceFrom } from "../providers/catalog-edit-providers"
import { editHandler } from "./edit-handler"

export const productRoutes = new Hono<AppEnv>()
  .post(
    PRODUCTS_PATH,
    editHandler(
      createProductRequestSchema,
      ({ body, variables }) => productEditServiceFrom(variables).create(body),
      HTTP_STATUS.created,
    ),
  )
  .patch(
    PRODUCT_PATH,
    editHandler(updateProductRequestSchema, ({ body, id, variables }) =>
      productEditServiceFrom(variables).update(id, body),
    ),
  )
  .post(
    PRODUCT_ARCHIVE_PATH,
    editHandler(archiveRequestSchema, ({ body, id, variables }) =>
      productEditServiceFrom(variables).archive(id, body),
    ),
  )
