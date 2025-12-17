import { eq, and, like, desc, sql } from "drizzle-orm";
import { drizzle } from "drizzle-orm/mysql2";
import { InsertUser, users, requests, uploads, transactions, InsertRequest, InsertUpload, InsertTransaction } from "../drizzle/schema";
import { ENV } from './_core/env';

let _db: ReturnType<typeof drizzle> | null = null;

export async function getDb() {
  if (!_db && process.env.DATABASE_URL) {
    try {
      _db = drizzle(process.env.DATABASE_URL);
    } catch (error) {
      console.warn("[Database] Failed to connect:", error);
      _db = null;
    }
  }
  return _db;
}

// ==================== USER QUERIES ====================

export async function upsertUser(user: InsertUser): Promise<void> {
  if (!user.openId) {
    throw new Error("User openId is required for upsert");
  }

  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot upsert user: database not available");
    return;
  }

  try {
    const values: InsertUser = {
      openId: user.openId,
    };
    const updateSet: Record<string, unknown> = {};

    const textFields = ["name", "email", "loginMethod"] as const;
    type TextField = (typeof textFields)[number];

    const assignNullable = (field: TextField) => {
      const value = user[field];
      if (value === undefined) return;
      const normalized = value ?? null;
      values[field] = normalized;
      updateSet[field] = normalized;
    };

    textFields.forEach(assignNullable);

    if (user.lastSignedIn !== undefined) {
      values.lastSignedIn = user.lastSignedIn;
      updateSet.lastSignedIn = user.lastSignedIn;
    }
    if (user.role !== undefined) {
      values.role = user.role;
      updateSet.role = user.role;
    } else if (user.openId === ENV.ownerOpenId) {
      values.role = 'admin';
      updateSet.role = 'admin';
    }

    if (!values.lastSignedIn) {
      values.lastSignedIn = new Date();
    }

    if (Object.keys(updateSet).length === 0) {
      updateSet.lastSignedIn = new Date();
    }

    await db.insert(users).values(values).onDuplicateKeyUpdate({
      set: updateSet,
    });
  } catch (error) {
    console.error("[Database] Failed to upsert user:", error);
    throw error;
  }
}

export async function getUserByOpenId(openId: string) {
  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot get user: database not available");
    return undefined;
  }

  const result = await db.select().from(users).where(eq(users.openId, openId)).limit(1);
  return result.length > 0 ? result[0] : undefined;
}

export async function getUserById(id: number) {
  const db = await getDb();
  if (!db) return undefined;

  const result = await db.select().from(users).where(eq(users.id, id)).limit(1);
  return result.length > 0 ? result[0] : undefined;
}

export async function updateUserProfile(userId: number, data: { bio?: string; avatarUrl?: string; userType?: "requester" | "fisher" | "both" }) {
  const db = await getDb();
  if (!db) return;

  await db.update(users).set(data).where(eq(users.id, userId));
}

// ==================== REQUEST QUERIES ====================

export async function createRequest(data: InsertRequest) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  const result = await db.insert(requests).values(data);
  return result[0].insertId;
}

export async function getRequests(filters?: {
  dataType?: string;
  status?: string;
  search?: string;
  requesterId?: number;
  limit?: number;
}) {
  const db = await getDb();
  if (!db) return [];

  let query = db.select().from(requests);
  const conditions = [];

  if (filters?.dataType) {
    conditions.push(eq(requests.dataType, filters.dataType as any));
  }
  if (filters?.status) {
    conditions.push(eq(requests.status, filters.status as any));
  }
  if (filters?.requesterId) {
    conditions.push(eq(requests.requesterId, filters.requesterId));
  }
  if (filters?.search) {
    conditions.push(like(requests.title, `%${filters.search}%`));
  }

  if (conditions.length > 0) {
    query = query.where(and(...conditions)) as any;
  }

  const result = await query.orderBy(desc(requests.createdAt)).limit(filters?.limit || 50);
  return result;
}

export async function getRequestById(id: number) {
  const db = await getDb();
  if (!db) return undefined;

  const result = await db.select().from(requests).where(eq(requests.id, id)).limit(1);
  return result.length > 0 ? result[0] : undefined;
}

export async function updateRequest(id: number, data: Partial<InsertRequest>) {
  const db = await getDb();
  if (!db) return;

  await db.update(requests).set(data).where(eq(requests.id, id));
}

export async function deleteRequest(id: number) {
  const db = await getDb();
  if (!db) return;

  await db.delete(requests).where(eq(requests.id, id));
}

// ==================== UPLOAD QUERIES ====================

export async function createUpload(data: InsertUpload) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  const result = await db.insert(uploads).values(data);
  return result[0].insertId;
}

