<template>
  <div class="main-container">
    <div class="main-header">
      <h2 class="main-title">Question Item Editor</h2>
    </div>
    <div class="content-grid" :class="{ 'with-preview': showPreview }">
      <div class="content-column">
        <QuestionTypeSelector
          v-model="questionItem.interaction.type"
          @update:model-value="handleTypeChange"
        />
        <BasicInfoPanel
          v-model="questionItem.title"
          :errors="validationErrors"
        />
        <MultipleChoicePanel
          v-if="questionItem.interaction.type === 'multipleChoice'"
          v-model="questionItem.interaction"
          :errors="validationErrors"
          :sdk="sdk"
        />
        <div v-else class="empty-state">
          <h3 class="empty-state-title">
            {{ getQuestionTypeLabel() }} Configuration
          </h3>
          <p>
            Editor for {{ getQuestionTypeLabel() }} questions coming soon...
          </p>
        </div>
        <div v-if="validationErrors.length > 0" class="issues-container">
          <h4 class="issues-title">Issues to Fix:</h4>
          <ul class="m-0 pl-5">
            <li
              v-for="error in validationErrors"
              :key="error.field"
              class="mb-1"
              :class="{
                'text-red-700': error.severity === 'error',
                'text-yellow-800': error.severity === 'warning',
              }"
            >
              {{ error.message }}
            </li>
          </ul>
        </div>
      </div>
    </div>
    <details class="debug-section">
      <summary class="debug-summary">JSON Output (Debug)</summary>
      <pre class="debug-content">{{
        JSON.stringify(questionItem, null, 2)
      }}</pre>
    </details>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, watch } from "vue";
import type { FieldAppSDK } from "@contentful/app-sdk";
import { DEFAULT_QUESTION_ITEM, QUESTION_TYPES } from "../types/question";
import type { QuestionItem } from "../types/question";
import { validateQuestionItem, hasErrors } from "../utils/validation";
import QuestionTypeSelector from "./QuestionTypeSelector.vue";
import BasicInfoPanel from "./BasicInfoPanel.vue";
import MultipleChoicePanel from "./MultipleChoicePanel.vue";

const props = defineProps<{
  initialValue?: string;
  sdk?: FieldAppSDK;
}>();

const questionItem = ref<QuestionItem>(
  props.initialValue
    ? (() => {
        try {
          const parsed = JSON.parse(props.initialValue);
          return parsed;
        } catch (error) {
          return { ...DEFAULT_QUESTION_ITEM };
        }
      })()
    : (() => {
        return { ...DEFAULT_QUESTION_ITEM };
      })()
);

const showPreview = ref(true);
let updateTimeout: number | null = null;

// Create a complete, valid question item structure
function createValidQuestionItem(item: QuestionItem): QuestionItem {
  return {
    title: item.title || "",
    stimulus: item.stimulus || undefined,
    interaction: {
      type: item.interaction.type,
      prompt: item.interaction.prompt || "",
      options:
        item.interaction.type === "multipleChoice"
          ? item.interaction.options || []
          : undefined,
      scoringTemplate: item.interaction.scoringTemplate || "default",
    },
    rubric: item.rubric || undefined,
  };
}

function updateFieldValue(newQuestionItem: QuestionItem) {
  if (!props.sdk) return;

  if (updateTimeout) {
    clearTimeout(updateTimeout);
  }

  updateTimeout = setTimeout(() => {
    try {
      const validQuestionItem = createValidQuestionItem(newQuestionItem);
      const plainObject = JSON.parse(JSON.stringify(validQuestionItem));
      if (props.sdk) {
        props.sdk.field.setValue(plainObject);
      }
    } catch (error) {
      console.error("Failed to update field value:", error);
    }
  }, 200);
}

watch(
  questionItem,
  (newQuestionItem) => {
    updateFieldValue(newQuestionItem);
  },
  { deep: true }
);

watch(
  () => props.initialValue,
  (newInitialValue) => {
    if (newInitialValue) {
      try {
        const parsed = JSON.parse(newInitialValue);
        questionItem.value = parsed;
      } catch (error) {
        console.log("JsonEditor - failed to parse new initialValue:", error);
      }
    }
  },
  { immediate: false }
);

// Validation
const validationErrors = computed(() =>
  validateQuestionItem(questionItem.value)
);
const hasValidationErrors = computed(() => hasErrors(validationErrors.value));

function handleTypeChange(newType: QuestionItem["interaction"]["type"]) {
  questionItem.value.interaction = {
    type: newType,
    prompt: questionItem.value.interaction.prompt || "",
    options: newType === "multipleChoice" ? [] : undefined,
    scoringTemplate: "default",
  };
}

function getQuestionTypeLabel(): string {
  const type = QUESTION_TYPES.find(
    (t) => t.value === questionItem.value.interaction.type
  );
  return type?.label ?? "Unknown";
}

function saveQuestion() {
  if (!hasValidationErrors.value) {
    if (props.sdk) {
      props.sdk.notifier.success("Question saved successfully!");
    }
  } else {
    console.log("Cannot save - validation errors:", validationErrors.value);
    if (props.sdk) {
      props.sdk.notifier.error("Please fix validation errors before saving.");
    }
  }
}
</script>
