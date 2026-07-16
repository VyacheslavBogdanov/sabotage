<script setup lang="ts">
import type { SabotageFrame } from '~/utils/sabotageSchemas'

defineProps<{
  frames: readonly SabotageFrame[]
}>()

const statusLabels: Record<SabotageFrame['status'], string> = {
  pending: 'ГОТОВ',
  sending: 'ОТПРАВКА',
  normal: 'НОРМА',
  sabotage: 'САБОТАЖ!',
  error: 'ОШИБКА',
}

function formatFileSize(size: number): string {
  if (size < 1024) {
    return `${size} Б`
  }

  if (size < 1024 * 1024) {
    return `${(size / 1024).toFixed(1)} КБ`
  }

  return `${(size / 1024 / 1024).toFixed(1)} МБ`
}
</script>

<template>
  <section class="frame-feed" aria-labelledby="frame-feed-title">
    <div class="frame-feed__header">
      <div>
        <p class="frame-feed__eyebrow">Лента изображений</p>
        <h2 id="frame-feed-title" class="frame-feed__title">Кадры проверки</h2>
      </div>
      <span class="frame-feed__counter">{{ frames.length }} кадров</span>
    </div>

    <div v-if="frames.length === 0" class="frame-feed__empty">
      <div class="frame-feed__placeholder" aria-hidden="true"></div>
      <div class="frame-feed__empty-content">
        <strong class="frame-feed__empty-title">Кадры не выбраны</strong>
        <span class="frame-feed__empty-text">После выбора здесь появится подготовленная лента.</span>
      </div>
    </div>

    <ul v-else class="frame-feed__list" aria-label="Кадры проверки">
      <li
        v-for="(frame, index) in frames"
        :key="frame.id"
        class="frame-feed__item"
        :class="{ 'frame-feed__item--sabotage': frame.status === 'sabotage' }"
      >
        <img class="frame-feed__preview" :src="frame.previewUrl" :alt="frame.name" />
        <div class="frame-feed__item-body">
          <span class="frame-feed__item-index">#{{ index + 1 }}</span>
          <strong class="frame-feed__item-name" :title="frame.relativePath">{{ frame.name }}</strong>
          <span class="frame-feed__item-meta">{{ formatFileSize(frame.size) }}</span>
        </div>
        <span
          class="frame-feed__status"
          :class="`frame-feed__status--${frame.status}`"
          aria-live="polite"
        >
          {{ statusLabels[frame.status] }}
        </span>
      </li>
    </ul>
  </section>
</template>
