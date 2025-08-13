<template>
  <div class="panel">
    <div class="panel-header">
      <h3 class="panel-title-gray">Question Options</h3>
    </div>

    <!-- Prompt -->
    <div class="form-field">
      <label for="question-prompt" class="field-label">Prompt:</label>
      <input
        id="question-prompt"
        :value="modelValue.prompt"
        @input="updatePrompt"
        type="text"
        class="text-input"
        placeholder="Enter the question prompt"
      />
    </div>

    <!-- Options -->
    <div class="form-field">
      <h4 class="panel-title-gray">Answer Options:</h4>

      <div
        v-for="(option, index) in modelValue.options || []"
        :key="index"
        class="option-item"
      >
        <div class="option-header">
          <span class="option-title">Option {{ index + 1 }}</span>
          <button
            type="button"
            class="btn-remove"
            @click="removeOption(index)"
            :title="`Remove option ${index + 1}`"
          >
            ×
          </button>
        </div>

        <div class="option-content">
          <div class="form-field">
            <label :for="`option-text-${index}`" class="field-label"
              >Text:</label
            >
            <input
              :id="`option-text-${index}`"
              :value="option.answer"
              @input="updateOptionAnswer(index, $event)"
              type="text"
              class="text-input"
              placeholder="Enter option text"
            />
          </div>

          <div class="option-settings">
            <label class="checkbox-field">
              <input
                type="checkbox"
                :checked="option.correct"
                @change="updateOptionCorrect(index, $event)"
                class="checkbox-input"
              />
              Correct Answer
            </label>
          </div>

          <!-- Media selection with asset functionality -->
          <div class="form-field">
            <label class="field-label">Media:</label>
            <div v-if="!option.media" class="asset-selection-actions">
              <button
                type="button"
                class="btn-secondary"
                @click="selectExistingAsset(index)"
                :disabled="!props.sdk"
                :title="
                  !props.sdk
                    ? 'SDK required for asset selection'
                    : 'Browse existing assets'
                "
              >
                📁 Select Existing
              </button>
              <button
                type="button"
                class="btn-secondary"
                @click="uploadNewAsset(index)"
                :disabled="!props.sdk"
                :title="
                  !props.sdk
                    ? 'SDK required for asset upload'
                    : 'Upload a new file'
                "
              >
                ⬆️ Upload New
              </button>
            </div>
            <div v-else class="asset-selected">
              <div class="asset-preview">
                <img
                  :src="getAssetThumbnail(option.media)"
                  :alt="getAssetTitle(option.media)"
                  class="asset-thumbnail"
                  @error="handleImageError($event)"
                />
                <span class="asset-title">{{
                  getAssetTitle(option.media)
                }}</span>
              </div>
              <div class="asset-actions">
                <button
                  type="button"
                  class="btn-secondary btn-small"
                  @click="selectExistingAsset(index)"
                  title="Change asset"
                >
                  🔄 Change
                </button>
                <button
                  type="button"
                  class="btn-remove"
                  @click="removeAsset(index)"
                  title="Remove asset"
                >
                  ×
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- Add option button -->
      <button type="button" class="btn-primary" @click="addOption">
        + Add Another Option
      </button>
    </div>

    <!-- Validation messages -->
    <div v-if="validationErrors.length > 0" class="validation-messages">
      <div
        v-for="error in validationErrors"
        :key="error.field"
        class="validation-error"
      >
        {{ error.message }}
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from "vue";
import type { FieldAppSDK } from "@contentful/app-sdk";
import type { Interaction, Option, ValidationError } from "../types/question";

const props = defineProps<{
  modelValue: Interaction;
  errors?: ValidationError[];
  sdk?: FieldAppSDK;
}>();

const emit = defineEmits<{
  "update:modelValue": [value: Interaction];
}>();

const validationErrors = computed(() => {
  return (
    props.errors?.filter((error) => error.field.startsWith("interaction")) ?? []
  );
});

function updatePrompt(event: Event) {
  const target = event.target as HTMLInputElement;
  const updated = { ...props.modelValue, prompt: target.value };
  emit("update:modelValue", updated);
}

function addOption() {
  const options = props.modelValue.options || [];
  const newOption: Option = {
    title: "",
    answer: "",
    media: "",
    correct: false,
    fixed: false,
  };
  const updated = {
    ...props.modelValue,
    options: [...options, newOption],
  };
  emit("update:modelValue", updated);
}

function removeOption(index: number) {
  const options = [...(props.modelValue.options || [])];
  options.splice(index, 1);
  const updated = { ...props.modelValue, options };
  emit("update:modelValue", updated);
}

