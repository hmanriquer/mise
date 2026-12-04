import type {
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
import { findStaleVariantIds, planVariantEdits } from "../helpers/plan-variant-edits"
import type { VariantEditRepository } from "../repositories/variant-edit-repository"
import type { EditClock, EditResult } from "../types/edit-result"
import type { CurrentVariant } from "../types/variant-edit"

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
  async function apply(
    current: readonly CurrentVariant[],
    edits: readonly VariantEdit[],
  ): Promise<EditResult<SavedVariants>> {
    const currentIds = new Set(current.map((variant) => variant.id))
    if (edits.some((edit) => !currentIds.has(edit.variantId))) {
      return notFound()
    }
    const staleIds = findStaleVariantIds(current, edits)
    if (staleIds.length > 0) {
      return stale(staleIds)
    }
    const { audits, ...plan } = planVariantEdits(current, edits)
    const editedAt = await editClock.now()
    await variants.write({
      ...plan,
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
    const result = await apply(await variants.readVariant(variantId), [edit])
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
      const result = await apply(await variants.readProductVariants(productId), request.variants)
      return result.outcome === EDIT_OUTCOME.saved ? saved({ variants: result.value }) : result
    },
  }
}

export type VariantEditService = ReturnType<typeof createVariantEditService>
