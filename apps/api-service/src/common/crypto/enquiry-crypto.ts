import { createCipheriv, createDecipheriv, createHmac, randomBytes } from "crypto";
import { getEnv } from "../utils/env";

const AES_ALGORITHM = "aes-256-gcm";
const KEY_SIZE_BYTES = 32;
const IV_SIZE_BYTES = 12;
const AUTH_TAG_SIZE_BYTES = 16;

let enquiryAesKey: Buffer | null = null;
let enquiryHmacKey: Buffer | null = null;

const readBase64Key = (envKey: string): Buffer => {
  const raw = getEnv(envKey).trim();
  if (!raw) {
    throw new Error(`${envKey} is required`);
  }

  const key = Buffer.from(raw, "base64");
  if (key.length !== KEY_SIZE_BYTES) {
    throw new Error(`${envKey} must decode to exactly ${KEY_SIZE_BYTES} bytes`);
  }

  return key;
};

const getEnquiryAesKey = (): Buffer => {
  if (!enquiryAesKey) {
    enquiryAesKey = readBase64Key("ENQUIRY_AES_KEY_BASE64");
  }
  return enquiryAesKey;
};

const getEnquiryHmacKey = (): Buffer => {
  if (!enquiryHmacKey) {
    enquiryHmacKey = readBase64Key("ENQUIRY_HMAC_KEY_BASE64");
  }
  return enquiryHmacKey;
};

const decodePart = (value: string, name: string, expectedSize?: number): Buffer => {
  const decoded = Buffer.from(value, "base64");
  if (!decoded.length) {
    throw new Error(`Invalid ${name} in encrypted payload`);
  }
  if (expectedSize !== undefined && decoded.length !== expectedSize) {
    throw new Error(`Invalid ${name} length in encrypted payload`);
  }
  return decoded;
};

export const encryptString = (plain: string): string => {
  const iv = randomBytes(IV_SIZE_BYTES);
  const cipher = createCipheriv(AES_ALGORITHM, getEnquiryAesKey(), iv);
  const encrypted = Buffer.concat([cipher.update(plain, "utf8"), cipher.final()]);
  const authTag = cipher.getAuthTag();

  return `${iv.toString("base64")}.${authTag.toString("base64")}.${encrypted.toString("base64")}`;
};

export const decryptString = (payload: string): string => {
  const [ivB64, tagB64, cipherB64, extra] = payload.split(".");
  if (!ivB64 || !tagB64 || !cipherB64 || extra) {
    throw new Error("Invalid encrypted payload format. Expected ivB64.tagB64.cipherB64");
  }

  const iv = decodePart(ivB64, "iv", IV_SIZE_BYTES);
  const authTag = decodePart(tagB64, "auth tag", AUTH_TAG_SIZE_BYTES);
  const cipherText = decodePart(cipherB64, "cipher text");

  const decipher = createDecipheriv(AES_ALGORITHM, getEnquiryAesKey(), iv);
  decipher.setAuthTag(authTag);
  const decrypted = Buffer.concat([decipher.update(cipherText), decipher.final()]);

  return decrypted.toString("utf8");
};

export const normalizeEmail = (value: string): string => value.trim().toLowerCase();

export const normalizePhone = (value: string): string => {
  const trimmed = value.trim();
  if (!trimmed) {
    return "";
  }

  let normalized = trimmed.replace(/[^\d+]/g, "");
  if (normalized.startsWith("00")) {
    normalized = `+${normalized.slice(2)}`;
  }

  if (normalized.startsWith("+")) {
    return `+${normalized.slice(1).replace(/\D/g, "")}`;
  }

  return normalized.replace(/\D/g, "");
};

export const hmacHash = (value: string): string =>
  createHmac("sha256", getEnquiryHmacKey()).update(value, "utf8").digest("hex");
