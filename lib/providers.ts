import { TranslatedPrompt } from './types'
import { createHash } from 'crypto'

export abstract class ImageProvider {
  abstract name: string
  abstract generate(translation: TranslatedPrompt): Promise<string>
}

/**
 * MockProvider - Generates deterministic placeholder images
 * Works offline, no API calls
 */
export class MockProvider extends ImageProvider {
  name = 'mock'

  async generate(translation: TranslatedPrompt): Promise<string> {
    // Simulate processing time
    const delay = 800 + Math.floor(Math.random() * 600)
    await new Promise((resolve) => setTimeout(resolve, delay))

    // Generate deterministic hash from prompt + seed
    const hash = createHash('sha256')
      .update(`${translation.prompt}${translation.seed}`)
      .digest('hex')
      .substring(0, 12)

    // Create SVG with spec details
    const svg = this.createMockSVG(translation, hash)

    return `data:image/svg+xml;base64,${Buffer.from(svg).toString('base64')}`
  }

  private createMockSVG(translation: TranslatedPrompt, hash: string): string {
    const [width, height] = this.parseAspectRatio(translation.aspectRatio)
    
    // Generate deterministic colors from seed
    const seed = translation.seed
    const hue1 = (seed % 360)
    const hue2 = ((seed * 137) % 360)
    const color1 = `hsl(${hue1}, 60%, 30%)`
    const color2 = `hsl(${hue2}, 60%, 50%)`

    return `<svg width="${width}" height="${height}" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <linearGradient id="grad" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" style="stop-color:${color1};stop-opacity:1" />
          <stop offset="100%" style="stop-color:${color2};stop-opacity:1" />
        </linearGradient>
      </defs>
      <rect width="${width}" height="${height}" fill="url(#grad)"/>
      <rect x="20" y="20" width="${width - 40}" height="${height - 40}" 
            fill="none" stroke="rgba(255,255,255,0.3)" stroke-width="2"/>
      
      <text x="${width / 2}" y="${height / 2 - 40}" 
            font-family="monospace" font-size="16" fill="rgba(255,255,255,0.9)" 
            text-anchor="middle" font-weight="bold">
        MOCK PROVIDER
      </text>
      
      <text x="${width / 2}" y="${height / 2}" 
            font-family="monospace" font-size="12" fill="rgba(255,255,255,0.7)" 
            text-anchor="middle">
        Hash: ${hash}
      </text>
      
      <text x="${width / 2}" y="${height / 2 + 25}" 
            font-family="monospace" font-size="12" fill="rgba(255,255,255,0.7)" 
            text-anchor="middle">
        Seed: ${translation.seed}
      </text>
      
      <text x="${width / 2}" y="${height / 2 + 50}" 
            font-family="monospace" font-size="11" fill="rgba(255,255,255,0.6)" 
            text-anchor="middle">
        ${translation.aspectRatio} | ${width}×${height}
      </text>
      
      <!-- Prompt preview (truncated) -->
      <text x="${width / 2}" y="${height - 30}" 
            font-family="monospace" font-size="10" fill="rgba(255,255,255,0.5)" 
            text-anchor="middle">
        ${translation.prompt.substring(0, 60)}...
      </text>
    </svg>`
  }

  private parseAspectRatio(aspectRatio: string): [number, number] {
    const ratios: Record<string, [number, number]> = {
      '16:9': [1600, 900],
      '4:3': [1600, 1200],
      '1:1': [1024, 1024],
      '4:5': [1024, 1280],
      '2.39:1': [1920, 803],
      '21:9': [2560, 1080],
    }

    return ratios[aspectRatio] || [1600, 900]
  }
}

/**
 * LocalFiboProvider - Connects to local FIBO inference server
 * Run local-fibo-server.py to use this
 */
export class LocalFiboProvider extends ImageProvider {
  name = 'local-fibo'
  private baseUrl: string

  constructor(baseUrl: string = 'http://localhost:5000') {
    super()
    this.baseUrl = baseUrl
  }

  async generate(translation: TranslatedPrompt): Promise<string> {
    try {
      console.log(`Calling local FIBO server at ${this.baseUrl}`)
      
      const response = await fetch(`${this.baseUrl}/generate`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          prompt: translation.prompt,
          seed: translation.seed,
        }),
      })

      if (!response.ok) {
        const error = await response.json()
        throw new Error(error.error || `Server error: ${response.status}`)
      }

      const data = await response.json()
      return data.image_base64
    } catch (error) {
      console.error('LocalFiboProvider error:', error)
      throw new Error(`Local FIBO generation failed: ${error instanceof Error ? error.message : String(error)}`)
    }
  }
}

/**
 * BriaProvider - Connects directly to Bria AI API
 * Uses Bria's native /image/generate endpoint with structured prompts
 */
export class BriaProvider extends ImageProvider {
  name = 'bria'
  private apiKey: string
  private baseUrl = 'https://engine.prod.bria-api.com/v2'

  constructor(apiKey: string) {
    super()
    this.apiKey = apiKey
  }

