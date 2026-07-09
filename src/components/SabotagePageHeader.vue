<script setup lang="ts">
const {
  status: healthStatus,
  stateLabel: healthStateLabel,
  endpointLabel: healthEndpointLabel,
  errorMessage: healthErrorMessage,
  checkHealth,
} = useSabotageHealth()

const {
  status: configStatus,
  stateLabel: configStateLabel,
  versionLabel: configVersionLabel,
  endpointLabel: configEndpointLabel,
  errorMessage: configErrorMessage,
  loadConfig,
} = useSabotageConfig()
</script>

<template>
  <header class="sabotage-header">
    <div class="sabotage-header__content">
      <p class="sabotage-header__eyebrow">Проверка работоспособности</p>
      <h1 class="sabotage-header__title">ПМВ «Саботаж»</h1>
      <p class="sabotage-header__description">
        Тестовый экран для последовательной отправки кадров на стенд видеоаналитики.
      </p>
    </div>

    <div class="sabotage-header__status" aria-label="Общий статус проверки">
      <div class="sabotage-header__status-main">
        <span class="sabotage-header__status-label">Статус</span>
        <strong class="sabotage-header__status-value">Ожидание запуска</strong>
        <span class="sabotage-header__endpoint">/api/predict</span>
      </div>

      <div
        class="sabotage-header__health"
        aria-label="Индикатор запроса проверки доступности"
        aria-live="polite"
      >
        <span
          class="sabotage-header__health-dot"
          :class="`sabotage-header__health-dot--${healthStatus}`"
          aria-hidden="true"
        ></span>
        <span class="sabotage-header__health-content">
          <span class="sabotage-header__health-label">Health-check</span>
          <code class="sabotage-header__health-endpoint">{{ healthEndpointLabel }}</code>
        </span>
        <span
          class="sabotage-header__health-state"
          :title="healthErrorMessage || healthStateLabel"
        >
          {{ healthStateLabel }}
        </span>
        <button
          class="sabotage-header__health-action"
          type="button"
          :disabled="healthStatus === 'checking'"
          @click="checkHealth"
        >
          Проверить
        </button>
      </div>

      <div
        class="sabotage-header__config"
        aria-label="Индикатор загрузки конфигурации"
        aria-live="polite"
      >
        <span
          class="sabotage-header__config-dot"
          :class="`sabotage-header__config-dot--${configStatus}`"
          aria-hidden="true"
        ></span>
        <span class="sabotage-header__config-content">
          <span class="sabotage-header__config-label">Конфигурация</span>
          <code class="sabotage-header__config-endpoint">{{ configEndpointLabel }}</code>
        </span>
        <span
          class="sabotage-header__config-version"
          :title="configErrorMessage || configStateLabel"
        >
          Версия: {{ configVersionLabel }}
        </span>
        <button
          class="sabotage-header__config-action"
          type="button"
          :disabled="configStatus === 'checking'"
          @click="loadConfig"
        >
          Обновить
        </button>
      </div>
    </div>
  </header>
</template>
