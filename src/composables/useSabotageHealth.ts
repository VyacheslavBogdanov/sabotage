import { computed, onMounted, readonly, ref } from 'vue'
import type { HealthResponse } from '~/utils/sabotageSchemas'

type HealthStatus = 'idle' | 'checking' | 'available' | 'unavailable'

const statusLabels: Record<HealthStatus, string> = {
  idle: 'Не проверялся',
  checking: 'Проверяем',
  available: 'Сервис доступен',
  unavailable: 'Сервис недоступен',
}

export function useSabotageHealth() {
  const api = useSabotageApi()
  const status = ref<HealthStatus>('idle')
  const response = ref<HealthResponse>()
  const checkedAt = ref<Date | null>(null)
  const errorMessage = ref('')

  const stateLabel = computed(() => statusLabels[status.value])
  const endpointLabel = 'GET /api/health'

  async function checkHealth() {
    status.value = 'checking'
    errorMessage.value = ''

    try {
      response.value = await api.getHealth()
      status.value = 'available'
    } catch (error) {
      response.value = undefined
      status.value = 'unavailable'
      errorMessage.value =
        error instanceof Error ? error.message : 'Не удалось проверить доступность сервиса'
    } finally {
      checkedAt.value = new Date()
    }
  }

  onMounted(() => {
    void checkHealth()
  })

  return {
    status: readonly(status),
    stateLabel,
    endpointLabel,
    response: readonly(response),
    checkedAt: readonly(checkedAt),
    errorMessage: readonly(errorMessage),
    checkHealth,
  }
}
