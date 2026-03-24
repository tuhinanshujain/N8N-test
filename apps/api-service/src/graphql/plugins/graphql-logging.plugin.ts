import { Injectable } from "@nestjs/common";
import { ApolloServerPlugin, BaseContext, GraphQLRequestListener } from "@apollo/server";

@Injectable()
export class GraphqlLoggingPlugin implements ApolloServerPlugin {
  async requestDidStart(requestContext: any): Promise<GraphQLRequestListener<BaseContext>> {
    const start = Date.now();
    return {
      async willSendResponse(ctx: any) {
        const duration = Date.now() - start;
        const operationName = ctx?.operationName || ctx?.request?.operationName || "anonymous";
        console.log(`[GraphQL] ${operationName} ${duration}ms`);
        if (ctx?.errors?.length) {
          console.error(
            `[GraphQL] ${operationName} errors:`,
            ctx.errors.map((error: any) => error.message)
          );
        }
      },
    };
  }
}
