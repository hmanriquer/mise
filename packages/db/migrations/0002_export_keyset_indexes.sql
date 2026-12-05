DROP INDEX `expense_business_date_idx`;--> statement-breakpoint
CREATE INDEX `expense_business_date_id_idx` ON `expense` (`business_date`,`id`);--> statement-breakpoint
DROP INDEX `order_business_date_idx`;--> statement-breakpoint
CREATE INDEX `order_business_date_id_idx` ON `order` (`business_date`,`id`);