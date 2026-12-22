CREATE TABLE `vacancies` (
	`id` text PRIMARY KEY NOT NULL,
	`title` text NOT NULL,
	`company` text NOT NULL,
	`url` text,
	`description` text,
	`salary_from` integer,
	`salary_to` integer,
	`match` integer,
	`trust` integer,
	`source` text NOT NULL,
	`published_at` text NOT NULL,
	`created_at` text NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX `vacancies_url_unique` ON `vacancies` (`url`);--> statement-breakpoint
CREATE INDEX `vacancies_published_at_idx` ON `vacancies` (`published_at`);--> statement-breakpoint
CREATE TABLE `vacancy_state` (
	`vacancy_id` text PRIMARY KEY NOT NULL,
	`read_at` text,
	`reaction` text DEFAULT 'none' NOT NULL,
	`updated_at` text NOT NULL,
	FOREIGN KEY (`vacancy_id`) REFERENCES `vacancies`(`id`) ON UPDATE no action ON DELETE cascade
);
