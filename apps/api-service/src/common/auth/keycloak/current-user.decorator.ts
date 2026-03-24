import { createParamDecorator, ExecutionContext } from "@nestjs/common";
import { KeycloakUser } from "./types";

export const CurrentUser = createParamDecorator(
  (_: unknown, ctx: ExecutionContext): KeycloakUser | undefined => {
    const request = ctx.switchToHttp().getRequest();
    return request.user;
  }
);
