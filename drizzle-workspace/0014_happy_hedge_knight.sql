CREATE TABLE `job_digests` (
	`id` text PRIMARY KEY NOT NULL,
	`created_at` text NOT NULL,
	`items` text NOT NULL
);
--> statement-breakpoint
ALTER TABLE `job_settings` ADD `last_digest_at` text;