import { z } from "zod";

const optionalString = z.preprocess(
  (value) => (typeof value === "string" && value.trim() === "" ? undefined : value),
  z.string().optional()
);

export const step4Schema = z
  .object({
    whatsappProvider: z.enum(["meta", "gupshup", "twilio", "none"]),
    whatsappPhoneNumberId: optionalString,
    whatsappAccessToken: optionalString,
    smtpHost: optionalString,
    smtpPort: z.preprocess(
      (value) => (value === "" || value === null || value === undefined ? undefined : Number(value)),
      z.number().optional()
    ),
    smtpUser: optionalString,
    smtpPassword: optionalString,
    paymentProvider: z.enum(["razorpay", "stripe", "none"]),
    paymentKeyId: optionalString,
    paymentKeySecret: optionalString,
  })
  .strict();

export type Step4Input = z.infer<typeof step4Schema>;
