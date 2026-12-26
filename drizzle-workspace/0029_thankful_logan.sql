CREATE TABLE `glossary_terms` (
	`id` text PRIMARY KEY NOT NULL,
	`term` text NOT NULL,
	`definition` text NOT NULL,
	`created_at` text NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX `glossary_terms_term_unique` ON `glossary_terms` (`term`);--> statement-breakpoint
ALTER TABLE `research_reports` ADD `terms` text DEFAULT '[]' NOT NULL;