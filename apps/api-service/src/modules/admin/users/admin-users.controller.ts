import { Controller } from "@nestjs/common";
import { ApiTags } from "@nestjs/swagger";

@ApiTags("Admin Users")
@Controller("admin/users")
export class AdminUsersController {}
