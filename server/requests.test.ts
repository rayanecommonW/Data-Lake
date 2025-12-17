import { describe, expect, it } from "vitest";
import { appRouter } from "./routers";
import type { TrpcContext } from "./_core/context";

type AuthenticatedUser = NonNullable<TrpcContext["user"]>;

function createAuthContext(userId: number = 1): { ctx: TrpcContext; clearedCookies: any[] } {
  const clearedCookies: any[] = [];

  const user: AuthenticatedUser = {
    id: userId,
    openId: `user-${userId}`,
    email: `user${userId}@example.com`,
    name: `Test User ${userId}`,
    loginMethod: "manus",
    role: "user",
    userType: "both",
    bio: null,
    avatarUrl: null,
    totalEarnings: "0.00",
    totalSpent: "0.00",
    verificationStatus: "pending",
    createdAt: new Date(),
    updatedAt: new Date(),
    lastSignedIn: new Date(),
  };

  const ctx: TrpcContext = {
    user,
    req: {
      protocol: "https",
      headers: {},
    } as TrpcContext["req"],
    res: {
      clearCookie: (name: string, options: Record<string, unknown>) => {
        clearedCookies.push({ name, options });
      },
    } as TrpcContext["res"],
  };

  return { ctx, clearedCookies };
}

function createPublicContext(): TrpcContext {
  return {
    user: null,
    req: {
      protocol: "https",
      headers: {},
    } as TrpcContext["req"],
    res: {
      clearCookie: () => {},
    } as TrpcContext["res"],
  };
}

describe("Transaction calculation", () => {
  it("calculates commission correctly at 10%", async () => {
    const ctx = createPublicContext();
    const caller = appRouter.createCaller(ctx);

    const result = await caller.transactions.calculate({ grossAmount: 100 });

    expect(result.grossAmount).toBe("100.00");
    expect(result.commissionRate).toBe("0.1000");
    expect(result.commissionAmount).toBe("10.00");
    expect(result.netAmount).toBe("90.00");
  });

  it("handles decimal amounts correctly", async () => {
    const ctx = createPublicContext();
    const caller = appRouter.createCaller(ctx);

    const result = await caller.transactions.calculate({ grossAmount: 50.75 });

    expect(result.grossAmount).toBe("50.75");
    expect(result.commissionAmount).toBe("5.08"); // 10% of 50.75 rounded
    expect(result.netAmount).toBe("45.67"); // 50.75 - 5.08
  });

  it("handles small amounts", async () => {
    const ctx = createPublicContext();
    const caller = appRouter.createCaller(ctx);

    const result = await caller.transactions.calculate({ grossAmount: 0.50 });

    expect(result.grossAmount).toBe("0.50");
    expect(result.commissionAmount).toBe("0.05");
    expect(result.netAmount).toBe("0.45");
  });
});

describe("Auth procedures", () => {
  it("returns user for authenticated context", async () => {
    const { ctx } = createAuthContext(1);
    const caller = appRouter.createCaller(ctx);

    const result = await caller.auth.me();

    expect(result).not.toBeNull();
    expect(result?.id).toBe(1);
    expect(result?.email).toBe("user1@example.com");
  });

  it("returns null for unauthenticated context", async () => {
    const ctx = createPublicContext();
    const caller = appRouter.createCaller(ctx);

    const result = await caller.auth.me();

    expect(result).toBeNull();
  });

  it("logout clears session cookie", async () => {
    const { ctx, clearedCookies } = createAuthContext(1);
    const caller = appRouter.createCaller(ctx);

    const result = await caller.auth.logout();

    expect(result).toEqual({ success: true });
    expect(clearedCookies).toHaveLength(1);
    expect(clearedCookies[0]?.options).toMatchObject({ maxAge: -1 });
  });
});

describe("Request list filtering", () => {
  it("accepts valid data type filter", async () => {
    const ctx = createPublicContext();
    const caller = appRouter.createCaller(ctx);

    // This should not throw - validates input schema
    const result = await caller.requests.list({ dataType: "video" });
    expect(Array.isArray(result)).toBe(true);
  });

  it("accepts valid status filter", async () => {
    const ctx = createPublicContext();
    const caller = appRouter.createCaller(ctx);

    const result = await caller.requests.list({ status: "open" });
    expect(Array.isArray(result)).toBe(true);
  });

  it("accepts search query", async () => {
    const ctx = createPublicContext();
    const caller = appRouter.createCaller(ctx);

    const result = await caller.requests.list({ search: "dancing" });
    expect(Array.isArray(result)).toBe(true);
  });

  it("accepts combined filters", async () => {
    const ctx = createPublicContext();
    const caller = appRouter.createCaller(ctx);

    const result = await caller.requests.list({
      dataType: "photo",
      status: "open",
      search: "people",
      limit: 10,
    });
    expect(Array.isArray(result)).toBe(true);
  });
});
