import { createDecipheriv, createCipheriv, randomBytes } from "crypto";
import { getEnv } from "../utils/env";

const KEY_LENGTH = 32;

const parseKey = () => {
  const raw = getEnv("ENCRYPTION_KEY");
  const normalized = raw.trim();

  const keyBuffer = /^[0-9a-fA-F]+$/.test(normalized)
    ? Buffer.from(normalized, "hex")
    : Buffer.from(normalized, "base64");

  if (keyBuffer.length !== KEY_LENGTH) {
    throw new Error("ENCRYPTION_KEY must be 32 bytes (hex or base64)");
  }

  return keyBuffer;
};

export class EncryptionService {
  private readonly key: Buffer;

  constructor() {
    this.key = parseKey();
  }

  encrypt(plainText: string): string {
    const iv = randomBytes(12);
    const cipher = createCipheriv("aes-256-gcm", this.key, iv);
    const encrypted = Buffer.concat([cipher.update(plainText, "utf8"), cipher.final()]);
    const authTag = cipher.getAuthTag();

    return [iv.toString("base64"), encrypted.toString("base64"), authTag.toString("base64")].join(":");
  }

  decrypt(payload: string): string {
    const [ivB64, cipherB64, tagB64] = payload.split(":");
    if (!ivB64 || !cipherB64 || !tagB64) {
      throw new Error("Invalid encrypted payload format");
    }

    const decipher = createDecipheriv(
      "aes-256-gcm",
      this.key,
      Buffer.from(ivB64, "base64")
    );
    decipher.setAuthTag(Buffer.from(tagB64, "base64"));

    const decrypted = Buffer.concat([
      decipher.update(Buffer.from(cipherB64, "base64")),
      decipher.final(),
    ]);

    return decrypted.toString("utf8");
  }

  encryptJson(payload: Record<string, unknown>): string {
    return this.encrypt(JSON.stringify(payload));
  }
}