  async generate(translation: TranslatedPrompt): Promise<string> {
    try {
      console.log('🎨 Calling Bria AI API...')
      console.log('📝 Prompt:', translation.prompt)
      console.log('🌱 Seed:', translation.seed)
      console.log('📐 Aspect Ratio:', translation.aspectRatio)
      
      // Submit image generation request (async by default)
      const response = await fetch(`${this.baseUrl}/image/generate`, {
        method: 'POST',
        headers: {
          'api_token': this.apiKey,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          prompt: translation.prompt,
          seed: translation.seed,
          sync: false, // Async mode
        }),
      })

      if (!response.ok) {
        const errorText = await response.text()
        throw new Error(`Bria API error: ${response.status} - ${errorText}`)
      }

      const data = await response.json()
      const requestId = data.request_id
      const statusUrl = data.status_url
      
      console.log(`Request submitted: ${requestId}`)
      console.log('Polling for completion...')

      // Poll for completion
      let attempts = 0
      const maxAttempts = 60 // 2 minutes max
      
      while (attempts < maxAttempts) {
        await new Promise(resolve => setTimeout(resolve, 2000)) // Wait 2 seconds
        
        const statusResponse = await fetch(statusUrl, {
          headers: {
            'api_token': this.apiKey,
          },
        })

        if (!statusResponse.ok) {
          throw new Error(`Status check failed: ${statusResponse.status}`)
        }

        const status = await statusResponse.json()
        
        if (status.status === 'COMPLETED') {
          console.log('✓ Generation completed')
          
          // Download image from URL
          const imageUrl = status.result.image_url
          const imageResponse = await fetch(imageUrl)
          const imageBlob = await imageResponse.blob()
          const buffer = Buffer.from(await imageBlob.arrayBuffer())
          
          return `data:image/png;base64,${buffer.toString('base64')}`
        } else if (status.status === 'ERROR') {
          throw new Error(`Generation error: ${JSON.stringify(status.error)}`)
        }
        
        console.log(`Status: ${status.status}... (attempt ${attempts + 1}/${maxAttempts})`)
        attempts++
      }
      
      throw new Error('Timeout waiting for image generation')
    } catch (error) {
      console.error('BriaProvider error:', error)
      throw new Error(`Bria generation failed: ${error instanceof Error ? error.message : String(error)}`)
    }
  }
}

/**
 * FiboProvider - Connects to Bria FIBO via Hugging Face
 * SERVER-SIDE ONLY - never expose HF token to client
 */
export class FiboProvider extends ImageProvider {
  name = 'fibo'
  private token: string

  constructor(token: string) {
    super()
    this.token = token
  }

  async generate(translation: TranslatedPrompt): Promise<string> {
    if (!this.token || this.token === 'your_huggingface_token_here') {
      throw new Error('HF_API_TOKEN not configured')
    }

    try {
      // Use Hugging Face Inference with fal-ai provider for FIBO
      const { HfInference } = await import('@huggingface/inference')
      
      const hf = new HfInference(this.token)

      // Call Bria FIBO model with fal-ai provider
      const result = await hf.textToImage({
        model: 'briaai/FIBO',
        inputs: translation.prompt,
        parameters: {
          seed: translation.seed,
          // Use fal-ai as provider for better compatibility
          provider: 'fal-ai',
        },
      })

      // Convert blob to base64
      const buffer = Buffer.from(await (result as any).arrayBuffer())
      return `data:image/png;base64,${buffer.toString('base64')}`
    } catch (error) {
      console.error('FiboProvider error:', error)
      throw new Error(`FIBO generation failed: ${error instanceof Error ? error.message : String(error)}`)
    }
  }
}

/**
 * Factory function to get the appropriate provider
 */
export function getProvider(useMock: boolean = false, customApiKey?: string): ImageProvider {
  const demoMode = process.env.NEXT_PUBLIC_DEMO_MODE === 'true'
  const localFiboUrl = process.env.LOCAL_FIBO_URL
  const briaApiKey = process.env.BRIA_API_KEY
  
  console.log('getProvider called:', { 
    demoMode, 
    useMock, 
    hasCustomKey: !!customApiKey, 
    hasEnvKey: !!process.env.HF_API_TOKEN,
    localFiboUrl,
    hasBriaKey: !!briaApiKey
  })
  
  // Priority 1: Bria AI direct API
  if (briaApiKey && !useMock && !demoMode) {
    console.log('Using BriaProvider with direct API')
    return new BriaProvider(briaApiKey)
  }
  
  // Priority 2: Local FIBO server
  if (localFiboUrl && !useMock) {
    console.log('Using LocalFiboProvider at:', localFiboUrl)
    return new LocalFiboProvider(localFiboUrl)
  }
  
  // Priority 3: Demo mode / Mock
  if (demoMode || useMock) {
    console.log('Using MockProvider (demo mode or explicit mock)')
    return new MockProvider()
  }

  // Priority 4: Hugging Face
  const token = customApiKey || process.env.HF_API_TOKEN
  
  if (!token || token === 'your_huggingface_token_here') {
    console.warn('No API token available, falling back to MockProvider')
    return new MockProvider()
  }

  console.log('Using FiboProvider with token:', token.substring(0, 10) + '...')
  return new FiboProvider(token)
}
