CREATE TABLE `job_profile` (
	`id` integer PRIMARY KEY NOT NULL,
	`resume` text NOT NULL,
	`skills` text NOT NULL,
	`salary_from` integer,
	`formats` text NOT NULL,
	`notes` text NOT NULL,
	`updated_at` text NOT NULL
);
