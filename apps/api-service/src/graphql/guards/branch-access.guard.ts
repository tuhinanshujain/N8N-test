import { CanActivate, ExecutionContext, Injectable } from "@nestjs/common";
import { GqlExecutionContext } from "@nestjs/graphql";
import { BranchContextService } from "../context/branch-context.service";

@Injectable()
export class BranchAccessGuard implements CanActivate {
  constructor(private readonly branchContext: BranchContextService) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const gqlContext = GqlExecutionContext.create(context).getContext();
    const req = gqlContext?.req;
    await this.branchContext.resolveForRequest(req);
    return true;
  }
}
