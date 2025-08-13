<template>
  <div class="panel-lg">
    <div class="panel-header">
      <h3 class="panel-title">Question Preview</h3>
    </div>

    <div class="preview-container">
      <!-- Question Title -->
      <div v-if="questionItem.title" class="question-title">
        {{ questionItem.title }}
      </div>

      <!-- Stimulus -->
      <div v-if="questionItem.stimulus" class="stimulus-section">
        <h4 v-if="questionItem.stimulus.title" class="stimulus-title">
          {{ questionItem.stimulus.title }}
        </h4>
        <p v-if="questionItem.stimulus.text" class="stimulus-text">
          {{ questionItem.stimulus.text }}
        </p>
      </div>

      <!-- Question Prompt -->
      <div class="question-prompt-container">
        <p class="question-prompt">
          {{ questionItem.interaction.prompt || "Question prompt..." }}
        </p>
      </div>

      <!-- Multiple Choice Options -->
      <div
        v-if="questionItem.interaction.type === 'multipleChoice'"
        class="options-list"
      >
        <div
          v-for="(option, index) in questionItem.interaction.options || []"
          :key="index"
          class="option-preview-item"
          :class="{ correct: option.correct }"
        >
          <span class="option-letter">
            {{ String.fromCharCode(65 + index) }}
          </span>
          <span class="option-text">
            {{ option.answer || `Option ${index + 1}` }}
          </span>
          <span v-if="option.correct" class="correct-indicator">✓</span>
        </div>
      </div>

      <!-- Other question types -->
      <div v-else class="other-type-preview">
        {{ getQuestionTypeLabel() }} preview coming soon...
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { QUESTION_TYPES, type QuestionItem } from "../types/question";

const props = defineProps<{
  questionItem: QuestionItem;
}>();

function getQuestionTypeLabel(): string {
  const type = QUESTION_TYPES.find(
    (t) => t.value === props.questionItem.interaction.type
  );
  return type?.label ?? "Unknown";
}
</script>
