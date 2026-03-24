import { Injectable, NestInterceptor, ExecutionContext, CallHandler } from "@nestjs/common";
import { GqlExecutionContext } from "@nestjs/graphql";
import { Observable } from "rxjs";
import { RequestContextService } from "../context/request-context.service";

@Injectable()
export class RequestContextInterceptor implements NestInterceptor {
  constructor(private readonly requestContext: RequestContextService) {}

  intercept(context: ExecutionContext, next: CallHandler): Observable<any> {
    const contextType = context.getType<string>();
    const request =
      contextType === "graphql"
        ? GqlExecutionContext.create(context).getContext()?.req
        : context.switchToHttp().getRequest();

    // Extract user info from request (set by Keycloak guard)
    const user = request?.user;
    
    if (!user) {
      // No user context, proceed without audit
      return next.handle();
    }

    const headerTenant = request?.headers?.["x-tenant-id"];
    const tenantFromHeader =
      typeof headerTenant === "string"
        ? headerTenant.trim()
        : Array.isArray(headerTenant) && typeof headerTenant[0] === "string"
          ? headerTenant[0].trim()
          : "";
    const agencyId =
      user.agencyId ||
      user.tenantId ||
      request?.tenantId ||
      tenantFromHeader ||
      "system";
    const userRole = user.role || (Array.isArray(user.roles) ? user.roles[0] : undefined) || "UNKNOWN";
    const userId = user.sub || user.id || "system";

    // Run the request handler within the context
    return new Observable((subscriber) => {
      this.requestContext.run(
        {
          userId,
          agencyId,
          userRole,
          email: user.email,
        },
        () => {
          next.handle().subscribe({
            next: (value) => subscriber.next(value),
            error: (err) => subscriber.error(err),
            complete: () => subscriber.complete(),
          });
        }
      );
    });
  }
}
