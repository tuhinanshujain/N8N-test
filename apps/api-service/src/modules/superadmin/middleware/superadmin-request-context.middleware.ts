import { Injectable, NestMiddleware } from "@nestjs/common";
import { randomUUID } from "crypto";

@Injectable()
export class SuperadminRequestContextMiddleware implements NestMiddleware {
  use(req: any, _res: any, next: () => void) {
    req.context = {
      requestId: randomUUID(),
    };
    next();
  }
}
