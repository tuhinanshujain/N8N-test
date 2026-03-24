import { z } from "zod";

export const loginNotificationsSchema = z
  .object({
    enabled: z.boolean(),
  })
  .strict();

export type LoginNotificationsInput = z.infer<typeof loginNotificationsSchema>;
