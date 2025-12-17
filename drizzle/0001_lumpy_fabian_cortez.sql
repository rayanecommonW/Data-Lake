CREATE TABLE `requests` (
	`id` int AUTO_INCREMENT NOT NULL,
	`requesterId` int NOT NULL,
	`title` varchar(255) NOT NULL,
	`description` text,
	`dataType` enum('video','photo','audio','text') NOT NULL,
	`quantityNeeded` int NOT NULL,
	`quantityFulfilled` int NOT NULL DEFAULT 0,
	`bountyPerItem` decimal(10,2) NOT NULL,
	`totalBounty` decimal(12,2) NOT NULL,
	`formatRequirements` text,
	`referenceExamples` text,
	`tags` text,
	`deadline` timestamp,
	`requestStatus` enum('open','in_progress','fulfilled','closed','cancelled') NOT NULL DEFAULT 'open',
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `requests_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `transactions` (
	`id` int AUTO_INCREMENT NOT NULL,
	`requestId` int NOT NULL,
	`uploadId` int,
	`requesterId` int NOT NULL,
	`fisherId` int NOT NULL,
	`grossAmount` decimal(10,2) NOT NULL,
	`commissionRate` decimal(5,4) NOT NULL DEFAULT '0.1000',
	`commissionAmount` decimal(10,2) NOT NULL,
	`netAmount` decimal(10,2) NOT NULL,
	`transactionStatus` enum('pending','completed','failed','refunded') NOT NULL DEFAULT 'pending',
	`processedAt` timestamp,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `transactions_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `uploads` (
	`id` int AUTO_INCREMENT NOT NULL,
	`requestId` int NOT NULL,
	`fisherId` int NOT NULL,
	`fileUrl` text NOT NULL,
	`fileKey` text NOT NULL,
	`fileName` varchar(255),
	`fileSize` int,
	`mimeType` varchar(128),
	`quantity` int NOT NULL DEFAULT 1,
	`notes` text,
	`uploadStatus` enum('pending','approved','rejected','revision_needed') NOT NULL DEFAULT 'pending',
	`reviewNotes` text,
	`reviewedAt` timestamp,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `uploads_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
ALTER TABLE `users` ADD `userType` enum('requester','fisher','both') DEFAULT 'both' NOT NULL;--> statement-breakpoint
ALTER TABLE `users` ADD `bio` text;--> statement-breakpoint
ALTER TABLE `users` ADD `avatarUrl` text;--> statement-breakpoint
ALTER TABLE `users` ADD `totalEarnings` decimal(12,2) DEFAULT '0.00';--> statement-breakpoint
ALTER TABLE `users` ADD `totalSpent` decimal(12,2) DEFAULT '0.00';--> statement-breakpoint
ALTER TABLE `users` ADD `verificationStatus` enum('pending','verified','rejected') DEFAULT 'pending';