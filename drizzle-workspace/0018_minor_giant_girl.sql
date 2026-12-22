ALTER TABLE `vacancy_state` ADD `stage` text DEFAULT 'none' NOT NULL;--> statement-breakpoint
ALTER TABLE `vacancy_state` ADD `stage_at` text;--> statement-breakpoint
ALTER TABLE `vacancy_state` ADD `next_step_at` text;