import { Plugin } from '@nestjs/apollo';
import { GraphQLSchemaHost } from '@nestjs/graphql';
import { ApolloServerPlugin, GraphQLRequestListener } from '@apollo/server';
import { DocumentNode, FieldNode, FragmentDefinitionNode, SelectionNode } from 'graphql';

function calculateComplexity(
  selections: readonly SelectionNode[],
  fragments: Record<string, FragmentDefinitionNode>,
): number {
  let complexity = 0;

  for (const selection of selections) {
    if (selection.kind === 'Field') {
      complexity += calculateFieldComplexity(selection, fragments);
      continue;
    }

    if (selection.kind === 'InlineFragment') {
      complexity += calculateComplexity(selection.selectionSet.selections, fragments);
      continue;
    }

    const fragment = fragments[selection.name.value];
    if (fragment) {
      complexity += calculateComplexity(fragment.selectionSet.selections, fragments);
    }
  }

  return complexity;
}

function calculateFieldComplexity(
  field: FieldNode,
  fragments: Record<string, FragmentDefinitionNode>,
): number {
  if (field.name.value.startsWith('__')) {
    return 0;
  }

  const nestedComplexity = field.selectionSet
    ? calculateComplexity(field.selectionSet.selections, fragments)
    : 0;

  return 1 + nestedComplexity;
}

function getOperationComplexity(document: DocumentNode): number {
  const fragments = Object.fromEntries(
    document.definitions
      .filter((definition): definition is FragmentDefinitionNode => definition.kind === 'FragmentDefinition')
      .map((definition) => [definition.name.value, definition]),
  );

  return document.definitions.reduce((total, definition) => {
    if (definition.kind !== 'OperationDefinition') {
      return total;
    }

    return total + calculateComplexity(definition.selectionSet.selections, fragments);
  }, 0);
}

@Plugin()
export class ComplexityPlugin implements ApolloServerPlugin {
  constructor(private gqlSchemaHost: GraphQLSchemaHost) {}

  async requestDidStart(): Promise<GraphQLRequestListener<any>> {
    const maxComplexity = 50;
    const { schema } = this.gqlSchemaHost;

    return {
      async didResolveOperation({ request, document }) {
        const complexity = getOperationComplexity(document);
        if (complexity > maxComplexity) {
          throw new Error(`Query is too complex: ${complexity}. Maximum allowed complexity: ${maxComplexity}`);
        }
      },
    };
  }
}
