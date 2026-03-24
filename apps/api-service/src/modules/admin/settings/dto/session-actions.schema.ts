import { z } from "zod";

const sessionActionBaseSchema = z
  .object({
    sessionId: z.string().optional(),
    userId: z.string().optional(),
    all: z.boolean().optional(),
  })
  .strict();

export const sessionActionSchema = sessionActionBaseSchema.superRefine((value, ctx) => {
  if (!value.all && !value.sessionId && !value.userId) {
    ctx.addIssue({
      code: "custom",
      message: "Provide sessionId, userId, or all=true",
    });
  }
});

export type SessionActionInput = z.infer<typeof sessionActionSchema>;
