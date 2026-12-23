CREATE TABLE `company_leads` (
	`id` text PRIMARY KEY NOT NULL,
	`domain` text NOT NULL,
	`url` text NOT NULL,
	`title` text NOT NULL,
	`snippet` text DEFAULT '' NOT NULL,
	`query` text,
	`fit` integer,
	`fit_note` text,
	`created_at` text NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX `company_leads_domain_unique` ON `company_leads` (`domain`);