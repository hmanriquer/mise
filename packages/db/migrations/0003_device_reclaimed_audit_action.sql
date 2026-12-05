PRAGMA foreign_keys=OFF;--> statement-breakpoint
CREATE TABLE `__new_audit_log` (
	`id` text PRIMARY KEY NOT NULL,
	`action` text NOT NULL,
	`entity_type` text,
	`entity_id` text,
	`details` text,
	`occurred_at` integer NOT NULL,
	CONSTRAINT "audit_log_action_check" CHECK("action" IN ('auth.bootstrap', 'auth.sign_in', 'auth.passkey_added', 'auth.passkey_renamed', 'auth.passkey_deleted', 'auth.password_changed', 'auth.sessions_revoked', 'order.void', 'sync.conflict', 'catalog.price_changed', 'catalog.cost_changed', 'expense.updated', 'expense.deleted', 'profile.updated', 'device.registered', 'device.updated', 'device.revoked', 'device.reclaimed')),
	CONSTRAINT "audit_log_details_check" CHECK("details" IS NULL OR (json_valid("details") AND json_type("details") = 'object'))
);
--> statement-breakpoint
INSERT INTO `__new_audit_log`("id", "action", "entity_type", "entity_id", "details", "occurred_at") SELECT "id", "action", "entity_type", "entity_id", "details", "occurred_at" FROM `audit_log`;--> statement-breakpoint
DROP TABLE `audit_log`;--> statement-breakpoint
ALTER TABLE `__new_audit_log` RENAME TO `audit_log`;--> statement-breakpoint
PRAGMA foreign_keys=ON;--> statement-breakpoint
CREATE INDEX `audit_log_occurred_at_idx` ON `audit_log` (`occurred_at`);