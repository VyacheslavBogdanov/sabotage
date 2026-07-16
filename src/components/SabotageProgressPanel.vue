<script setup lang="ts">
defineProps<{
  progressPercent: number
  processedCount: number
  totalCount: number
  sentCount: number
  responseCount: number
  sabotageCount: number
}>()
</script>

<template>
  <section class="progress-panel" aria-labelledby="progress-panel-title">
    <div class="progress-panel__header">
      <p class="progress-panel__eyebrow">Ход проверки</p>
      <h2 id="progress-panel-title" class="progress-panel__title">Прогресс</h2>
    </div>

    <div
      class="progress-panel__meter"
      :style="{ '--progress-angle': `${progressPercent * 3.6}deg` }"
      role="progressbar"
      aria-label="Прогресс обработки кадров"
      aria-valuemin="0"
      aria-valuemax="100"
      :aria-valuenow="progressPercent"
      :aria-valuetext="`${processedCount} из ${totalCount} кадров, ${progressPercent}%`"
    >
      <span class="progress-panel__meter-value">{{ progressPercent }}%</span>
    </div>

    <p class="progress-panel__caption">Обработано {{ processedCount }} из {{ totalCount }}</p>

    <dl class="progress-panel__stats">
      <div class="progress-panel__stat">
        <dt class="progress-panel__stat-label">Отправлено</dt>
        <dd class="progress-panel__stat-value">{{ sentCount }}</dd>
      </div>
      <div class="progress-panel__stat">
        <dt class="progress-panel__stat-label">Ответов</dt>
        <dd class="progress-panel__stat-value">{{ responseCount }}</dd>
      </div>
      <div class="progress-panel__stat">
        <dt class="progress-panel__stat-label">Сработок</dt>
        <dd class="progress-panel__stat-value">{{ sabotageCount }}</dd>
      </div>
    </dl>
  </section>
</template>
