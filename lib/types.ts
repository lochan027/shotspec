import { z } from 'zod'

// ShotSpec JSON Schema
export const ShotSpecSchema = z.object({
  meta: z.object({
    project: z.string(),
    version: z.string(),
  }),
  identity: z.object({
    id: z.string(),
    description: z.string(),
    wardrobe: z.string(),
  }),
  subject: z.object({
    what: z.string(),
    action: z.string(),
  }),
  scene: z.object({
    environment: z.string(),
    timeOfDay: z.string(),
  }),
  camera: z.object({
    shotType: z.string(),
    angle: z.string(),
    fov: z.number().min(10).max(120),
  }),
  composition: z.object({
    subjectPosition: z.string(),
  }),
  lighting: z.object({
    setup: z.string(),
    contrast: z.string(),
  }),
  color: z.object({
    palette: z.array(z.string()),
    bitDepth: z.union([z.literal(8), z.literal(16)]),
    hdr: z.boolean(),
  }),
  output: z.object({
    aspectRatio: z.string(),
    seed: z.union([z.literal('auto'), z.number()]),
  }),
})

export type ShotSpec = z.infer<typeof ShotSpecSchema>

// Lock State
export type LockState = {
  identity: boolean
  subject: boolean
  camera: boolean
  lighting: boolean
  color: boolean
  composition: boolean
}

// Generation Result
export type GenerationResult = {
  id: string
  imageBase64: string
  seed: number
  provider: 'mock' | 'fibo'
  durationMs: number
  specHash: string
}

// Translation Result (for providers)
export type TranslatedPrompt = {
  prompt: string
  seed: number
  aspectRatio: string
}

// Version with parsed spec
export type ShotVersionWithSpec = {
  id: string
  createdAt: Date
  label: string
  spec: ShotSpec
  specHash: string
  imageBase64: string
  provider: string
  seed: number
  durationMs: number
}
