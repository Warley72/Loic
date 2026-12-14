import {
  BadRequestException,
  StandardSchemaValidationPipe,
} from '@nestjs/common';

// Validates every parameter declared with a schema (`@Body({ schema })`),
// and answers 400 with the messages written in the schema, one per problem,
// so the web app can show them as they are.
export function createValidationPipe() {
  return new StandardSchemaValidationPipe({
    exceptionFactory: (issues) =>
      new BadRequestException(issues.map((issue) => issue.message)),
  });
}
