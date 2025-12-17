import { COOKIE_NAME } from "@shared/const";
import { getSessionCookieOptions } from "./_core/cookies";
import { systemRouter } from "./_core/systemRouter";
import { publicProcedure, protectedProcedure, router } from "./_core/trpc";
import { z } from "zod";
import {
  createRequest,
  getRequests,
  getRequestById,
  updateRequest,
  deleteRequest,
  createUpload,
  getUploads,
  getUploadById,
  updateUpload,
  createTransaction,
  getTransactions,
  getFisherStats,
  getRequesterStats,
  getUserById,
} from "./db";
import { uploadRouter } from "./uploadRouter";

// Commission rate (10%)
const COMMISSION_RATE = 0.10;

// Calculate transaction amounts
function calculateTransactionAmounts(grossAmount: number) {
  const commissionAmount = grossAmount * COMMISSION_RATE;
  const netAmount = grossAmount - commissionAmount;
  return {
    grossAmount: grossAmount.toFixed(2),
    commissionRate: COMMISSION_RATE.toFixed(4),
    commissionAmount: commissionAmount.toFixed(2),
    netAmount: netAmount.toFixed(2),
  };
}

export const appRouter = router({
  system: systemRouter,
  upload: uploadRouter,
  auth: router({
    me: publicProcedure.query(opts => opts.ctx.user),
    logout: publicProcedure.mutation(({ ctx }) => {
      const cookieOptions = getSessionCookieOptions(ctx.req);
      ctx.res.clearCookie(COOKIE_NAME, { ...cookieOptions, maxAge: -1 });
      return { success: true } as const;
    }),
  }),

  // ==================== REQUESTS ====================
  requests: router({
    list: publicProcedure
      .input(z.object({
        dataType: z.enum(["video", "photo", "audio", "text"]).optional(),
        status: z.enum(["open", "in_progress", "fulfilled", "closed", "cancelled"]).optional(),
        search: z.string().optional(),
        limit: z.number().optional(),
      }).optional())
      .query(async ({ input }) => {
        return getRequests({
          dataType: input?.dataType,
          status: input?.status,
          search: input?.search,
          limit: input?.limit,
        });
      }),

    myRequests: protectedProcedure
      .input(z.object({
        status: z.enum(["open", "in_progress", "fulfilled", "closed", "cancelled"]).optional(),
        limit: z.number().optional(),
      }).optional())
      .query(async ({ ctx, input }) => {
        return getRequests({
          requesterId: ctx.user.id,
          status: input?.status,
          limit: input?.limit,
        });
      }),

    getById: publicProcedure
      .input(z.object({ id: z.number() }))
      .query(async ({ input }) => {
        const request = await getRequestById(input.id);
        if (!request) return null;
        
        // Get requester info
        const requester = await getUserById(request.requesterId);
        return { ...request, requester };
      }),

    create: protectedProcedure
      .input(z.object({
        title: z.string().min(1).max(255),
        description: z.string().optional(),
        dataType: z.enum(["video", "photo", "audio", "text"]),
        quantityNeeded: z.number().min(1),
        bountyPerItem: z.string(),
        formatRequirements: z.string().optional(),
        referenceExamples: z.string().optional(), // JSON array of URLs
        tags: z.string().optional(), // JSON array of tags
        deadline: z.date().optional(),
      }))
      .mutation(async ({ ctx, input }) => {
        const bountyPerItem = parseFloat(input.bountyPerItem);
        const totalBounty = bountyPerItem * input.quantityNeeded;

        const id = await createRequest({
          requesterId: ctx.user.id,
          title: input.title,
          description: input.description,
          dataType: input.dataType,
          quantityNeeded: input.quantityNeeded,
          bountyPerItem: input.bountyPerItem,
          totalBounty: totalBounty.toFixed(2),
          formatRequirements: input.formatRequirements,
          referenceExamples: input.referenceExamples,
          tags: input.tags,
          deadline: input.deadline,
          status: "open",
        });

        return { id };
      }),

    update: protectedProcedure
      .input(z.object({
        id: z.number(),
        title: z.string().min(1).max(255).optional(),
        description: z.string().optional(),
        formatRequirements: z.string().optional(),
        tags: z.string().optional(),
        deadline: z.date().optional(),
        status: z.enum(["open", "in_progress", "fulfilled", "closed", "cancelled"]).optional(),
      }))
      .mutation(async ({ ctx, input }) => {
        const request = await getRequestById(input.id);
        if (!request || request.requesterId !== ctx.user.id) {
          throw new Error("Request not found or unauthorized");
        }

        const { id, ...data } = input;
        await updateRequest(id, data);
        return { success: true };
      }),

    delete: protectedProcedure
      .input(z.object({ id: z.number() }))
      .mutation(async ({ ctx, input }) => {
        const request = await getRequestById(input.id);
        if (!request || request.requesterId !== ctx.user.id) {
          throw new Error("Request not found or unauthorized");
        }

        await deleteRequest(input.id);
        return { success: true };
      }),
  }),

  // ==================== UPLOADS (CATCHES) ====================
  uploads: router({
    list: publicProcedure
      .input(z.object({
        requestId: z.number().optional(),
        status: z.enum(["pending", "approved", "rejected", "revision_needed"]).optional(),
        limit: z.number().optional(),
      }).optional())
      .query(async ({ input }) => {
        return getUploads({
          requestId: input?.requestId,
          status: input?.status,
          limit: input?.limit,
        });
      }),

    myCatches: protectedProcedure
      .input(z.object({
        status: z.enum(["pending", "approved", "rejected", "revision_needed"]).optional(),
        limit: z.number().optional(),
      }).optional())
      .query(async ({ ctx, input }) => {
        const uploads = await getUploads({
          fisherId: ctx.user.id,
          status: input?.status,
          limit: input?.limit,
        });

        // Get request info for each upload
        const uploadsWithRequests = await Promise.all(
          uploads.map(async (upload) => {
            const request = await getRequestById(upload.requestId);
            return { ...upload, request };
          })
        );

        return uploadsWithRequests;
      }),

    getById: publicProcedure
      .input(z.object({ id: z.number() }))
      .query(async ({ input }) => {
        return getUploadById(input.id);
      }),

    create: protectedProcedure
      .input(z.object({
        requestId: z.number(),
        fileUrl: z.string(),
        fileKey: z.string(),
        fileName: z.string().optional(),
        fileSize: z.number().optional(),
        mimeType: z.string().optional(),
        quantity: z.number().default(1),
        notes: z.string().optional(),
      }))
      .mutation(async ({ ctx, input }) => {
        const request = await getRequestById(input.requestId);
        if (!request || request.status !== "open") {
          throw new Error("Request not found or not accepting uploads");
        }

        const id = await createUpload({
          ...input,
          fisherId: ctx.user.id,
          status: "pending",
        });

        // Update request status if needed
        if (request.status === "open") {
          await updateRequest(input.requestId, { status: "in_progress" });
        }

        return { id };
      }),

    review: protectedProcedure
      .input(z.object({
        id: z.number(),
        status: z.enum(["approved", "rejected", "revision_needed"]),
        reviewNotes: z.string().optional(),
      }))
      .mutation(async ({ ctx, input }) => {
        const upload = await getUploadById(input.id);
        if (!upload) throw new Error("Upload not found");

        const request = await getRequestById(upload.requestId);
        if (!request || request.requesterId !== ctx.user.id) {
          throw new Error("Unauthorized to review this upload");
        }

        await updateUpload(input.id, {
          status: input.status,
          reviewNotes: input.reviewNotes,
          reviewedAt: new Date(),
        });

        // If approved, create transaction and update request progress
        if (input.status === "approved") {
          const bountyPerItem = parseFloat(request.bountyPerItem);
          const grossAmount = bountyPerItem * upload.quantity;
          const amounts = calculateTransactionAmounts(grossAmount);

          await createTransaction({
            requestId: request.id,
            uploadId: upload.id,
            requesterId: request.requesterId,
            fisherId: upload.fisherId,
            ...amounts,
            status: "completed",
            processedAt: new Date(),
          });

          // Update request fulfilled quantity
          const newFulfilled = request.quantityFulfilled + upload.quantity;
          const newStatus = newFulfilled >= request.quantityNeeded ? "fulfilled" : "in_progress";
          await updateRequest(request.id, {
            quantityFulfilled: newFulfilled,
            status: newStatus,
          });
        }

        return { success: true };
      }),
  }),

  // ==================== TRANSACTIONS ====================
  transactions: router({
    list: protectedProcedure
      .input(z.object({
        role: z.enum(["requester", "fisher"]).optional(),
        status: z.enum(["pending", "completed", "failed", "refunded"]).optional(),
        limit: z.number().optional(),
      }).optional())
      .query(async ({ ctx, input }) => {
        const filters: any = {
          status: input?.status,
          limit: input?.limit,
        };

        if (input?.role === "requester") {
          filters.requesterId = ctx.user.id;
        } else if (input?.role === "fisher") {
          filters.fisherId = ctx.user.id;
        } else {
          // Return both
          const asRequester = await getTransactions({ ...filters, requesterId: ctx.user.id });
          const asFisher = await getTransactions({ ...filters, fisherId: ctx.user.id });
          return [...asRequester, ...asFisher].sort((a, b) => 
            new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
          );
        }

        return getTransactions(filters);
      }),

    calculate: publicProcedure
      .input(z.object({
        grossAmount: z.number(),
      }))
      .query(({ input }) => {
        return calculateTransactionAmounts(input.grossAmount);
      }),
  }),

  // ==================== DASHBOARD ====================
  dashboard: router({
    fisherStats: protectedProcedure.query(async ({ ctx }) => {
      return getFisherStats(ctx.user.id);
    }),

    requesterStats: protectedProcedure.query(async ({ ctx }) => {
      return getRequesterStats(ctx.user.id);
    }),

    overview: protectedProcedure.query(async ({ ctx }) => {
      const [fisherStats, requesterStats] = await Promise.all([
        getFisherStats(ctx.user.id),
        getRequesterStats(ctx.user.id),
      ]);

      return {
        fisher: fisherStats,
        requester: requesterStats,
      };
    }),
  }),
});

export type AppRouter = typeof appRouter;
