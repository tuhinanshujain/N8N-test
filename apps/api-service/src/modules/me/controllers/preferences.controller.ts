import { Body, Controller, Get, Put, UseGuards } from "@nestjs/common";
import { ApiBearerAuth, ApiTags } from "@nestjs/swagger";
import { CurrentUser } from "../../../common/auth/keycloak/current-user.decorator";
import { KeycloakUser } from "../../../common/auth/keycloak/types";
import { ZodValidationPipe } from "../../../common/zod/zod-validation.pipe";
import { AdminGuard } from "../../admin/auth/guards/admin.guard";
import { updatePreferencesSchema, UpdatePreferencesInput } from "../dtos/update-preferences.schema";
import { PreferencesService } from "../services/preferences.service";

@ApiTags("Me")
@ApiBearerAuth()
@Controller("me/preferences")
@UseGuards(AdminGuard)
export class PreferencesController {
  constructor(private readonly preferencesService: PreferencesService) {}

  @Get()
  getPreferences(@CurrentUser() user: KeycloakUser) {
    return this.preferencesService.getPreferences(user);
  }

  @Put()
  updatePreferences(
    @CurrentUser() user: KeycloakUser,
    @Body(new ZodValidationPipe(updatePreferencesSchema)) body: UpdatePreferencesInput
  ) {
    return this.preferencesService.updatePreferences(user, body);
  }
}
