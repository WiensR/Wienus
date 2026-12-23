CREATE TABLE `research_reports` (
	`id` text PRIMARY KEY NOT NULL,
	`question` text NOT NULL,
	`status` text NOT NULL,
	`report` text DEFAULT '' NOT NULL,
	`sources` text NOT NULL,
	`error` text,
	`created_at` text NOT NULL
);
