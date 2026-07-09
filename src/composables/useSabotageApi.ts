import type { ZodType } from 'zod'
import {
  configResponseSchema,
  healthResponseSchema,
  predictRequestSchema,
  predictResponseSchema,
  type ConfigResponse,
  type HealthResponse,
  type PredictRequest,
  type PredictResponse,
} from '~/utils/sabotageSchemas'

interface ApiRequestOptions {
  signal?: AbortSignal
}

async function readResponseBody(response: Response): Promise<unknown> {
  const text = await response.text()

  if (!text) {
    return null
  }

  const contentType = response.headers.get('content-type') ?? ''

  if (!contentType.includes('application/json')) {
    return text
  }

  try {
    return JSON.parse(text)
  } catch {
    return text
  }
}

function parseBody<T>(endpoint: string, schema: ZodType<T>, body: unknown): T {
  const parsed = schema.safeParse(body)

  if (!parsed.success) {
    const reason = parsed.error.issues.map((issue) => issue.message).join('; ')
    throw new Error(`Некорректный ответ ${endpoint}: ${reason}`)
  }

  return parsed.data
}

async function request<T>(endpoint: string, schema: ZodType<T>, init?: RequestInit): Promise<T> {
  const response = await fetch(endpoint, init)
  const body = await readResponseBody(response)

  if (!response.ok) {
    throw new Error(`Ошибка ${endpoint}: ${response.status} ${response.statusText}`)
  }

  return parseBody(endpoint, schema, body)
}

export function useSabotageApi() {
  async function getHealth(options: ApiRequestOptions = {}): Promise<HealthResponse> {
    return request('/api/health', healthResponseSchema, {
      method: 'GET',
      signal: options.signal,
    })
  }

  async function getConfig(options: ApiRequestOptions = {}): Promise<ConfigResponse> {
    return request('/api/config', configResponseSchema, {
      method: 'GET',
      signal: options.signal,
    })
  }

  async function predict(
    payload: PredictRequest,
    options: ApiRequestOptions = {},
  ): Promise<PredictResponse> {
    const validPayload = predictRequestSchema.parse(payload)

    return request('/api/predict', predictResponseSchema, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(validPayload),
      signal: options.signal,
    })
  }

  return {
    getHealth,
    getConfig,
    predict,
  }
}
