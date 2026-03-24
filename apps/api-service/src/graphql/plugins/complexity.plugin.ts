import { Injectable } from "@nestjs/common";
import { ApolloServerPlugin, BaseContext, GraphQLRequestListener } from "@apollo/server";
import { GraphQLError } from "graphql";
import { getComplexity, simpleEstimator, fieldExtensionsEstimator } from "graphql-query-complexity";

@Injectable()
export class ComplexityPlugin implements ApolloServerPlugin {
  constructor(private readonly maxComplexity = 2000) {}

  async requestDidStart(): Promise<GraphQLRequestListener<BaseContext>> {
    return {
      async didResolveOperation(requestContext: any) {
        const { request, document, schema } = requestContext;
        if (!document || !schema) {
          return;
        }

        const complexity = getComplexity({
          schema,
          query: document,
          operationName: request.operationName,
          variables: request.variables,
          estimators: [fieldExtensionsEstimator(), simpleEstimator({ defaultComplexity: 1 })],
        });

        if (complexity > this.maxComplexity) {
          throw new GraphQLError(`Query is too complex: ${complexity}. Maximum allowed is ${this.maxComplexity}.`);
        }
      },
    };
  }
}
