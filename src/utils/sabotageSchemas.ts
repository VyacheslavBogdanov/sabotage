import { z } from 'zod'

const booleanFlagSchema = z.union([z.literal(0), z.literal(1)])

export const sabotageThresholdSchema = z
  .object({
    lagSeconds: z.number().int().min(1).optional(),
    lag_seconds: z.number().int().min(1).optional(),
    blur: z.number().int().min(1).max(50).optional(),
    dilateIterations: z.number().int().min(1).max(10).optional(),
    dilate_iterations: z.number().int().min(1).max(10).optional(),
    binaryThreshold: z.number().int().min(1).max(255).optional(),
    binary_threshold: z.number().int().min(1).max(255).optional(),
    fracThr: z.number().min(0).max(1).optional(),
    frac_thr: z.number().min(0).max(1).optional(),
    edgesThr: z.number().min(0).max(1).optional(),
    edges_thr: z.number().min(0).max(1).optional(),
    absVarThr: z.number().int().min(1).max(1000).optional(),
    abs_var_thr: z.number().int().min(1).max(1000).optional(),
    reduceVarThr: z.number().min(0).max(1).optional(),
    reduce_var_thr: z.number().min(0).max(1).optional(),
    minVar: z.number().int().min(1).max(1000).optional(),
    min_var: z.number().int().min(1).max(1000).optional(),
    maxVarReduce: z.number().min(0).max(1).optional(),
    max_var_reduce: z.number().min(0).max(1).optional(),
    switchCorrelationThr: z.number().min(-1).max(1).optional(),
    switch_correlation_thr: z.number().min(-1).max(1).optional(),
  })
  .strict()

export const predictRequestSchema = z.object({
  requestId: z.string().uuid(),
  sourceId: z.string().uuid(),
  image: z.string().min(1),
  threshold: sabotageThresholdSchema.optional(),
})

export const predictResponseSchema = z.object({
  requestId: z.string().min(1),
  result: booleanFlagSchema,
  switch_detected: booleanFlagSchema,
  details: z.string().nullable().optional(),
})

export const healthResponseSchema = z.union([
  z.record(z.string(), z.unknown()),
  z.string(),
  z.boolean(),
  z.null(),
])

export const configResponseSchema = z
  .object({
    service_version: z.string().min(1),
  })
  .strict()

export const sabotageFrameStatusSchema = z.enum(['pending', 'sending', 'normal', 'sabotage', 'error'])

export const sabotageTestStatusSchema = z.enum(['idle', 'ready', 'running', 'completed', 'failed'])

export const communicationLogDirectionSchema = z.enum(['request', 'response', 'error'])

export const sabotageFrameSchema = z.object({
  id: z.string().min(1),
  name: z.string().min(1),
  relativePath: z.string().min(1),
  previewUrl: z.string().min(1),
  base64: z.string().min(1),
  size: z.number().int().nonnegative(),
  status: sabotageFrameStatusSchema,
  requestId: z.string().uuid().optional(),
})

export const communicationLogEntrySchema = z.object({
  id: z.string().min(1),
  direction: communicationLogDirectionSchema,
  endpoint: z.string().min(1),
  timestamp: z.string().min(1),
  payload: z.unknown(),
})

export type SabotageThreshold = z.infer<typeof sabotageThresholdSchema>
export type PredictRequest = z.infer<typeof predictRequestSchema>
export type PredictResponse = z.infer<typeof predictResponseSchema>
export type HealthResponse = z.infer<typeof healthResponseSchema>
export type ConfigResponse = z.infer<typeof configResponseSchema>
export type SabotageFrameStatus = z.infer<typeof sabotageFrameStatusSchema>
export type SabotageTestStatus = z.infer<typeof sabotageTestStatusSchema>
export type CommunicationLogDirection = z.infer<typeof communicationLogDirectionSchema>
export type SabotageFrame = z.infer<typeof sabotageFrameSchema>
export type CommunicationLogEntry = z.infer<typeof communicationLogEntrySchema>
