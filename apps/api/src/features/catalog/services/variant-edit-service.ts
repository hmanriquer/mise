import type {
  AcceptCostSuggestionsRequest,
  AcceptCostSuggestionsResponse,
  BulkVariantEditRequest,
  BulkVariantEditResponse,
  CatalogWriteResponse,
  UpdateVariantCostRequest,
  UpdateVariantPricesRequest,
  VariantEdit,
} from "@workspace/contracts"
import { buildAuditLogRow, type IdGenerator } from "../../shared"
import { EDIT_OUTCOME } from "../constants/catalog-edit"
import { nextVersion, notFound, saved, stale } from "../helpers/edit-results"
import { planSuggestedCosts } from "../helpers/plan-suggested-costs"
import { findStaleVariantIds, planVariantEdits } from "../helpers/plan-variant-edits"
import type { VariantEditRepository } from "../repositories/variant-edit-repository"
import type { EditClock, EditResult } from "../types/edit-result"
import type { CurrentVariant, VariantEditPlanner, VersionedEdit } from "../types/variant-edit"

type VariantEditDependencies = {
  variants: VariantEditRepository
  editClock: EditClock
  idGenerator: IdGenerator
}

type SavedVariants = CatalogWriteResponse[]

export function createVariantEditService({
  variants,
  editClock,
  idGenerator,
}: VariantEditDependencies) {
  // All or nothing: one missing variant or stale version, and nothing is written.
  async function apply<Edit extends VersionedEdit>(
    current: readonly CurrentVariant[],
    edits: readonly Edit[],
    plan: VariantEditPlanner<Edit>,
  ): Promise<EditResult<SavedVariants>> {
    const currentIds = new Set(current.map((variant) => variant.id))
    if (edits.some((edit) => !currentIds.has(edit.variantId))) {
      return notFound()
    }
    const staleIds = findStaleVariantIds(current, edits)
    if (staleIds.length > 0) {
      return stale(staleIds)
    }
    const { audits, ...writes } = plan(current, edits)
    const editedAt = await editClock.now()
    await variants.write({
      ...writes,
      editedAt,
      auditRows: audits.map((entry) =>
        buildAuditLogRow(entry, { id: idGenerator.next(), occurredAt: editedAt }),
      ),
    })
    return saved(edits.map((edit) => ({ id: edit.variantId, version: nextVersion(edit.version) })))
  }

  async function applyToOne(
    variantId: string,
    edit: VariantEdit,
  ): Promise<EditResult<CatalogWriteResponse>> {
    const result = await apply(await variants.readVariant(variantId), [edit], planVariantEdits)
    if (result.outcome !== EDIT_OUTCOME.saved) {
      return result
    }
    const [savedVariant] = result.value
    return savedVariant ? saved(savedVariant) : notFound<CatalogWriteResponse>()
  }

  return {
    // Setting the DiDi Food price confirms it, so it stops being a placeholder.
    updatePrices(variantId: string, request: UpdateVariantPricesRequest) {
      return applyToOne(variantId, { variantId, ...request })
    },

    // A number is a manual cost; NULL makes the cost unknown again.
    updateCost(variantId: string, request: UpdateVariantCostRequest) {
      return applyToOne(variantId, { variantId, ...request })
    },

    // A whole matrix (e.g. the 20 Banderilla variants) in one request and one db.batch().
    async bulkEdit(
      productId: string,
      request: BulkVariantEditRequest,
    ): Promise<EditResult<BulkVariantEditResponse>> {
      const current = await variants.readProductVariants(productId)
      const result = await apply(current, request.variants, planVariantEdits)
      return result.outcome === EDIT_OUTCOME.saved ? saved({ variants: result.value }) : result
    },

    // Suggested costs the owner selected (#18), across products, in one db.batch().
    async acceptSuggestedCosts(
      request: AcceptCostSuggestionsRequest,
    ): Promise<EditResult<AcceptCostSuggestionsResponse>> {
      const current = await variants.readVariantsByIds(request.items.map((item) => item.variantId))
      const result = await apply(current, request.items, planSuggestedCosts)
      return result.outcome === EDIT_OUTCOME.saved ? saved({ variants: result.value }) : result
    },
  }
}

export type VariantEditService = ReturnType<typeof createVariantEditService>
