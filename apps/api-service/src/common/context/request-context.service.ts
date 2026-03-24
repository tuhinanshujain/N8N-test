import { Injectable } from "@nestjs/common";
import { AsyncLocalStorage } from "async_hooks";

export interface RequestContext {
  userId: string;
  agencyId: string;
  userRole: string;
  email?: string;
}

@Injectable()
export class RequestContextService {
  private readonly asyncLocalStorage = new AsyncLocalStorage<RequestContext>();

  run<T>(context: RequestContext, callback: () => T): T {
    return this.asyncLocalStorage.run(context, callback);
  }

  getContext(): RequestContext | undefined {
    return this.asyncLocalStorage.getStore();
  }

  getUserId(): string {
    const context = this.getContext();
    if (!context) {
      throw new Error("Request context not available");
    }
    return context.userId;
  }

  getAgencyId(): string {
    const context = this.getContext();
    if (!context) {
      throw new Error("Request context not available");
    }
    return context.agencyId;
  }
}
