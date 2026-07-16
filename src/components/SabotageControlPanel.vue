<script setup lang="ts">
import type { SabotageTestStatus } from '~/utils/sabotageSchemas'

const props = defineProps<{
  selectedCount: number
  hasEnoughFrames: boolean
  isPreparing: boolean
  testStatus: SabotageTestStatus
  processedCount: number
  errorMessage: string
  validationMessage: string
}>()

const emit = defineEmits<{
  filesSelected: [files: File[]]
  clear: []
  start: []
}>()

const filesInput = ref<HTMLInputElement | null>(null)
const folderInput = ref<HTMLInputElement | null>(null)
const terminalRef = ref<HTMLElement | null>(null)
const terminalLines = ref<string[]>(['Ожидание выбора изображений'])
const isRunning = computed(() => props.testStatus === 'running')
const isBusy = computed(() => props.isPreparing || isRunning.value)

const statusLabel = computed(() => {
  if (props.isPreparing) {
    return 'Подготовка'
  }

  if (isRunning.value) {
    return `Кадр ${Math.min(props.processedCount + 1, props.selectedCount)}/${props.selectedCount}`
  }

  if (props.testStatus === 'completed') {
    return 'Завершено'
  }

  if (props.testStatus === 'failed') {
    return 'С ошибками'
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

function addTerminalLine(line: string) {
  if (terminalLines.value.at(-1) === line) {
    return
  }

  terminalLines.value = [...terminalLines.value, line]

  void nextTick(() => {
    const terminal = terminalRef.value

    if (terminal) {
      terminal.scrollTop = terminal.scrollHeight
    }
  })
}

watch(
  () => props.isPreparing,
  (isPreparing) => {
    if (isPreparing) {
      addTerminalLine('Подготавливаем изображения')
      return
    }

    if (props.selectedCount > 0) {
      addTerminalLine(`Подготовлено изображений: ${props.selectedCount}`)
    }
  },
)

watch(
  () => props.selectedCount,
  (selectedCount, previousCount) => {
    if (selectedCount === 0 && previousCount > 0) {
      addTerminalLine('Выбор изображений очищен')
    }
  },
)

watch(
  () => props.testStatus,
  (testStatus) => {
    if (testStatus === 'running') {
      addTerminalLine(`Запускаем тест: ${props.selectedCount} изображений`)
    } else if (testStatus === 'completed') {
      addTerminalLine(`Тест завершён: обработано ${props.processedCount} изображений`)
    } else if (testStatus === 'failed') {
      addTerminalLine('Тест завершён с ошибками')
    }
  },
)

watch(
  () => props.validationMessage,
  (message) => {
    if (message) {
      addTerminalLine(`Предупреждение: ${message}`)
    }
  },
)

watch(
  () => props.errorMessage,
  (message) => {
    if (message) {
      addTerminalLine(`Ошибка: ${message}`)
    }
  },
)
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
        :class="{
          'control-panel__badge--ready': hasEnoughFrames && testStatus !== 'failed',
          'control-panel__badge--running': testStatus === 'running',
          'control-panel__badge--failed': testStatus === 'failed',
        }"
      >
        {{ statusLabel }}
      </span>
    </div>

    <div
      ref="terminalRef"
      class="control-panel__terminal"
      :aria-busy="isBusy"
      aria-live="polite"
    >
      <div
        v-for="(line, index) in terminalLines"
        :key="`${index}-${line}`"
        class="control-panel__terminal-line"
      >
        <span class="control-panel__terminal-prompt">>_</span>
        <span>{{ line }}</span>
        <span
          v-if="isBusy && index === terminalLines.length - 1"
          class="control-panel__loader"
          aria-label="Загрузка"
        ></span>
      </div>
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
        :disabled="isBusy"
        @click="openFilesDialog"
      >
        Выбрать файлы
      </button>
      <button
        class="button button--secondary"
        type="button"
        :disabled="isBusy"
        @click="openFolderDialog"
      >
        Выбрать папку
      </button>
      <button
        class="button button--secondary"
        type="button"
        :disabled="selectedCount === 0 || isBusy"
        @click="emit('clear')"
      >
        Очистить
      </button>
      <button
        class="button button--primary"
        type="button"
        :disabled="!hasEnoughFrames || isBusy"
        @click="emit('start')"
      >
        {{ isRunning ? 'Тест выполняется' : 'Запустить тест' }}
      </button>
    </div>
  </section>
</template>
