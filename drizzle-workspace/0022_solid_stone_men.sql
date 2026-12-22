CREATE TABLE `companies` (
	`id` text PRIMARY KEY NOT NULL,
	`name` text NOT NULL,
	`summary` text NOT NULL,
	`sources` text NOT NULL,
	`fetched_at` text NOT NULL
);
