import type { QuestionItem, ValidationError } from "../types/question";

export function validateQuestionItem(item: QuestionItem): ValidationError[] {
  const errors: ValidationError[] = [];

  // Validate title
  if (!item.title.trim()) {
    errors.push({
      field: "title",
      message: "Question title is required",
      severity: "error",
    });
  }

  // Validate interaction
  if (!item.interaction.prompt.trim()) {
    errors.push({
      field: "interaction.prompt",
      message: "Question prompt is required",
      severity: "error",
    });
  }

  // Validate options for multiple choice
  if (item.interaction.type === "multipleChoice") {
    const options = item.interaction.options || [];

    if (options.length < 2) {
      errors.push({
        field: "interaction.options",
        message: "At least 2 options are required for multiple choice",
        severity: "error",
      });
    }

    const correctOptions = options.filter((option) => option.correct);
    if (correctOptions.length === 0) {
      errors.push({
        field: "interaction.options",
        message: "At least one correct answer must be selected",
        severity: "error",
      });
    } else if (correctOptions.length > 1) {
      errors.push({
        field: "interaction.options",
        message: "Only one correct answer is allowed for multiple choice",
        severity: "warning",
      });
    }

    // Validate individual options
    options.forEach((option, index) => {
      if (!option.answer.trim()) {
        errors.push({
          field: `interaction.options.${index}.answer`,
          message: `Option ${index + 1} text is required`,
          severity: "error",
        });
      }
    });
  }

  return errors;
}

export function hasErrors(errors: ValidationError[]): boolean {
  return errors.some((error) => error.severity === "error");
}

export function getErrorsForField(
  errors: ValidationError[],
  field: string
): ValidationError[] {
  return errors.filter((error) => error.field === field);
}
