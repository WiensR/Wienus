CREATE TABLE `notify_settings` (
	`id` integer PRIMARY KEY NOT NULL,
	`telegram_token` text,
	`telegram_chat_id` text,
	`last_job_notify_at` text,
	`last_due_notify_at` text
);
