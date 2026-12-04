import type { GenerateVariantsRequest, GenerateVariantsResponse } from "@workspace/contracts"
import type { IdGenerator } from "../../shared"
import { nextVersion, notFound, saved, stale } from "../helpers/edit-results"
import { toNewPriceRows, toNewVariantRow } from "../helpers/new-variant-rows"
import { planVariantGeneration } from "../helpers/plan-variant-generation"
import type {
  GenerationWrite,
  VariantGenerationRepository,
} from "../repositories/variant-generation-repository"
import type { EditClock, EditResult } from "../types/edit-result"
import type { NewVariant } from "../types/variant-generation"

type VariantGenerationDependencies = {
  generation: VariantGenerationRepository
  editClock: EditClock
  idGenerator: IdGenerator
}

type NewRows = Pick<GenerationWrite, "variants" | "links" | "prices">

export function createVariantGenerationService({
  generation,
  editClock,
  idGenerator,
}: VariantGenerationDependencies) {
  function toNewRows(
    productId: string,
    created: readonly NewVariant[],
    request: GenerateVariantsRequest,
    editedAt: number,
  ): NewRows & { ids: string[] } {
    const rows: NewRows & { ids: string[] } = { ids: [], variants: [], links: [], prices: [] }
    for (const variant of created) {
      const id = idGenerator.next()
      const { optionValueIds, ...placement } = variant
      rows.ids.push(id)
      rows.variants.push(toNewVariantRow({ id, productId, ...placement }, editedAt))
      rows.links.push(...optionValueIds.map((optionValueId) => ({ variantId: id, optionValueId })))
      rows.prices.push(...toNewPriceRows(id, request.prices, editedAt))
    }
    return rows
  }

  return {
    // Rebuilds the variants as the cartesian product of the active option values: kept
    // combinations keep their prices and costs, new ones get `request.prices`, and the
    // combinations that no longer exist are archived. Also refreshes renamed labels.
    async generate(
      productId: string,
      request: GenerateVariantsRequest,
    ): Promise<EditResult<GenerateVariantsResponse>> {
      const structure = await generation.readStructure(productId)
      if (!structure.product) {
        return notFound()
      }
      if (structure.product.version !== request.version) {
        return stale([productId])
      }
      const plan = planVariantGeneration({
        productName: structure.product.name,
        groups: structure.groups,
        variants: structure.variants,
      })
      const editedAt = await editClock.now()
      const { ids, ...newRows } = toNewRows(productId, plan.create, request, editedAt)
      await generation.write({
        productId,
        version: request.version,
        editedAt,
        ...newRows,
        relabel: plan.relabel,
        archivedIds: plan.archivedIds,
      })
      return saved({
        productVersion: nextVersion(request.version),
        createdIds: ids,
        keptIds: plan.keptIds,
        archivedIds: plan.archivedIds,
      })
    },
  }
}

export type VariantGenerationService = ReturnType<typeof createVariantGenerationService>
