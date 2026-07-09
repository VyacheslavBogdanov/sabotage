<template>
  <section class="communication-log" aria-labelledby="communication-log-title">
    <div class="communication-log__header">
      <div>
        <p class="communication-log__eyebrow">Журнал</p>
        <h2 id="communication-log-title" class="communication-log__title">Лог общения</h2>
      </div>
      <span class="communication-log__badge">0 записей</span>
    </div>

    <div class="communication-log__empty">
      <span class="communication-log__empty-title">Запросы и ответы пока отсутствуют</span>
      <code class="communication-log__endpoint">POST /api/predict</code>
    </div>
  </section>
</template>
