export interface QuestionItem {
  title: string;
  stimulus?: Stimulus;
  interaction: Interaction;
  rubric?: Rubric;
}

export interface Stimulus {
  title?: string;
  text?: string;
  image?: string;
  imageLongDescription?: string;
}

export interface Interaction {
  type: "multipleChoice" | "fillInBlank" | "categorization" | "dragDrop";
  title?: string;
  prompt: string;
  options?: Option[];
  scoringTemplate?: string;
}

export interface Option {
  title?: string;
  answer: string;
  media?: string;
  correct: boolean;
  fixed: boolean;
}

export interface Rubric {
  title?: string;
  description?: string;
}

export interface ValidationError {
  field: string;
  message: string;
  severity: "error" | "warning";
}

// Default question structure
export const DEFAULT_QUESTION_ITEM: QuestionItem = {
  title: "",
  interaction: {
    type: "multipleChoice",
    prompt: "",
    options: [],
    scoringTemplate: "default",
  },
};

// Question types for selector
export const QUESTION_TYPES = [
  { value: "multipleChoice", label: "Multiple Choice" },
  { value: "fillInBlank", label: "Fill in the Blank" },
  { value: "categorization", label: "Categorization" },
  { value: "dragDrop", label: "Drag & Drop" },
] as const;
