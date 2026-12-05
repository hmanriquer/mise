import {
  archiveRequestSchema,
  CATEGORIES_PATH,
  CATEGORY_ARCHIVE_PATH,
  CATEGORY_PATH,
  createCategoryRequestSchema,
  updateCategoryRequestSchema,
} from "@workspace/contracts"
import { Hono } from "hono"
import { type AppEnv, HTTP_STATUS } from "../../shared"
import { categoryEditServiceFrom } from "../providers/catalog-edit-providers"
import { editHandler } from "./edit-handler"

export const categoryRoutes = new Hono<AppEnv>()
  .post(
    CATEGORIES_PATH,
    editHandler(
      createCategoryRequestSchema,
      ({ body, variables }) => categoryEditServiceFrom(variables).create(body),
      HTTP_STATUS.created,
    ),
  )
  .patch(
    CATEGORY_PATH,
    editHandler(updateCategoryRequestSchema, ({ body, id, variables }) =>
      categoryEditServiceFrom(variables).update(id, body),
    ),
  )
  .post(
    CATEGORY_ARCHIVE_PATH,
    editHandler(archiveRequestSchema, ({ body, id, variables }) =>
      categoryEditServiceFrom(variables).archive(id, body),
    ),
  )
