<template>
  <section class="progress-panel" aria-labelledby="progress-panel-title">
    <div class="progress-panel__header">
      <p class="progress-panel__eyebrow">Ход проверки</p>
      <h2 id="progress-panel-title" class="progress-panel__title">Прогресс</h2>
    </div>

    <div class="progress-panel__meter" aria-label="Прогресс отправки кадров">
      <span class="progress-panel__meter-value">0%</span>
    </div>

    <dl class="progress-panel__stats">
      <div class="progress-panel__stat">
        <dt class="progress-panel__stat-label">Отправлено</dt>
        <dd class="progress-panel__stat-value">0</dd>
      </div>
      <div class="progress-panel__stat">
        <dt class="progress-panel__stat-label">Ответов</dt>
        <dd class="progress-panel__stat-value">0</dd>
      </div>
      <div class="progress-panel__stat">
        <dt class="progress-panel__stat-label">Сработок</dt>
        <dd class="progress-panel__stat-value">0</dd>
      </div>
    </dl>
  </section>
</template>
