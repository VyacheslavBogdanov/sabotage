<template>
  <main class="sabotage-page">
    <SabotagePageHeader />

    <section class="sabotage-page__workspace" aria-label="Панель проверки">
      <div class="sabotage-page__main">
        <SabotageControlPanel />
        <SabotageFrameFeed />
      </div>

      <aside class="sabotage-page__aside" aria-label="Состояние проверки">
        <SabotageProgressPanel />
        <SabotageCommunicationLog />
      </aside>
    </section>
  </main>
</template>
