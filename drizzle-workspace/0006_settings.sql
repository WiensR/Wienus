CREATE TABLE `job_settings` (
	`id` integer PRIMARY KEY NOT NULL,
	`auto_collect` integer DEFAULT false NOT NULL,
	`model` text,
	`last_run_at` text,
	`last_run_info` text
);