function updateOptionAnswer(index: number, event: Event) {
  const target = event.target as HTMLInputElement;
  const options = [...(props.modelValue.options || [])];
  options[index] = { ...options[index], answer: target.value };
  const updated = { ...props.modelValue, options };
  emit("update:modelValue", updated);
}

function updateOptionCorrect(index: number, event: Event) {
  const target = event.target as HTMLInputElement;
  const options = [...(props.modelValue.options || [])];

  // For multiple choice, only one option can be correct
  if (target.checked) {
    options.forEach((option, i) => {
      options[i] = { ...option, correct: i === index };
    });
  } else {
    options[index] = { ...options[index], correct: false };
  }

  const updated = { ...props.modelValue, options };
  emit("update:modelValue", updated);
}

// Asset management functions
async function selectExistingAsset(index: number) {
  if (!props.sdk) {
    console.warn("SDK not available for asset selection");
    return;
  }

  try {
    const asset = await props.sdk.dialogs.selectSingleAsset({
      locale: props.sdk.locales.default,
    });

    if (asset) {
      const options = [...(props.modelValue.options || [])];
      options[index] = {
        ...options[index],
        media: (asset as { sys: { id: string } }).sys.id,
      };
      const updated = { ...props.modelValue, options };
      emit("update:modelValue", updated);
    }
  } catch (error) {
    console.error("Error selecting asset:", error);
  }
}

async function uploadNewAsset(index: number) {
  if (!props.sdk) {
    console.warn("SDK not available for asset upload");
    return;
  }

  try {
    // Create file input for upload
    const fileInput = document.createElement("input");
    fileInput.type = "file";
    fileInput.accept = "image/*,video/*,audio/*,.pdf,.doc,.docx,.txt";
    fileInput.style.display = "none";

    const handleFileSelect = async (event: Event) => {
      const target = event.target as HTMLInputElement;
      const file = target.files?.[0];

      if (!file || !props.sdk) return;

      try {
        console.log("Uploading file:", file.name);

        // Step 1: Create upload
        const upload = await props.sdk.cma.upload.create(
          { spaceId: props.sdk.ids.space },
          { file }
        );

        // Step 2: Create asset with the upload
        const asset = await props.sdk.cma.asset.create(
          { spaceId: props.sdk.ids.space },
          {
            fields: {
              title: {
                [props.sdk.locales.default]: file.name.replace(/\.[^/.]+$/, ""),
              },
              file: {
                [props.sdk.locales.default]: {
                  uploadFrom: {
                    sys: {
                      type: "Link",
                      linkType: "Upload",
                      id: upload.sys.id,
                    },
                  },
                  fileName: file.name,
                  contentType: file.type,
                },
              },
            },
          }
        );

        console.log("Asset created successfully");

        // Update the option with the new asset
        const options = [...(props.modelValue.options || [])];
        options[index] = {
          ...options[index],
          media: asset.sys.id,
        };
        const updated = { ...props.modelValue, options };
        emit("update:modelValue", updated);
      } catch (uploadError) {
        console.error("Error uploading file:", uploadError);
        alert(
          `Failed to upload file: ${
            uploadError instanceof Error ? uploadError.message : "Unknown error"
          }`
        );
      } finally {
        // Clean up
        document.body.removeChild(fileInput);
      }
    };

    fileInput.addEventListener("change", handleFileSelect);

    // Trigger file selection
    document.body.appendChild(fileInput);
    fileInput.click();
  } catch (error) {
    console.error("Error setting up file upload:", error);
  }
}

function removeAsset(index: number) {
  const options = [...(props.modelValue.options || [])];
  options[index] = { ...options[index], media: "" };
  const updated = { ...props.modelValue, options };
  emit("update:modelValue", updated);
}

function getAssetThumbnail(assetId: string): string {
  if (!assetId || !props.sdk) return "";

  // Use Contentful's Images API to generate a thumbnail
  return `https://images.ctfassets.net/${props.sdk.ids.space}/${assetId}?w=60&h=60&fit=thumb`;
}

function getAssetTitle(assetId: string): string {
  if (!assetId) return "";
  return `Asset ${assetId.substring(0, 8)}...`;
}

function handleImageError(event: Event) {
  const target = event.target as HTMLImageElement;
  // Set a fallback placeholder for broken/non-image assets
  target.src =
    "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='60' height='60' viewBox='0 0 24 24' fill='%23cbd5e1'%3E%3Cpath d='M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zM7 7h10v6l-2-2-2 2-2-2-2 2V7zm0 8v2h10v-2l-2-2-2 2-2-2-2 2z'/%3E%3C/svg%3E";
  target.alt = "Asset preview unavailable";
}
</script>
