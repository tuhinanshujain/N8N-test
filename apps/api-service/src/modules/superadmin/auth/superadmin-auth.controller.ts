import { Controller } from "@nestjs/common";
import { ApiTags } from "@nestjs/swagger";

@ApiTags("Superadmin Auth")
@Controller("superadmin/auth")
export class SuperadminAuthController {}
