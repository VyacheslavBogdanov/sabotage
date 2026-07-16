import { readonly, ref } from 'vue'
import type {
  CommunicationLogDirection,
  CommunicationLogEntry,
} from '~/utils/sabotageSchemas'

const predictEndpoint = 'POST /api/predict'

export function useSabotageCommunicationLog() {
  const entries = ref<CommunicationLogEntry[]>([])

  function addEntry(direction: CommunicationLogDirection, correlationId: string, payload: unknown) {
    entries.value.push({
      id: `${correlationId}-${direction}-${Date.now()}-${entries.value.length}`,
      direction,
      endpoint: predictEndpoint,
      timestamp: new Date().toISOString(),
      payload,
    })
  }

  function clearEntries() {
    entries.value = []
  }

  return {
    entries: readonly(entries),
    addEntry,
    clearEntries,
  }
}
