import type { ValidationErrorItem } from "@/shared/api/http-client";

export class MockNotFoundError extends Error {
  constructor(message = "Заявка не найдена") {
    super(message);
    this.name = "MockNotFoundError";
  }
}

export class MockValidationError extends Error {
  readonly errors: ValidationErrorItem[];

  constructor(errors: ValidationErrorItem[], message = "Запрос содержит некорректные поля.") {
    super(message);
    this.name = "MockValidationError";
    this.errors = errors;
  }
}
