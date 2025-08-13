<template>
  <div class="type-selector-container">
    <label class="field-label-sm">Question Type:</label>

    <!-- Visual type indicators -->
    <div class="type-selector-grid">
      <div
        v-for="type in QUESTION_TYPES"
        :key="type.value"
        class="type-selector-option"
        :class="{ selected: modelValue === type.value }"
        @click="$emit('update:modelValue', type.value)"
      >
        <span class="type-selector-icon">{{ getTypeIcon(type.value) }}</span>
        <span class="type-selector-label">{{ type.label }}</span>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { QUESTION_TYPES } from "../types/question";
import type { Interaction } from "../types/question";

defineProps<{
  modelValue: Interaction["type"];
}>();

defineEmits<{
  "update:modelValue": [value: Interaction["type"]];
}>();

function getTypeIcon(type: Interaction["type"]): string {
  const icons = {
    multipleChoice: "○",
    fillInBlank: "□",
    categorization: "⊞",
    dragDrop: "≡",
  };
  return icons[type];
}
</script>

<script lang="ts">
export default {
  name: "QuestionTypeSelector",
};
</script>
