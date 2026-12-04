import type { BusinessProfile } from "@workspace/contracts"
import { and, BUSINESS_PROFILE_ID, businessProfile, type Database, eq } from "@workspace/db"
import { type AuditLogRow, insertAuditLogAfterChange } from "../../shared"
import type { ProfileChange } from "../types/profile-fields"

const VERSION_STEP = 1

const PROFILE_COLUMNS = {
  name: businessProfile.name,
  tagline: businessProfile.tagline,
  ticketHeader: businessProfile.ticketHeader,
  ticketFooter: businessProfile.ticketFooter,
  printCustomerTicket: businessProfile.printCustomerTicket,
  version: businessProfile.version,
  updatedAt: businessProfile.updatedAt,
}

export function createProfileRepository(db: Database) {
  return {
    async find(): Promise<BusinessProfile | undefined> {
      const [row] = await db
        .select(PROFILE_COLUMNS)
        .from(businessProfile)
        .where(eq(businessProfile.id, BUSINESS_PROFILE_ID))
      return row
    },

    // One batch guarded by the version: the change and its audit entry land together, or
    // neither does and undefined says another save won.
    async updateWithAudit(
      { expectedVersion, ...change }: ProfileChange,
      audit: AuditLogRow,
    ): Promise<BusinessProfile | undefined> {
      const [updated] = await db.batch([
        db
          .update(businessProfile)
          .set({ ...change, version: expectedVersion + VERSION_STEP })
          .where(
            and(
              eq(businessProfile.id, BUSINESS_PROFILE_ID),
              eq(businessProfile.version, expectedVersion),
            ),
          )
          .returning(PROFILE_COLUMNS),
        insertAuditLogAfterChange(db, audit),
      ])
      return updated[0]
    },
  }
}

export type ProfileRepository = ReturnType<typeof createProfileRepository>
