<script setup lang="ts">
const {
  frames,
  selectedCount,
  hasEnoughFrames,
  isPreparing,
  errorMessage,
  validationMessage,
  minFrameCount,
  selectFiles,
  clearFrames,
  setFrameState,
  resetFrameStates,
} = useSabotageFrames()

const {
  status: testStatus,
  sabotageDetected,
  sabotageCount,
  progressPercent,
  processedCount,
  totalCount,
  sentCount,
  responseCount,
  communicationLogEntries,
  errorMessage: testErrorMessage,
  startTest,
} = useSabotageTest({
  getFrames: () => frames.value,
  minFrameCount,
  setFrameState,
  resetFrameStates,
})

const displayedErrorMessage = computed(() => errorMessage.value || testErrorMessage.value)
</script>

<template>
  <main class="sabotage-page">
    <SabotagePageHeader :test-status="testStatus" :sabotage-detected="sabotageDetected" />

    <section class="sabotage-page__workspace" aria-label="Панель проверки">
      <div class="sabotage-page__main">
        <SabotageControlPanel
          :selected-count="selectedCount"
          :has-enough-frames="hasEnoughFrames"
          :is-preparing="isPreparing"
          :test-status="testStatus"
          :processed-count="processedCount"
          :error-message="displayedErrorMessage"
          :validation-message="validationMessage"
          @files-selected="selectFiles"
          @clear="clearFrames"
          @start="startTest"
        />
        <SabotageFrameFeed :frames="frames" />
      </div>

      <aside class="sabotage-page__aside" aria-label="Состояние проверки">
        <SabotageProgressPanel
          :progress-percent="progressPercent"
          :processed-count="processedCount"
          :total-count="totalCount"
          :sent-count="sentCount"
          :response-count="responseCount"
          :sabotage-count="sabotageCount"
        />
        <SabotageCommunicationLog :entries="communicationLogEntries" />
      </aside>
    </section>
  </main>
</template>
