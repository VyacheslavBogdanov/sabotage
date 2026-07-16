import { computed, onMounted, readonly, ref } from 'vue'
import type { ConfigResponse } from '~/utils/sabotageSchemas'

type ConfigStatus = 'idle' | 'checking' | 'available' | 'unavailable'

const statusLabels: Record<ConfigStatus, string> = {
  idle: 'Не загружен',
  checking: 'Загружаем',
  available: 'Конфиг загружен',
  unavailable: 'Конфиг недоступен',
}

export function useSabotageConfig() {
  const api = useSabotageApi()
  const status = ref<ConfigStatus>('idle')
  const response = ref<ConfigResponse>()
  const loadedAt = ref<Date | null>(null)
  const errorMessage = ref('')

  const stateLabel = computed(() => statusLabels[status.value])
  const versionLabel = computed(() => response.value?.service_version ?? 'не загружена')
  const endpointLabel = 'GET /api/config'

  async function loadConfig() {
    status.value = 'checking'
    errorMessage.value = ''

    try {
      response.value = await api.getConfig()
      status.value = 'available'
    } catch (error) {
      response.value = undefined
      status.value = 'unavailable'
      errorMessage.value =
        error instanceof Error ? error.message : 'Не удалось загрузить конфигурацию сервиса'
    } finally {
      loadedAt.value = new Date()
    }
  }

  onMounted(() => {
    void loadConfig()
  })

  return {
    status: readonly(status),
    stateLabel,
    versionLabel,
    endpointLabel,
    response: readonly(response),
    loadedAt: readonly(loadedAt),
    errorMessage: readonly(errorMessage),
    loadConfig,
  }
}
