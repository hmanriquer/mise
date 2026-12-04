import {
  archiveRequestSchema,
  createOptionRequestSchema,
  OPTION_GROUP_ARCHIVE_PATH,
  OPTION_GROUP_PATH,
  OPTION_GROUP_VALUES_PATH,
  OPTION_VALUE_ARCHIVE_PATH,
  OPTION_VALUE_PATH,
  PRODUCT_OPTION_GROUPS_PATH,
  updateOptionRequestSchema,
} from "@workspace/contracts"
import { Hono } from "hono"
import { type AppEnv, HTTP_STATUS } from "../../shared"
import { optionEditServiceFrom } from "../providers/catalog-edit-providers"
import { editHandler } from "./edit-handler"

// Every option edit sends and bumps the owning product's version.
export const optionRoutes = new Hono<AppEnv>()
  .post(
    PRODUCT_OPTION_GROUPS_PATH,
    editHandler(
      createOptionRequestSchema,
      ({ body, id, variables }) => optionEditServiceFrom(variables).createGroup(id, body),
      HTTP_STATUS.created,
    ),
  )
  .patch(
    OPTION_GROUP_PATH,
    editHandler(updateOptionRequestSchema, ({ body, id, variables }) =>
      optionEditServiceFrom(variables).updateGroup(id, body),
    ),
  )
  .post(
    OPTION_GROUP_ARCHIVE_PATH,
    editHandler(archiveRequestSchema, ({ body, id, variables }) =>
      optionEditServiceFrom(variables).archiveGroup(id, body),
    ),
  )
  .post(
    OPTION_GROUP_VALUES_PATH,
    editHandler(
      createOptionRequestSchema,
      ({ body, id, variables }) => optionEditServiceFrom(variables).createValue(id, body),
      HTTP_STATUS.created,
    ),
  )
  .patch(
    OPTION_VALUE_PATH,
    editHandler(updateOptionRequestSchema, ({ body, id, variables }) =>
      optionEditServiceFrom(variables).updateValue(id, body),
    ),
  )
  .post(
    OPTION_VALUE_ARCHIVE_PATH,
    editHandler(archiveRequestSchema, ({ body, id, variables }) =>
      optionEditServiceFrom(variables).archiveValue(id, body),
    ),
  )
