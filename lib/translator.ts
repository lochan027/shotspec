import { ShotSpec, TranslatedPrompt } from './types'

/**
 * Translate ShotSpec JSON to FIBO-compatible prompt
 * This is the IP layer that maps structured JSON to natural language
 */
export function translateShotSpec(spec: ShotSpec, seed: number): TranslatedPrompt {
  const parts: string[] = []

  // IDENTITY ANCHOR - This MUST come first and remain immutable
  parts.push(`SUBJECT_ID: ${spec.identity.id}`)
  parts.push(`IDENTITY: ${spec.identity.description}`)
  parts.push(`WARDROBE: ${spec.identity.wardrobe}`)
  
  // Subject action (what they're doing)
  parts.push(`ACTION: ${spec.subject.what} ${spec.subject.action}`)

  // Scene
  parts.push(`in ${spec.scene.environment}`)
  if (spec.scene.timeOfDay !== 'n/a') {
    parts.push(`during ${spec.scene.timeOfDay}`)
  }

  // Camera
  const shotTypeMap: Record<string, string> = {
    extreme_closeup: 'extreme close-up shot',
    closeup: 'close-up shot',
    medium_closeup: 'medium close-up shot',
    medium_shot: 'medium shot',
    full_body: 'full body shot',
    wide_shot: 'wide shot',
  }
  parts.push(shotTypeMap[spec.camera.shotType] || spec.camera.shotType)

  const angleMap: Record<string, string> = {
    eye_level: 'eye level angle',
    high: 'high angle',
    low: 'low angle',
    dutch: 'dutch angle',
    overhead: 'overhead angle',
  }
  parts.push(angleMap[spec.camera.angle] || spec.camera.angle)
  parts.push(`${spec.camera.fov}mm focal length`)

  // Composition
  const positionMap: Record<string, string> = {
    center: 'centered composition',
    left_third: 'subject on left third',
    right_third: 'subject on right third',
    rule_of_thirds: 'rule of thirds composition',
  }
  parts.push(positionMap[spec.composition.subjectPosition] || spec.composition.subjectPosition)

  // Lighting
  const lightingMap: Record<string, string> = {
    soft_key_rim: 'soft key with rim lighting',
    three_point: 'three-point lighting',
    single_source_hard: 'single hard light source',
    natural_window: 'natural window light',
    dramatic_side: 'dramatic side lighting',
  }
  parts.push(lightingMap[spec.lighting.setup] || spec.lighting.setup)
  parts.push(`${spec.lighting.contrast} contrast`)

  // Color
  if (spec.color.palette.length > 0) {
    const colorDescriptions = spec.color.palette.map(hexToColorName).join(', ')
    parts.push(`color palette: ${colorDescriptions}`)
  }

  if (spec.color.hdr) {
    parts.push('HDR')
  }

  if (spec.color.bitDepth === 16) {
    parts.push('high bit depth')
  }

  // Output
  parts.push(`aspect ratio ${spec.output.aspectRatio}`)

  // Quality modifiers with consistency emphasis
  parts.push('professional photography, high quality, detailed, cinematic lighting')
  
  // Negative constraints to prevent identity drift
  const negatives = 'NEGATIVE: different person, different face, different body, different ethnicity, multiple people'
  
  const prompt = `${parts.join(', ')} || ${negatives}`

  return {
    prompt,
    seed,
    aspectRatio: spec.output.aspectRatio,
  }
}

/**
 * Convert hex color to approximate color name
 */
function hexToColorName(hex: string): string {
  const colors: Record<string, string> = {
    '#000000': 'black',
    '#FFFFFF': 'white',
    '#FF0000': 'red',
    '#00FF00': 'green',
    '#0000FF': 'blue',
    '#FFFF00': 'yellow',
    '#FF00FF': 'magenta',
    '#00FFFF': 'cyan',
    '#FFA500': 'orange',
    '#800080': 'purple',
    '#FFC0CB': 'pink',
    '#A52A2A': 'brown',
    '#808080': 'gray',
  }

  // Try exact match
  const upper = hex.toUpperCase()
  if (colors[upper]) return colors[upper]

  // Return hex if no match
  return hex
}

/**
 * Log translation for debugging
 */
export function logTranslation(spec: ShotSpec, translation: TranslatedPrompt) {
  if (process.env.NODE_ENV === 'development') {
    console.log('=== SHOTSPEC TRANSLATION ===')
    console.log('Spec Hash:', require('crypto').createHash('sha256').update(JSON.stringify(spec)).digest('hex').substring(0, 16))
    console.log('Seed:', translation.seed)
    console.log('Prompt:', translation.prompt)
    console.log('===========================')
  }
}
