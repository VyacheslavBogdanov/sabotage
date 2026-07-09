<script setup lang="ts">
const {
  frames,
  selectedCount,
  hasEnoughFrames,
  isPreparing,
  errorMessage,
  validationMessage,
  selectionSummary,
  selectFiles,
  clearFrames,
} = useSabotageFrames()
</script>

<template>
  <main class="sabotage-page">
    <SabotagePageHeader />

    <section class="sabotage-page__workspace" aria-label="Панель проверки">
      <div class="sabotage-page__main">
        <SabotageControlPanel
          :selected-count="selectedCount"
          :has-enough-frames="hasEnoughFrames"
          :is-preparing="isPreparing"
          :error-message="errorMessage"
          :validation-message="validationMessage"
          :selection-summary="selectionSummary"
          @files-selected="selectFiles"
          @clear="clearFrames"
        />
        <SabotageFrameFeed :frames="frames" />
      </div>

      <aside class="sabotage-page__aside" aria-label="Состояние проверки">
        <SabotageProgressPanel />
        <SabotageCommunicationLog />
      </aside>
    </section>
  </main>
</template>
