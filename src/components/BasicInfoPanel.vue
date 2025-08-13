<template>
  <div class="panel">
    <div class="panel-header">
      <h3 class="panel-title-gray">Basic Information</h3>
    </div>

    <div class="form-field">
      <label for="question-title" class="field-label">Question Title:</label>
      <input
        id="question-title"
        :value="modelValue"
        @input="updateValue"
        type="text"
        class="text-input"
        :class="{ error: hasError }"
        placeholder="Enter a descriptive title for your question"
      />
      <div v-if="!hasError && modelValue" class="validation-success">
        ✓ Valid title entered
      </div>
      <div v-if="hasError" class="validation-error">
        {{ errorMessage }}
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from "vue";

const props = defineProps<{
  modelValue: string;
  errors?: Array<{ field: string; message: string }>;
}>();

const emit = defineEmits<{
  "update:modelValue": [value: string];
}>();

const hasError = computed(() => {
  return props.errors?.some((error) => error.field === "title") ?? false;
});

const errorMessage = computed(() => {
  return props.errors?.find((error) => error.field === "title")?.message ?? "";
});

function updateValue(event: Event) {
  const target = event.target as HTMLInputElement;
  emit("update:modelValue", target.value);
}
</script>
