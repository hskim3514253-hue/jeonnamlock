CREATE TABLE `assistant_usage` (
	`period` text PRIMARY KEY NOT NULL,
	`requests` integer DEFAULT 0 NOT NULL,
	`input_tokens` integer DEFAULT 0 NOT NULL,
	`output_tokens` integer DEFAULT 0 NOT NULL,
	`blocked` integer DEFAULT 0 NOT NULL
);
--> statement-breakpoint
CREATE TABLE `assistant_state` (
	`key` text PRIMARY KEY NOT NULL,
	`value` text NOT NULL
);
