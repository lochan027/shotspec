import { ShotSpec } from './types'
import { createHash } from 'crypto'

/**
 * Generate a deterministic seed from spec JSON
 */
export function generateDeterministicSeed(spec: ShotSpec): number {
  const canonical = JSON.stringify(spec, Object.keys(spec).sort())
  const hash = createHash('sha256').update(canonical).digest('hex')
  // Use first 8 hex chars as seed (32-bit integer)
  return parseInt(hash.substring(0, 8), 16) % 2147483647
}

/**
 * Create canonical hash of spec
 */
export function hashSpec(spec: ShotSpec): string {
  const canonical = JSON.stringify(spec, Object.keys(spec).sort())
  return createHash('sha256').update(canonical).digest('hex')
}

/**
 * Resolve seed (convert "auto" to deterministic seed)
 */
export function resolveSeed(spec: ShotSpec): number {
  if (spec.output.seed === 'auto') {
    return generateDeterministicSeed(spec)
  }
  return spec.output.seed
}

/**
 * Format duration in human-readable format
 */
export function formatDuration(ms: number): string {
  if (ms < 1000) return `${ms}ms`
  return `${(ms / 1000).toFixed(2)}s`
}

/**
 * Validate hex color
 */
export function isValidHexColor(color: string): boolean {
  return /^#[0-9A-F]{6}$/i.test(color)
}

/**
 * Extract readable summary from spec
 */
export function extractSummary(spec: ShotSpec) {
  return {
    subject: `${spec.subject.what} ${spec.subject.action}`,
    scene: `${spec.scene.environment} at ${spec.scene.timeOfDay}`,
    camera: `${spec.camera.shotType} (${spec.camera.angle}, FOV ${spec.camera.fov})`,
    lighting: `${spec.lighting.setup} (${spec.lighting.contrast} contrast)`,
    composition: spec.composition.subjectPosition,
    colors: spec.color.palette.length,
    bitDepth: spec.color.bitDepth,
    hdr: spec.color.hdr,
    aspectRatio: spec.output.aspectRatio,
  }
}
