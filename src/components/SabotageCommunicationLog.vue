<script setup lang="ts">
import { computed, ref } from 'vue'
import type { CommunicationLogEntry } from '~/utils/sabotageSchemas'

const props = defineProps<{
  entries: readonly CommunicationLogEntry[]
}>()

interface PayloadPreview {
  value: unknown
  truncated: boolean
}

const imagePreviewLength = 64
const textPreviewLength = 2000
const collectionPreviewLength = 50
const maxPreviewDepth = 6
const expandedEntryIds = ref<ReadonlySet<string>>(new Set())

const directionLabels: Record<CommunicationLogEntry['direction'], string> = {
  request: 'ЗАПРОС',
  response: 'ОТВЕТ',
  error: 'ОШИБКА',
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

function createPayloadPreview(value: unknown, key = '', depth = 0): PayloadPreview {
  if (typeof value === 'string') {
    const limit = key === 'image' ? imagePreviewLength : textPreviewLength

    if (value.length <= limit) {
      return { value, truncated: false }
    }

    return {
      value: `${value.slice(0, limit)}… [сокращено, всего ${value.length} символов]`,
      truncated: true,
    }
  }

  if (depth >= maxPreviewDepth && (Array.isArray(value) || isRecord(value))) {
    return { value: '[вложенная структура сокращена]', truncated: true }
  }

  if (Array.isArray(value)) {
    let truncated = value.length > collectionPreviewLength
    const preview = value.slice(0, collectionPreviewLength).map((item, index) => {
      const result = createPayloadPreview(item, String(index), depth + 1)
      truncated ||= result.truncated
      return result.value
    })

    if (value.length > collectionPreviewLength) {
      preview.push(`[ещё ${value.length - collectionPreviewLength} элементов]`)
    }

    return { value: preview, truncated }
  }

  if (isRecord(value)) {
    const entries = Object.entries(value)
    const preview: Record<string, unknown> = {}
    let truncated = entries.length > collectionPreviewLength

    for (const [entryKey, entryValue] of entries.slice(0, collectionPreviewLength)) {
      const result = createPayloadPreview(entryValue, entryKey, depth + 1)
      preview[entryKey] = result.value
      truncated ||= result.truncated
    }

    if (entries.length > collectionPreviewLength) {
      preview['…'] = `[ещё ${entries.length - collectionPreviewLength} полей]`
    }

    return { value: preview, truncated }
  }

  return { value, truncated: false }
}

function formatPayload(payload: unknown): string {
  try {
    return JSON.stringify(payload, null, 2) ?? String(payload)
  } catch {
    return String(payload)
  }
}

function formatTimestamp(timestamp: string): string {
  return new Date(timestamp).toLocaleTimeString('ru-RU', { hour12: false })
}

function formatEntryCount(count: number): string {
  const lastTwoDigits = count % 100
  const lastDigit = count % 10

  if (lastTwoDigits >= 11 && lastTwoDigits <= 14) {
    return `${count} записей`
  }

  if (lastDigit === 1) {
    return `${count} запись`
  }

  if (lastDigit >= 2 && lastDigit <= 4) {
    return `${count} записи`
  }

  return `${count} записей`
}

const displayEntries = computed(() =>
  props.entries.map((entry) => {
    const preview = createPayloadPreview(entry.payload)
    const payloadExpanded = expandedEntryIds.value.has(entry.id)

    return {
      ...entry,
      displayPayload: payloadExpanded ? entry.payload : preview.value,
      payloadExpanded,
      payloadTruncated: preview.truncated,
    }
  }),
)

function togglePayload(entryId: string) {
  const nextIds = new Set(expandedEntryIds.value)

  if (nextIds.has(entryId)) {
    nextIds.delete(entryId)
  } else {
    nextIds.add(entryId)
  }

  expandedEntryIds.value = nextIds
}
</script>

<template>
  <section class="communication-log" aria-labelledby="communication-log-title">
    <div class="communication-log__header">
      <div>
        <p class="communication-log__eyebrow">Журнал</p>
        <h2 id="communication-log-title" class="communication-log__title">Лог общения</h2>
      </div>
      <span class="communication-log__badge">{{ formatEntryCount(entries.length) }}</span>
    </div>

    <div v-if="entries.length === 0" class="communication-log__empty">
      <span class="communication-log__empty-title">Запросы и ответы пока отсутствуют</span>
      <code class="communication-log__endpoint">POST /api/predict</code>
    </div>

    <ol
      v-else
      class="communication-log__list"
      role="log"
      aria-label="Запросы и ответы сервиса"
      aria-live="polite"
      aria-relevant="additions"
    >
      <li
        v-for="entry in displayEntries"
        :key="entry.id"
        class="communication-log__entry"
        :class="`communication-log__entry--${entry.direction}`"
      >
        <div class="communication-log__entry-header">
          <span
            class="communication-log__direction"
            :class="`communication-log__direction--${entry.direction}`"
          >
            {{ directionLabels[entry.direction] }}
          </span>
          <code class="communication-log__entry-endpoint">{{ entry.endpoint }}</code>
          <time class="communication-log__time" :datetime="entry.timestamp">
            {{ formatTimestamp(entry.timestamp) }}
          </time>
        </div>

        <button
          v-if="entry.payloadTruncated"
          class="communication-log__payload-toggle"
          type="button"
          :aria-expanded="entry.payloadExpanded"
          @click="togglePayload(entry.id)"
        >
          {{ entry.payloadExpanded ? 'Скрыть полное тело' : 'Показать полное тело' }}
        </button>

        <pre class="communication-log__payload"><code>{{ formatPayload(entry.displayPayload) }}</code></pre>
      </li>
    </ol>
  </section>
</template>
