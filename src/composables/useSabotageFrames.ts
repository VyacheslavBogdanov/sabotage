import { computed, onBeforeUnmount, readonly, ref } from 'vue'
import type { SabotageFrame, SabotageFrameStatus } from '~/utils/sabotageSchemas'

const minFrameCount = 7
const preparationDelayMs = 2000
const imageExtensionPattern = /\.(avif|bmp|gif|jpe?g|png|webp)$/i

function getRelativePath(file: File): string {
  return file.webkitRelativePath || file.name
}

function isImageFile(file: File): boolean {
  return file.type.startsWith('image/') || imageExtensionPattern.test(file.name)
}

function createFrameId(file: File, index: number): string {
  if (globalThis.crypto?.randomUUID) {
    return globalThis.crypto.randomUUID()
  }

  return `${Date.now()}-${index}-${file.name}`
}

function readFileAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()

    reader.addEventListener('load', () => {
      if (typeof reader.result === 'string') {
        resolve(reader.result)
        return
      }

      reject(new Error(`Не удалось прочитать файл ${file.name}`))
    })

    reader.addEventListener('error', () => {
      reject(new Error(`Не удалось прочитать файл ${file.name}`))
    })

    reader.readAsDataURL(file)
  })
}

function extractBase64(dataUrl: string): string {
  const separatorIndex = dataUrl.indexOf(',')

  if (separatorIndex === -1) {
    return dataUrl
  }

  return dataUrl.slice(separatorIndex + 1)
}

async function createFrame(file: File, index: number): Promise<SabotageFrame> {
  const previewUrl = URL.createObjectURL(file)

  try {
    const dataUrl = await readFileAsDataUrl(file)

    return {
      id: createFrameId(file, index),
      name: file.name,
      relativePath: getRelativePath(file),
      previewUrl,
      base64: extractBase64(dataUrl),
      size: file.size,
      status: 'pending',
    }
  } catch (error) {
    URL.revokeObjectURL(previewUrl)
    throw error
  }
}

function sortFilesByPath(files: File[]): File[] {
  return [...files].sort((firstFile, secondFile) =>
    getRelativePath(firstFile).localeCompare(getRelativePath(secondFile), 'ru', {
      numeric: true,
      sensitivity: 'base',
    }),
  )
}

function waitForPreparationDelay(): Promise<void> {
  return new Promise((resolve) => {
    setTimeout(resolve, preparationDelayMs)
  })
}

export function useSabotageFrames() {
  const frames = ref<SabotageFrame[]>([])
  const isPreparing = ref(false)
  const errorMessage = ref('')

  const selectedCount = computed(() => frames.value.length)
  const hasFrames = computed(() => selectedCount.value > 0)
  const hasEnoughFrames = computed(() => selectedCount.value >= minFrameCount)
  const validationMessage = computed(() => {
    if (!hasFrames.value || hasEnoughFrames.value) {
      return ''
    }

    return 'Минимальное количество изображений для обнаружения саботажа – 7 изображений'
  })

  function revokePreviewUrls() {
    for (const frame of frames.value) {
      URL.revokeObjectURL(frame.previewUrl)
    }
  }

  function clearFrames() {
    revokePreviewUrls()
    frames.value = []
    errorMessage.value = ''
  }

  function setFrameState(frameId: string, status: SabotageFrameStatus, requestId?: string) {
    const frame = frames.value.find((candidate) => candidate.id === frameId)

    if (!frame) {
      return
    }

    frame.status = status

    if (requestId) {
      frame.requestId = requestId
    } else if (status === 'pending') {
      delete frame.requestId
    }
  }

  function resetFrameStates() {
    for (const frame of frames.value) {
      frame.status = 'pending'
      delete frame.requestId
    }
  }

  async function selectFiles(files: File[]) {
    const imageFiles = sortFilesByPath(files.filter(isImageFile))

    if (imageFiles.length === 0) {
      clearFrames()
      errorMessage.value = 'Выберите изображения в формате PNG, JPEG, WebP, GIF, AVIF или BMP'
      return
    }

    isPreparing.value = true
    errorMessage.value = ''

    try {
      const [preparedFrames] = await Promise.all([
        Promise.all(imageFiles.map(createFrame)),
        waitForPreparationDelay(),
      ])

      revokePreviewUrls()
      frames.value = preparedFrames
    } catch (error) {
      clearFrames()
      errorMessage.value =
        error instanceof Error ? error.message : 'Не удалось подготовить выбранные изображения'
    } finally {
      isPreparing.value = false
    }
  }

  onBeforeUnmount(() => {
    revokePreviewUrls()
  })

  return {
    frames: readonly(frames),
    isPreparing: readonly(isPreparing),
    errorMessage: readonly(errorMessage),
    selectedCount,
    hasFrames,
    hasEnoughFrames,
    minFrameCount,
    validationMessage,
    selectFiles,
    clearFrames,
    setFrameState,
    resetFrameStates,
  }
}
