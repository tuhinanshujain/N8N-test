import { Injectable } from "@nestjs/common";
import { PermissionsGuard as RbacPermissionsGuard } from "./rbac/guards/permissions.guard";

@Injectable()
export class PermissionsGuard extends RbacPermissionsGuard {}
