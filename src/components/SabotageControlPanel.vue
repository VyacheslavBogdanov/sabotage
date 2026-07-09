<template>
  <section class="control-panel" aria-labelledby="control-panel-title">
    <div class="control-panel__header">
      <div>
        <p class="control-panel__eyebrow">Данные теста</p>
        <h2 id="control-panel-title" class="control-panel__title">Выбор изображений</h2>
      </div>
      <span class="control-panel__badge">Мин. 7 кадров</span>
    </div>

    <div class="control-panel__dropzone">
      <span class="control-panel__dropzone-label">Папка с изображениями не выбрана</span>
      <span class="control-panel__dropzone-meta">Поддерживаемые кадры будут добавлены на следующих этапах</span>
    </div>

    <div class="control-panel__actions">
      <button class="button button--secondary" type="button" disabled>Выбрать папку</button>
      <button class="button button--primary" type="button" disabled>Запустить тест</button>
    </div>
  </section>
</template>
