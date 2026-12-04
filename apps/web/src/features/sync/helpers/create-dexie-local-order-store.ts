import { localOrderSchema } from "../types/local-order"
import type { LocalOrderStore } from "../types/stores"
import type { MiseDatabase } from "./mise-database"

const BUSINESS_DATE_INDEX = "businessDate"

export function createDexieLocalOrderStore({ localOrders }: MiseDatabase): LocalOrderStore {
  return {
    listForBusinessDate: async (businessDate) =>
      (await localOrders.where(BUSINESS_DATE_INDEX).equals(businessDate).toArray()).map((row) =>
        localOrderSchema.parse(row),
      ),
  }
}
