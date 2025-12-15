import { NextRequest, NextResponse } from 'next/server'
import { ShotSpecSchema, LockState } from '@/lib/types'
import { translateShotSpec, logTranslation } from '@/lib/translator'
import { getProvider } from '@/lib/providers'
import { resolveSeed, hashSpec } from '@/lib/utils'
import { prisma } from '@/lib/prisma'

// Rate limiting (simple in-memory counter)
let requestCount = 0
const MAX_REQUESTS = 20
const RESET_INTERVAL = 60000 // 1 minute

setInterval(() => {
  requestCount = 0
}, RESET_INTERVAL)

export async function POST(request: NextRequest) {
  try {
    // Rate limiting
    if (requestCount >= MAX_REQUESTS) {
      return NextResponse.json(
        { error: 'Rate limit exceeded. Please try again later.' },
        { status: 429 }
      )
    }
    requestCount++

    const body = await request.json()
    const { specJson, label, locks, customApiKey } = body

    // Parse and validate spec
    let spec
    try {
      spec = JSON.parse(specJson)
    } catch (e) {
      return NextResponse.json(
        { error: 'Invalid JSON format' },
        { status: 400 }
      )
    }

    const validation = ShotSpecSchema.safeParse(spec)
    if (!validation.success) {
      return NextResponse.json(
        { error: 'Invalid ShotSpec schema', details: validation.error.issues },
        { status: 400 }
      )
    }

    const validSpec = validation.data

    // Resolve seed
    const seed = resolveSeed(validSpec)

    // Create spec hash
    const specHash = hashSpec(validSpec)

    // Translate to prompt
    const translation = translateShotSpec(validSpec, seed)
    logTranslation(validSpec, translation)

    // Get provider and generate (with custom API key if provided)
    const startTime = Date.now()
    const provider = getProvider(false, customApiKey || undefined)
    
    let imageBase64: string
    try {
      imageBase64 = await provider.generate(translation)
    } catch (error) {
      console.error('Provider generation error:', error)
      const errorDetails = error instanceof Error ? error.message : String(error)
      return NextResponse.json(
        { error: 'Image generation failed', details: errorDetails },
        { status: 500 }
      )
    }
    
    const durationMs = Date.now() - startTime

    // Save to database
    const version = await prisma.shotVersion.create({
      data: {
        label: label || `Version ${new Date().toISOString()}`,
        specJson: JSON.stringify(validSpec),
        specHash,
        imageBase64,
        provider: provider.name,
        seed,
        durationMs,
      },
    })

    return NextResponse.json({
      id: version.id,
      imageBase64,
      seed,
      provider: provider.name,
      durationMs,
      specHash,
      translation: process.env.NODE_ENV === 'development' ? translation : undefined,
    })
  } catch (error) {
    console.error('API error:', error)
    return NextResponse.json(
      { error: 'Internal server error', details: String(error) },
      { status: 500 }
    )
  }
}

export async function GET(request: NextRequest) {
  try {
    const versions = await prisma.shotVersion.findMany({
      orderBy: { createdAt: 'desc' },
    })

    const versionsWithSpec = versions.map((v: any) => ({
      ...v,
      spec: JSON.parse(v.specJson),
    }))

    return NextResponse.json(versionsWithSpec)
  } catch (error) {
    console.error('API error:', error)
    return NextResponse.json(
      { error: 'Failed to fetch versions' },
      { status: 500 }
    )
  }
}
