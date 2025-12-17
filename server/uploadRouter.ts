import { z } from "zod";
import { protectedProcedure, router } from "./_core/trpc";
import { storagePut, storageGet } from "./storage";
import { nanoid } from "nanoid";

export const uploadRouter = router({
  // Get a presigned URL for uploading
  getUploadUrl: protectedProcedure
    .input(z.object({
      fileName: z.string(),
      contentType: z.string(),
      folder: z.enum(["uploads", "references"]).default("uploads"),
    }))
    .mutation(async ({ ctx, input }) => {
      const fileExtension = input.fileName.split(".").pop() || "";
      const uniqueId = nanoid(12);
      const fileKey = `${input.folder}/${ctx.user.id}/${uniqueId}.${fileExtension}`;

      // For direct upload, we return the key that will be used
      // The actual upload happens client-side or through a separate endpoint
      return {
        fileKey,
        fileName: input.fileName,
      };
    }),

  // Upload file content (for smaller files)
  uploadFile: protectedProcedure
    .input(z.object({
      fileKey: z.string(),
      content: z.string(), // Base64 encoded content
      contentType: z.string(),
    }))
    .mutation(async ({ input }) => {
      const buffer = Buffer.from(input.content, "base64");
      const result = await storagePut(input.fileKey, buffer, input.contentType);
      return result;
    }),

  // Get a signed URL for viewing a file
  getFileUrl: protectedProcedure
    .input(z.object({
      fileKey: z.string(),
    }))
    .query(async ({ input }) => {
      const result = await storageGet(input.fileKey);
      return result;
    }),
});

export type UploadRouter = typeof uploadRouter;
