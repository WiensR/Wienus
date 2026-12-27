CREATE TABLE `discover_saved` (
  `id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
  `url` text NOT NULL,
  `title` text NOT NULL,
  `content` text NOT NULL,
  `thumbnail` text NOT NULL,
  `saved_at` text NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX `discover_saved_url_unique` ON `discover_saved` (`url`);
