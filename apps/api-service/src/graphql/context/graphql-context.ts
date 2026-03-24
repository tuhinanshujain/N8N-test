import { Request, Response } from "express";

export type GraphqlContext = {
  req: Request & { user?: any; tenantId?: string; branchId?: string; context?: any };
  res?: Response;
};

export const buildGraphqlContext = ({ req, res }: { req: Request; res: Response }): GraphqlContext => {
  const url = req?.originalUrl || req?.url || "";
  console.log(`[GraphQL HIT] ${req.method} ${url}`);
  return { req, res };
};
