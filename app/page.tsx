'use client'

import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import Link from 'next/link'
import { 
  Zap, 
  Lock, 
  GitBranch, 
  Code2, 
  Image,
  ArrowRight,
  CheckCircle2,
  Play
} from 'lucide-react'

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-gradient-to-b from-background to-muted">
      {/* Hero Section */}
      <div className="container mx-auto px-4 py-16">
        <div className="text-center max-w-4xl mx-auto mb-16">
          <Badge variant="secondary" className="mb-4">
            JSON-Native Visual Control
          </Badge>
          <h1 className="text-5xl md:text-7xl font-bold mb-6 bg-gradient-to-r from-primary to-blue-600 bg-clip-text text-transparent">
            ShotSpec
          </h1>
          <p className="text-xl md:text-2xl text-muted-foreground mb-8">
            Deterministic image generation through structured JSON specifications
          </p>
          <p className="text-lg text-muted-foreground mb-8 max-w-2xl mx-auto">
            Stop fighting with prompts. Control every aspect of your images with structured data.
            One JSON spec → reproducible results.
          </p>
          <div className="flex gap-4 justify-center">
            <Link href="/editor">
              <Button size="lg" className="gap-2">
                <Zap className="h-5 w-5" />
                Launch Editor
              </Button>
            </Link>
            <Link href="/demo">
              <Button size="lg" variant="outline" className="gap-2">
                <Play className="h-5 w-5" />
                Try Demo
              </Button>
            </Link>
          </div>
        </div>

        {/* Features Grid */}
        <div className="grid md:grid-cols-3 gap-6 mb-16">
          <Card>
            <CardHeader>
              <Code2 className="h-10 w-10 mb-2 text-primary" />
              <CardTitle>JSON-First</CardTitle>
              <CardDescription>
                The spec is the product. Images are derived artifacts.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <ul className="space-y-2 text-sm text-muted-foreground">
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="h-4 w-4 mt-0.5 text-green-500" />
                  <span>Structured, versioned specifications</span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="h-4 w-4 mt-0.5 text-green-500" />
                  <span>Monaco editor with validation</span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="h-4 w-4 mt-0.5 text-green-500" />
                  <span>Export and share specs</span>
                </li>
              </ul>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <Zap className="h-10 w-10 mb-2 text-primary" />
              <CardTitle>Deterministic</CardTitle>
              <CardDescription>
                Same spec + same seed = reproducible output every time.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <ul className="space-y-2 text-sm text-muted-foreground">
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="h-4 w-4 mt-0.5 text-green-500" />
                  <span>Hash-based seed generation</span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="h-4 w-4 mt-0.5 text-green-500" />
                  <span>Guaranteed reproducibility</span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="h-4 w-4 mt-0.5 text-green-500" />
                  <span>Perfect for version control</span>
                </li>
              </ul>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <Lock className="h-10 w-10 mb-2 text-primary" />
              <CardTitle>Selective Locks</CardTitle>
              <CardDescription>
                Lock camera, lighting, color, or composition to prevent drift.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <ul className="space-y-2 text-sm text-muted-foreground">
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="h-4 w-4 mt-0.5 text-green-500" />
                  <span>Preserve creative intent</span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="h-4 w-4 mt-0.5 text-green-500" />
                  <span>Iterate without losing control</span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="h-4 w-4 mt-0.5 text-green-500" />
                  <span>Fine-grained control</span>
                </li>
              </ul>
            </CardContent>
          </Card>
        </div>

        {/* How It Works */}
        <div className="max-w-4xl mx-auto mb-16">
          <h2 className="text-3xl font-bold text-center mb-8">How It Works</h2>
          <div className="space-y-6">
            <Card>
              <CardHeader>
                <div className="flex items-center gap-4">
                  <div className="bg-primary text-primary-foreground rounded-full w-10 h-10 flex items-center justify-center font-bold">
                    1
                  </div>
                  <div>
                    <CardTitle>Define Your Spec</CardTitle>
                    <CardDescription>
                      Create structured JSON with camera, lighting, color, and composition settings
                    </CardDescription>
                  </div>
                </div>
              </CardHeader>
            </Card>

            <Card>
              <CardHeader>
                <div className="flex items-center gap-4">
                  <div className="bg-primary text-primary-foreground rounded-full w-10 h-10 flex items-center justify-center font-bold">
                    2
                  </div>
                  <div>
                    <CardTitle>Generate Images</CardTitle>
                    <CardDescription>
                      Use FIBO via Hugging Face or provide your own API key for custom generation
                    </CardDescription>
                  </div>
                </div>
              </CardHeader>
            </Card>

            <Card>
              <CardHeader>
                <div className="flex items-center gap-4">
                  <div className="bg-primary text-primary-foreground rounded-full w-10 h-10 flex items-center justify-center font-bold">
                    3
                  </div>
                  <div>
                    <CardTitle>Version & Compare</CardTitle>
                    <CardDescription>
                      Track every change, compare versions, and see exactly what changed
                    </CardDescription>
                  </div>
                </div>
              </CardHeader>
            </Card>
          </div>
        </div>

        {/* API Key Notice */}
        <Card className="max-w-2xl mx-auto mb-16 border-primary/50">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Zap className="h-5 w-5 text-primary" />
              API Key Options
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <h4 className="font-semibold mb-2">Demo Mode (Default)</h4>
              <p className="text-sm text-muted-foreground">
                Uses our demo API key for trying out features. Perfect for exploring the interface.
              </p>
            </div>
            <div>
              <h4 className="font-semibold mb-2">Custom API Key</h4>
              <p className="text-sm text-muted-foreground">
                Bring your own Hugging Face API key for unlimited generations. Enter it in the editor settings.
              </p>
            </div>
            <Link href="/">
              <Button className="w-full gap-2">
                Get Started
                <ArrowRight className="h-4 w-4" />
              </Button>
            </Link>
          </CardContent>
        </Card>

        {/* Footer */}
        <div className="text-center text-sm text-muted-foreground">
          <p>Built with Next.js 15, TypeScript, Prisma, and Bria FIBO</p>
          <p className="mt-2">
            <Link href="/gallery" className="hover:text-primary">Gallery</Link>
            {' • '}
            <Link href="/compare" className="hover:text-primary">Compare</Link>
            {' • '}
            <Link href="/demo" className="hover:text-primary">Demo</Link>
          </p>
        </div>
      </div>
    </div>
  )
}
