import { applyDecorators, UseGuards } from "@nestjs/common";
import { BranchAccessGuard } from "../guards/branch-access.guard";

export const BranchScoped = () => applyDecorators(UseGuards(BranchAccessGuard));
