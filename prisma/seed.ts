import { PrismaClient } from '@prisma/client'
import { createHash } from 'crypto'

const prisma = new PrismaClient()

const mockVersions = [
  {
    label: 'Urban Athlete - Base',
    specJson: JSON.stringify({
      meta: { project: 'ShotSpec Demo', version: 'v1' },
      subject: { what: 'athlete', action: 'tying shoes' },
      scene: { environment: 'urban alley', timeOfDay: 'dusk' },
      camera: { shotType: 'medium_closeup', angle: 'eye_level', fov: 39 },
      composition: { subjectPosition: 'left_third' },
      lighting: { setup: 'soft_key_rim', contrast: 'medium' },
      color: {
        palette: ['#1E1E1E', '#F5C77A'],
        bitDepth: 16,
        hdr: true,
      },
      output: { aspectRatio: '16:9', seed: 'auto' },
    }),
    seed: 42001,
    provider: 'mock',
    durationMs: 1200,
  },
  {
    label: 'Portrait Study - Cool Tones',
    specJson: JSON.stringify({
      meta: { project: 'ShotSpec Demo', version: 'v2' },
      subject: { what: 'dancer', action: 'mid-leap' },
      scene: { environment: 'studio backdrop', timeOfDay: 'n/a' },
      camera: { shotType: 'full_body', angle: 'low', fov: 50 },
      composition: { subjectPosition: 'center' },
      lighting: { setup: 'three_point', contrast: 'high' },
      color: {
        palette: ['#0A1E3D', '#6DB8F2', '#E8F4F8'],
        bitDepth: 16,
        hdr: true,
      },
      output: { aspectRatio: '4:5', seed: 'auto' },
    }),
    seed: 42002,
    provider: 'mock',
    durationMs: 1050,
  },
  {
    label: 'Cinematic Noir',
    specJson: JSON.stringify({
      meta: { project: 'ShotSpec Demo', version: 'v3' },
      subject: { what: 'detective', action: 'examining evidence' },
      scene: { environment: 'office interior', timeOfDay: 'night' },
      camera: { shotType: 'closeup', angle: 'dutch', fov: 35 },
      composition: { subjectPosition: 'right_third' },
      lighting: { setup: 'single_source_hard', contrast: 'high' },
      color: {
        palette: ['#000000', '#FFFFFF', '#8B0000'],
        bitDepth: 8,
        hdr: false,
      },
      output: { aspectRatio: '2.39:1', seed: 'auto' },
    }),
    seed: 42003,
    provider: 'mock',
    durationMs: 980,
  },
]

async function main() {
  console.log('🌱 Seeding database...')

  // Clear existing data
  await prisma.shotVersion.deleteMany({})

  // Create mock versions
  for (const version of mockVersions) {
    const specHash = createHash('sha256').update(version.specJson).digest('hex')
    
    // Generate a simple mock image (base64 encoded placeholder)
    const mockImage = generateMockImage(version.label, specHash.substring(0, 8))

    await prisma.shotVersion.create({
      data: {
        label: version.label,
        specJson: version.specJson,
        specHash,
        imageBase64: mockImage,
        provider: version.provider,
        seed: version.seed,
        durationMs: version.durationMs,
      },
    })

    console.log(`✓ Created version: ${version.label}`)
  }

  console.log('✅ Seeding complete!')
}

function generateMockImage(label: string, hash: string): string {
  // Generate a simple SVG as base64
  const svg = `<svg width="800" height="450" xmlns="http://www.w3.org/2000/svg">
    <rect width="800" height="450" fill="#1a1a1a"/>
    <text x="400" y="200" font-family="monospace" font-size="24" fill="#888" text-anchor="middle">
      ${label}
    </text>
    <text x="400" y="250" font-family="monospace" font-size="14" fill="#666" text-anchor="middle">
      Hash: ${hash}
    </text>
    <text x="400" y="280" font-family="monospace" font-size="14" fill="#666" text-anchor="middle">
      MockProvider
    </text>
  </svg>`
  
  return `data:image/svg+xml;base64,${Buffer.from(svg).toString('base64')}`
}

main()
  .then(async () => {
    await prisma.$disconnect()
  })
  .catch(async (e) => {
    console.error(e)
    await prisma.$disconnect()
    process.exit(1)
  })
