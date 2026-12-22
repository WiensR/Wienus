CREATE TABLE `market_snapshots` (
	`id` text PRIMARY KEY NOT NULL,
	`watch_id` text NOT NULL,
	`source` text NOT NULL,
	`total` integer NOT NULL,
	`day` text NOT NULL,
	FOREIGN KEY (`watch_id`) REFERENCES `market_watch`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE UNIQUE INDEX `market_snapshots_unique_idx` ON `market_snapshots` (`watch_id`,`source`,`day`);--> statement-breakpoint
CREATE TABLE `market_watch` (
	`id` text PRIMARY KEY NOT NULL,
	`label` text NOT NULL,
	`keyword` text NOT NULL,
	`created_at` text NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX `market_watch_keyword_idx` ON `market_watch` (`keyword`);