export async function getUploads(filters?: {
  requestId?: number;
  fisherId?: number;
  status?: string;
  limit?: number;
}) {
  const db = await getDb();
  if (!db) return [];

  let query = db.select().from(uploads);
  const conditions = [];

  if (filters?.requestId) {
    conditions.push(eq(uploads.requestId, filters.requestId));
  }
  if (filters?.fisherId) {
    conditions.push(eq(uploads.fisherId, filters.fisherId));
  }
  if (filters?.status) {
    conditions.push(eq(uploads.status, filters.status as any));
  }

  if (conditions.length > 0) {
    query = query.where(and(...conditions)) as any;
  }

  const result = await query.orderBy(desc(uploads.createdAt)).limit(filters?.limit || 50);
  return result;
}

export async function getUploadById(id: number) {
  const db = await getDb();
  if (!db) return undefined;

  const result = await db.select().from(uploads).where(eq(uploads.id, id)).limit(1);
  return result.length > 0 ? result[0] : undefined;
}

export async function updateUpload(id: number, data: Partial<InsertUpload>) {
  const db = await getDb();
  if (!db) return;

  await db.update(uploads).set(data).where(eq(uploads.id, id));
}

// ==================== TRANSACTION QUERIES ====================

export async function createTransaction(data: InsertTransaction) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  const result = await db.insert(transactions).values(data);
  return result[0].insertId;
}

export async function getTransactions(filters?: {
  requesterId?: number;
  fisherId?: number;
  requestId?: number;
  status?: string;
  limit?: number;
}) {
  const db = await getDb();
  if (!db) return [];

  let query = db.select().from(transactions);
  const conditions = [];

  if (filters?.requesterId) {
    conditions.push(eq(transactions.requesterId, filters.requesterId));
  }
  if (filters?.fisherId) {
    conditions.push(eq(transactions.fisherId, filters.fisherId));
  }
  if (filters?.requestId) {
    conditions.push(eq(transactions.requestId, filters.requestId));
  }
  if (filters?.status) {
    conditions.push(eq(transactions.status, filters.status as any));
  }

  if (conditions.length > 0) {
    query = query.where(and(...conditions)) as any;
  }

  const result = await query.orderBy(desc(transactions.createdAt)).limit(filters?.limit || 50);
  return result;
}

export async function getTransactionById(id: number) {
  const db = await getDb();
  if (!db) return undefined;

  const result = await db.select().from(transactions).where(eq(transactions.id, id)).limit(1);
  return result.length > 0 ? result[0] : undefined;
}

export async function updateTransaction(id: number, data: Partial<InsertTransaction>) {
  const db = await getDb();
  if (!db) return;

  await db.update(transactions).set(data).where(eq(transactions.id, id));
}

// ==================== AGGREGATION QUERIES ====================

export async function getFisherStats(fisherId: number) {
  const db = await getDb();
  if (!db) return { totalEarnings: 0, totalCatches: 0, pendingCatches: 0, approvedCatches: 0 };

  const uploadsResult = await db
    .select({
      total: sql<number>`COUNT(*)`,
      pending: sql<number>`SUM(CASE WHEN status = 'pending' THEN 1 ELSE 0 END)`,
      approved: sql<number>`SUM(CASE WHEN status = 'approved' THEN 1 ELSE 0 END)`,
    })
    .from(uploads)
    .where(eq(uploads.fisherId, fisherId));

  const earningsResult = await db
    .select({
      total: sql<string>`COALESCE(SUM(netAmount), 0)`,
    })
    .from(transactions)
    .where(and(eq(transactions.fisherId, fisherId), eq(transactions.status, "completed")));

  return {
    totalEarnings: parseFloat(earningsResult[0]?.total || "0"),
    totalCatches: uploadsResult[0]?.total || 0,
    pendingCatches: uploadsResult[0]?.pending || 0,
    approvedCatches: uploadsResult[0]?.approved || 0,
  };
}

export async function getRequesterStats(requesterId: number) {
  const db = await getDb();
  if (!db) return { totalSpent: 0, activeRequests: 0, completedRequests: 0 };

  const requestsResult = await db
    .select({
      total: sql<number>`COUNT(*)`,
      active: sql<number>`SUM(CASE WHEN status IN ('open', 'in_progress') THEN 1 ELSE 0 END)`,
      completed: sql<number>`SUM(CASE WHEN status = 'fulfilled' THEN 1 ELSE 0 END)`,
    })
    .from(requests)
    .where(eq(requests.requesterId, requesterId));

  const spentResult = await db
    .select({
      total: sql<string>`COALESCE(SUM(grossAmount), 0)`,
    })
    .from(transactions)
    .where(and(eq(transactions.requesterId, requesterId), eq(transactions.status, "completed")));

  return {
    totalSpent: parseFloat(spentResult[0]?.total || "0"),
    activeRequests: requestsResult[0]?.active || 0,
    completedRequests: requestsResult[0]?.completed || 0,
  };
}
