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

export class SabotageApiError extends Error {
  constructor(
    readonly endpoint: string,
    readonly status: number,
    readonly statusText: string,
    readonly responseBody: unknown,
    message?: string,
  ) {
    super(message ?? `Ошибка ${endpoint}: ${status} ${statusText}`)
    this.name = 'SabotageApiError'
  }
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

function parseBody<T>(endpoint: string, schema: ZodType<T>, body: unknown, response: Response): T {
  const parsed = schema.safeParse(body)

  if (!parsed.success) {
    const reason = parsed.error.issues.map((issue) => issue.message).join('; ')
    throw new SabotageApiError(
      endpoint,
      response.status,
      response.statusText,
      body,
      `Некорректный ответ ${endpoint}: ${reason}`,
    )
  }

  return parsed.data
}

async function request<T>(endpoint: string, schema: ZodType<T>, init?: RequestInit): Promise<T> {
  const response = await fetch(endpoint, init)
  const body = await readResponseBody(response)

  if (!response.ok) {
    throw new SabotageApiError(endpoint, response.status, response.statusText, body)
  }

  return parseBody(endpoint, schema, body, response)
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
