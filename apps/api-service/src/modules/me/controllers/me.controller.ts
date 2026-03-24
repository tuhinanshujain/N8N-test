import { Controller, Get, UseGuards } from "@nestjs/common";
import { ApiBearerAuth, ApiTags } from "@nestjs/swagger";
import { CurrentUser } from "../../../common/auth/keycloak/current-user.decorator";
import { KeycloakUser } from "../../../common/auth/keycloak/types";
import { AdminGuard } from "../../admin/auth/guards/admin.guard";
import { MeContextService } from "../services/me-context.service";

@ApiTags("Me")
@ApiBearerAuth()
@Controller("me")
@UseGuards(AdminGuard)
export class MeController {
  constructor(private readonly meContextService: MeContextService) {}

  @Get("context")
  getContext(@CurrentUser() user: KeycloakUser) {
    return this.meContextService.getContext(user);
  }
}
