CREATE TABLE `vacancy_events` (
	`id` text PRIMARY KEY NOT NULL,
	`vacancy_id` text NOT NULL,
	`stage` text NOT NULL,
	`created_at` text NOT NULL,
	FOREIGN KEY (`vacancy_id`) REFERENCES `vacancies`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE INDEX `vacancy_events_vacancy_idx` ON `vacancy_events` (`vacancy_id`);