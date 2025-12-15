'use client'

import { useEffect, useState } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Logo } from '@/components/ui/logo'
import Link from 'next/link'
import { ArrowLeft, Play, Check } from 'lucide-react'
import { useRouter } from 'next/navigation'
import { ShotSpec } from '@/lib/types'
import { useEditorStore } from '@/lib/store'

type DemoStep = {
  id: number
  title: string
  description: string
  status: 'pending' | 'running' | 'complete'
}

export default function DemoPage() {
  const router = useRouter()
  const setLocks = useEditorStore((state) => state.setLocks)
  const [steps, setSteps] = useState<DemoStep[]>([
    { id: 1, title: 'Load Template', description: 'Load base ShotSpec template', status: 'pending' },
    { id: 2, title: 'Generate v1', description: 'Generate initial version', status: 'pending' },
    { id: 3, title: 'Change Palette', description: 'Modify color palette to cool tones', status: 'pending' },
    { id: 4, title: 'Generate v2', description: 'Generate with new palette', status: 'pending' },
    { id: 5, title: 'Lock Identity & Palette', description: 'Anchor identity and lock colors', status: 'pending' },
    { id: 6, title: 'Change Camera', description: 'Modify camera FOV 39→50', status: 'pending' },
    { id: 7, title: 'Generate v3', description: 'Generate with anchored identity & locked palette', status: 'pending' },
    { id: 8, title: 'Open Compare', description: 'Navigate to comparison view', status: 'pending' },
  ])
  
  const [isRunning, setIsRunning] = useState(false)
  const [currentStep, setCurrentStep] = useState(0)

  const updateStepStatus = (stepId: number, status: 'pending' | 'running' | 'complete') => {
    setSteps(prev => prev.map(s => s.id === stepId ? { ...s, status } : s))
  }

  const runDemo = async () => {
    setIsRunning(true)
    setCurrentStep(0)

    try {
      // Step 1: Load template
      updateStepStatus(1, 'running')
      await delay(500)
      const baseSpec: ShotSpec = {
        meta: { project: 'ShotSpec Demo', version: 'v1' },
        identity: {
          id: 'athlete_01',
          description: 'male athlete, mid 20s, lean athletic build, short dark hair, clean-shaven',
          wardrobe: 'black compression shirt, dark running shoes',
        },
        subject: { what: 'athlete', action: 'running' },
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
      }
      updateStepStatus(1, 'complete')
      setCurrentStep(1)

      // Step 2: Generate v1
      updateStepStatus(2, 'running')
      await generateVersion(baseSpec, 'Demo v1 - Base')
      updateStepStatus(2, 'complete')
      setCurrentStep(2)
      await delay(1000)

      // Step 3: Change palette
      updateStepStatus(3, 'running')
      await delay(500)
      const specV2 = {
        ...baseSpec,
        color: {
          ...baseSpec.color,
          palette: ['#0A1E3D', '#6DB8F2', '#E8F4F8'],
        },
      }
      updateStepStatus(3, 'complete')
      setCurrentStep(3)

      // Step 4: Generate v2
      updateStepStatus(4, 'running')
      await generateVersion(specV2, 'Demo v2 - Cool Palette')
      updateStepStatus(4, 'complete')
      setCurrentStep(4)
      await delay(1000)

      // Step 5: Lock identity (CRITICAL) and palette
      updateStepStatus(5, 'running')
      await delay(500)
      setLocks({ identity: true, subject: true, camera: false, lighting: false, color: true, composition: false })
      updateStepStatus(5, 'complete')
      setCurrentStep(5)

      // Step 6: Change camera
      updateStepStatus(6, 'running')
      await delay(500)
      const specV3 = {
        ...specV2,
        camera: {
          ...specV2.camera,
          fov: 50,
        },
      }
      updateStepStatus(6, 'complete')
      setCurrentStep(6)

      // Step 7: Generate v3
      updateStepStatus(7, 'running')
      await generateVersion(specV3, 'Demo v3 - Changed Camera')
      updateStepStatus(7, 'complete')
      setCurrentStep(7)
      await delay(1000)

      // Step 8: Open compare
      updateStepStatus(8, 'running')
      await delay(500)
      updateStepStatus(8, 'complete')
      setCurrentStep(8)

      // Navigate to compare
      await delay(1000)
      router.push('/compare')
    } catch (error) {
      console.error('Demo error:', error)
    } finally {
      setIsRunning(false)
    }
  }

  const generateVersion = async (spec: ShotSpec, label: string) => {
    const response = await fetch('/api/generate', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        specJson: JSON.stringify(spec),
        label,
        locks: {},
      }),
    })

    if (!response.ok) {
      throw new Error('Generation failed')
    }

    // Simulate viewing the result
    await delay(1500)
  }

  const delay = (ms: number) => new Promise(resolve => setTimeout(resolve, ms))

  return (
    <div className="min-h-screen bg-background">
      <div className="border-b bg-card">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <Logo />
              <div className="h-6 w-px bg-border" />
              <Link href="/">
                <Button variant="ghost" size="icon">
                  <ArrowLeft className="h-4 w-4" />
                </Button>
              </Link>
              <div>
                <h1 className="text-2xl font-bold">Demo Mode</h1>
                <p className="text-sm text-muted-foreground">
                  Automated demonstration of ShotSpec features
                </p>
              </div>
            </div>
            <Button
              onClick={runDemo}
              disabled={isRunning}
              className="gap-2"
              size="lg"
            >
              <Play className="h-4 w-4" />
              {isRunning ? 'Running...' : 'Run Demo'}
            </Button>
          </div>
        </div>
      </div>

      <div className="container mx-auto px-4 py-8 max-w-3xl">
        <Card>
          <CardHeader>
            <CardTitle>Demo Steps</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {steps.map((step) => (
                <div
                  key={step.id}
                  className={`flex items-start gap-3 p-3 rounded-lg border ${
                    step.status === 'complete'
                      ? 'bg-green-500/10 border-green-500/50'
                      : step.status === 'running'
                      ? 'bg-blue-500/10 border-blue-500/50'
                      : 'bg-muted border-border'
                  }`}
                >
                  <div className="flex-shrink-0 mt-0.5">
                    {step.status === 'complete' ? (
                      <Check className="h-5 w-5 text-green-500" />
                    ) : step.status === 'running' ? (
                      <div className="h-5 w-5 border-2 border-blue-500 border-t-transparent rounded-full animate-spin" />
                    ) : (
                      <div className="h-5 w-5 rounded-full border-2 border-muted-foreground" />
                    )}
                  </div>
                  <div className="flex-1">
                    <h3 className="font-semibold text-sm">
                      {step.id}. {step.title}
                    </h3>
                    <p className="text-xs text-muted-foreground mt-1">
                      {step.description}
                    </p>
                  </div>
                  {step.status === 'complete' && (
                    <Badge variant="secondary">Complete</Badge>
                  )}
                  {step.status === 'running' && (
                    <Badge variant="default">Running</Badge>
                  )}
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        <Card className="mt-6">
          <CardHeader>
            <CardTitle>About This Demo</CardTitle>
          </CardHeader>
          <CardContent className="prose prose-sm dark:prose-invert max-w-none">
            <p className="text-sm text-muted-foreground">
              This automated demo showcases the core features of ShotSpec:
            </p>
            <ul className="text-sm text-muted-foreground space-y-1 mt-3">
              <li><strong>Deterministic Generation:</strong> Same spec + same seed = same output</li>
              <li><strong>Version Control:</strong> Each change creates a new trackable version</li>
              <li><strong>Selective Locking:</strong> Lock sections to prevent drift</li>
              <li><strong>JSON-First:</strong> All control through structured data</li>
              <li><strong>Comparison Tools:</strong> Visual and JSON diff between versions</li>
            </ul>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
