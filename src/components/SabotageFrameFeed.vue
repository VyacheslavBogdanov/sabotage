<template>
  <section class="frame-feed" aria-labelledby="frame-feed-title">
    <div class="frame-feed__header">
      <div>
        <p class="frame-feed__eyebrow">Лента изображений</p>
        <h2 id="frame-feed-title" class="frame-feed__title">Отправленные кадры</h2>
      </div>
      <span class="frame-feed__counter">0 кадров</span>
    </div>

    <div class="frame-feed__empty">
      <div class="frame-feed__placeholder" aria-hidden="true"></div>
      <div class="frame-feed__empty-content">
        <strong class="frame-feed__empty-title">Кадры появятся после запуска теста</strong>
        <span class="frame-feed__empty-text">Здесь будут статусы «НОРМА» и «САБОТАЖ».</span>
      </div>
    </div>
  </section>
</template>
