<template>
  <JsonEditor :initial-value="fieldValue" :sdk="sdk" />
</template>

<script setup lang="ts">
import { ref, onMounted } from "vue";
import type { FieldAppSDK } from "@contentful/app-sdk";
import JsonEditor from "../components/JsonEditor.vue";

const props = defineProps<{ sdk: FieldAppSDK }>();

const fieldValue = ref<string>("");

function initializeFieldValue() {
  const currentValue = props.sdk.field.getValue();
  if (currentValue) {
    if (typeof currentValue === "string") {
      fieldValue.value = currentValue;
    } else {
      fieldValue.value = JSON.stringify(currentValue, null, 2);
    }
  } else {
    fieldValue.value = "";
  }
}

onMounted(async () => {
  initializeFieldValue();
  props.sdk.window.startAutoResizer();
});
</script>
