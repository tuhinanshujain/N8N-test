export const getEnv = (key: string, fallback?: string): string => {
  const value = process.env[key];
  if (value === undefined || value === "") {
    if (fallback !== undefined) {
      return fallback;
    }
    throw new Error(`Missing required env: ${key}`);
  }
  return value;
};

export const getOptionalEnv = (key: string): string | undefined => {
  const value = process.env[key];
  if (value === undefined || value === "") {
    return undefined;
  }
  return value;
};

export const parseNumber = (value: string, fallback: number): number => {
  const parsed = Number(value);
  return Number.isNaN(parsed) ? fallback : parsed;
};
