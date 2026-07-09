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
      <span class="sabotage-header__status-label">Статус</span>
      <strong class="sabotage-header__status-value">Ожидание запуска</strong>
      <span class="sabotage-header__endpoint">/api/predict</span>
    </div>
  </header>
</template>
