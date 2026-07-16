import { computed, onBeforeUnmount, readonly, ref, watch } from 'vue'
import type {
  SabotageFrame,
  SabotageFrameStatus,
  SabotageTestStatus,
} from '~/utils/sabotageSchemas'

interface SabotageTestOptions {
  getFrames: () => readonly SabotageFrame[]
  minFrameCount: number
  resetFrameStates: () => void
  setFrameState: (frameId: string, status: SabotageFrameStatus, requestId?: string) => void
}

const frameIntervalMs = 500

function createUuid(): string {
  if (globalThis.crypto?.randomUUID) {
    return globalThis.crypto.randomUUID()
  }

  const bytes = new Uint8Array(16)

  if (globalThis.crypto?.getRandomValues) {
    globalThis.crypto.getRandomValues(bytes)
  } else {
    for (let index = 0; index < bytes.length; index += 1) {
      bytes[index] = Math.floor(Math.random() * 256)
    }
  }

  bytes[6] = (bytes[6]! & 0x0f) | 0x40
  bytes[8] = (bytes[8]! & 0x3f) | 0x80

  const hex = Array.from(bytes, (byte) => byte.toString(16).padStart(2, '0')).join('')

  return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-${hex.slice(12, 16)}-${hex.slice(16, 20)}-${hex.slice(20)}`
}

function wait(delayMs: number): Promise<void> {
  return new Promise((resolve) => {
    setTimeout(resolve, delayMs)
  })
}

function getErrorMessage(error: unknown): string {
  return error instanceof Error ? error.message : 'Неизвестная ошибка сервиса'
}

export function useSabotageTest(options: SabotageTestOptions) {
  const api = useSabotageApi()
  const status = ref<SabotageTestStatus>('idle')
  const processedCount = ref(0)
  const totalCount = ref(0)
  const errorMessage = ref('')
  let activeController: AbortController | null = null

  const isRunning = computed(() => status.value === 'running')
  const canStart = computed(
    () => !isRunning.value && options.getFrames().length >= options.minFrameCount,
  )
  const sabotageDetected = computed(() =>
    options.getFrames().some((frame) => frame.status === 'sabotage'),
  )

  function syncWithFrames() {
    if (isRunning.value) {
      return
    }

    options.resetFrameStates()
    processedCount.value = 0
    totalCount.value = options.getFrames().length
    errorMessage.value = ''
    status.value = canStart.value ? 'ready' : 'idle'
  }

  async function waitForSendSlot(previousStartedAt: number | null) {
    if (previousStartedAt === null) {
      return
    }

    const remainingDelay = frameIntervalMs - (Date.now() - previousStartedAt)

    if (remainingDelay > 0) {
      await wait(remainingDelay)
    }
  }

  async function startTest() {
    if (!canStart.value) {
      return
    }

    const frames = [...options.getFrames()]
    const controller = new AbortController()
    const sourceId = createUuid()
    const failedFrames: string[] = []
    let previousStartedAt: number | null = null

    activeController = controller
    options.resetFrameStates()
    processedCount.value = 0
    totalCount.value = frames.length
    errorMessage.value = ''
    status.value = 'running'

    try {
      for (const frame of frames) {
        await waitForSendSlot(previousStartedAt)

        if (controller.signal.aborted) {
          return
        }

        const requestId = createUuid()
        previousStartedAt = Date.now()
        options.setFrameState(frame.id, 'sending', requestId)

        try {
          const response = await api.predict(
            {
              requestId,
              sourceId,
              image: frame.base64,
            },
            { signal: controller.signal },
          )

          if (response.requestId !== requestId) {
            throw new Error(`Ответ сервиса не соответствует запросу ${requestId}`)
          }

          options.setFrameState(frame.id, response.result === 1 ? 'sabotage' : 'normal', requestId)
        } catch (error) {
          if (controller.signal.aborted) {
            return
          }

          options.setFrameState(frame.id, 'error', requestId)
          failedFrames.push(`${frame.name}: ${getErrorMessage(error)}`)
        } finally {
          processedCount.value += 1
        }
      }

      if (failedFrames.length > 0) {
        status.value = 'failed'
        errorMessage.value = `Не удалось обработать кадров: ${failedFrames.length} из ${frames.length}. ${failedFrames[0]}`
      } else {
        status.value = 'completed'
      }
    } finally {
      if (activeController === controller) {
        activeController = null
      }
    }
  }

  watch(options.getFrames, syncWithFrames, { immediate: true })

  onBeforeUnmount(() => {
    activeController?.abort()
  })

  return {
    status: readonly(status),
    isRunning,
    canStart,
    sabotageDetected,
    processedCount: readonly(processedCount),
    totalCount: readonly(totalCount),
    errorMessage: readonly(errorMessage),
    startTest,
  }
}
