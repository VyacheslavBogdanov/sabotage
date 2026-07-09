<script setup lang="ts">
const props = defineProps<{
  selectedCount: number
  hasEnoughFrames: boolean
  isPreparing: boolean
  errorMessage: string
  validationMessage: string
  selectionSummary: string
}>()

const emit = defineEmits<{
  filesSelected: [files: File[]]
  clear: []
}>()

const filesInput = ref<HTMLInputElement | null>(null)
const folderInput = ref<HTMLInputElement | null>(null)

const statusLabel = computed(() => {
  if (props.isPreparing) {
    return 'Подготовка'
  }

  if (props.hasEnoughFrames) {
    return 'Готово'
  }

  return 'Мин. 7 кадров'
})

function openFilesDialog() {
  filesInput.value?.click()
}

function openFolderDialog() {
  folderInput.value?.click()
}

function handleFileChange(event: Event) {
  const input = event.target as HTMLInputElement
  const files = Array.from(input.files ?? [])

  input.value = ''

  if (files.length > 0) {
    emit('filesSelected', files)
  }
}
</script>

<template>
  <section class="control-panel" aria-labelledby="control-panel-title">
    <div class="control-panel__header">
      <div>
        <p class="control-panel__eyebrow">Данные теста</p>
        <h2 id="control-panel-title" class="control-panel__title">Выбор изображений</h2>
      </div>
      <span
        class="control-panel__badge"
        :class="{ 'control-panel__badge--ready': hasEnoughFrames }"
      >
        {{ statusLabel }}
      </span>
    </div>

    <div
      class="control-panel__dropzone"
      :class="{ 'control-panel__dropzone--ready': selectedCount > 0 }"
    >
      <span class="control-panel__dropzone-label">
        <span>{{ selectionSummary }}</span>
        <span v-if="isPreparing" class="control-panel__loader" aria-label="Загрузка"></span>
      </span>
    </div>

    <p v-if="validationMessage" class="control-panel__message control-panel__message--warning">
      {{ validationMessage }}
    </p>
    <p v-else-if="errorMessage" class="control-panel__message control-panel__message--error">
      {{ errorMessage }}
    </p>

    <div class="control-panel__actions">
      <input
        ref="filesInput"
        class="control-panel__input"
        type="file"
        accept="image/*"
        multiple
        @change="handleFileChange"
      />
      <input
        ref="folderInput"
        class="control-panel__input"
        type="file"
        accept="image/*"
        multiple
        webkitdirectory
        @change="handleFileChange"
      />
      <button
        class="button button--secondary"
        type="button"
        :disabled="isPreparing"
        @click="openFilesDialog"
      >
        Выбрать файлы
      </button>
      <button
        class="button button--secondary"
        type="button"
        :disabled="isPreparing"
        @click="openFolderDialog"
      >
        Выбрать папку
      </button>
      <button
        class="button button--secondary"
        type="button"
        :disabled="selectedCount === 0 || isPreparing"
        @click="emit('clear')"
      >
        Очистить
      </button>
      <button class="button button--primary" type="button" disabled>Запустить тест</button>
    </div>
  </section>
</template>
