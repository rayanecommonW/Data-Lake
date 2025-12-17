import { int, mysqlEnum, mysqlTable, text, timestamp, varchar, decimal, boolean } from "drizzle-orm/mysql-core";

/**
 * Core user table backing auth flow.
 * Extended with role for Requester/Fisher distinction.
 */
export const users = mysqlTable("users", {
  id: int("id").autoincrement().primaryKey(),
  openId: varchar("openId", { length: 64 }).notNull().unique(),
  name: text("name"),
  email: varchar("email", { length: 320 }),
  loginMethod: varchar("loginMethod", { length: 64 }),
  role: mysqlEnum("role", ["user", "admin"]).default("user").notNull(),
  userType: mysqlEnum("userType", ["requester", "fisher", "both"]).default("both").notNull(),
  bio: text("bio"),
  avatarUrl: text("avatarUrl"),
  totalEarnings: decimal("totalEarnings", { precision: 12, scale: 2 }).default("0.00"),
  totalSpent: decimal("totalSpent", { precision: 12, scale: 2 }).default("0.00"),
  verificationStatus: mysqlEnum("verificationStatus", ["pending", "verified", "rejected"]).default("pending"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
  lastSignedIn: timestamp("lastSignedIn").defaultNow().notNull(),
});

export type User = typeof users.$inferSelect;
export type InsertUser = typeof users.$inferInsert;

/**
 * Data type categories for requests
 */
export const dataTypes = mysqlEnum("dataType", ["video", "photo", "audio", "text"]);

/**
 * Request status enum
 */
export const requestStatus = mysqlEnum("requestStatus", ["open", "in_progress", "fulfilled", "closed", "cancelled"]);

/**
 * Requests table - "Wanted Posters" / "Fish" that Requesters create
 */
export const requests = mysqlTable("requests", {
  id: int("id").autoincrement().primaryKey(),
  requesterId: int("requesterId").notNull(),
  title: varchar("title", { length: 255 }).notNull(),
  description: text("description"),
  dataType: mysqlEnum("dataType", ["video", "photo", "audio", "text"]).notNull(),
  quantityNeeded: int("quantityNeeded").notNull(),
  quantityFulfilled: int("quantityFulfilled").default(0).notNull(),
  bountyPerItem: decimal("bountyPerItem", { precision: 10, scale: 2 }).notNull(),
  totalBounty: decimal("totalBounty", { precision: 12, scale: 2 }).notNull(),
  formatRequirements: text("formatRequirements"),
  referenceExamples: text("referenceExamples"), // JSON array of S3 URLs
  tags: text("tags"), // JSON array of tags
  deadline: timestamp("deadline"),
  status: mysqlEnum("requestStatus", ["open", "in_progress", "fulfilled", "closed", "cancelled"]).default("open").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type Request = typeof requests.$inferSelect;
export type InsertRequest = typeof requests.$inferInsert;

/**
 * Upload status enum
 */
export const uploadStatus = mysqlEnum("uploadStatus", ["pending", "approved", "rejected", "revision_needed"]);

/**
 * Uploads table - "Catches" that Fishers submit
 */
export const uploads = mysqlTable("uploads", {
  id: int("id").autoincrement().primaryKey(),
  requestId: int("requestId").notNull(),
  fisherId: int("fisherId").notNull(),
  fileUrl: text("fileUrl").notNull(),
  fileKey: text("fileKey").notNull(),
  fileName: varchar("fileName", { length: 255 }),
  fileSize: int("fileSize"),
  mimeType: varchar("mimeType", { length: 128 }),
  quantity: int("quantity").default(1).notNull(),
  notes: text("notes"),
  status: mysqlEnum("uploadStatus", ["pending", "approved", "rejected", "revision_needed"]).default("pending").notNull(),
  reviewNotes: text("reviewNotes"),
  reviewedAt: timestamp("reviewedAt"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type Upload = typeof uploads.$inferSelect;
export type InsertUpload = typeof uploads.$inferInsert;

/**
 * Transaction status enum
 */
export const transactionStatus = mysqlEnum("transactionStatus", ["pending", "completed", "failed", "refunded"]);

/**
 * Transactions table - tracks payments between Requesters and Fishers
 */
export const transactions = mysqlTable("transactions", {
  id: int("id").autoincrement().primaryKey(),
  requestId: int("requestId").notNull(),
  uploadId: int("uploadId"),
  requesterId: int("requesterId").notNull(),
  fisherId: int("fisherId").notNull(),
  grossAmount: decimal("grossAmount", { precision: 10, scale: 2 }).notNull(),
  commissionRate: decimal("commissionRate", { precision: 5, scale: 4 }).default("0.1000").notNull(), // 10%
  commissionAmount: decimal("commissionAmount", { precision: 10, scale: 2 }).notNull(),
  netAmount: decimal("netAmount", { precision: 10, scale: 2 }).notNull(), // Fisher payout
  status: mysqlEnum("transactionStatus", ["pending", "completed", "failed", "refunded"]).default("pending").notNull(),
  processedAt: timestamp("processedAt"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type Transaction = typeof transactions.$inferSelect;
export type InsertTransaction = typeof transactions.$inferInsert;
