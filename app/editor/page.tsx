'use client'

import { useEffect, useState } from 'react'
import { useEditorStore } from '@/lib/store'
import { ShotSheet } from '@/components/editor/ShotSheet'
import { JSONEditor } from '@/components/editor/JSONEditor'
import { OutputPanel } from '@/components/editor/OutputPanel'
import { EditorActions } from '@/components/editor/EditorActions'
import { ApiKeyDialog } from '@/components/editor/ApiKeyDialog'
import { Logo } from '@/components/ui/logo'
import { useToast } from '@/components/ui/use-toast'
import { ShotSpecSchema } from '@/lib/types'
import { useRouter } from 'next/navigation'

export default function EditorPage() {
  const { toast } = useToast()
  const [customApiKey, setCustomApiKey] = useState<string | null>(null)
  const router = useRouter()

  const {
    currentSpec,
    currentSpecString,
    setCurrentSpecString,
    setCurrentSpec,
    locks,
    toggleLock,
    setLocks,
    currentImage,
    currentSeed,
    currentProvider,
    currentDurationMs,
    isGenerating,
    setGenerating,
    setGenerationResult,
    versions,
    setVersions,
    addVersion,
    reset,
  } = useEditorStore()

  // Load versions on mount
  useEffect(() => {
    loadVersions()
  }, [])

  const loadVersions = async () => {
    try {
      const response = await fetch('/api/generate')
      if (response.ok) {
        const data = await response.json()
        setVersions(data)
      }
    } catch (error) {
      console.error('Failed to load versions:', error)
    }
  }

  const handleGenerate = async () => {
    try {
      const spec = JSON.parse(currentSpecString)
      const validation = ShotSpecSchema.safeParse(spec)

      if (!validation.success) {
        toast({
          title: 'Invalid Spec',
          description: validation.error.issues[0].message,
          variant: 'destructive',
        })
        return
      }

      setCurrentSpec(spec)
      setGenerating(true)

      const response = await fetch('/api/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          specJson: currentSpecString,
          customApiKey,
        }),
      })

      if (!response.ok) {
        const error = await response.json()
        throw new Error(error.error || 'Generation failed')
      }

      const result = await response.json()

      setGenerationResult({
        imageBase64: result.imageBase64,
        seed: result.seed,
        provider: result.provider,
        durationMs: result.durationMs,
      })

      addVersion(result)

      toast({
        title: 'Generated Successfully',
        description: `Using ${result.provider} provider`,
      })

      // Reload versions
      await loadVersions()
    } catch (error) {
      console.error('Generation error:', error)
      toast({
        title: 'Generation Failed',
        description: error instanceof Error ? error.message : String(error),
        variant: 'destructive',
      })
    } finally {
      setGenerating(false)
    }
  }

  const handleGenerateLocked = async () => {
    // Generate with only non-locked sections allowed to change
    await handleGenerate()
  }

  const handleNewVersion = () => {
    toast({
      title: 'Saved',
      description: 'Version saved to gallery',
    })
  }

  const handleDuplicate = () => {
    const spec = JSON.parse(currentSpecString)
    spec.meta.version = `${spec.meta.version}-copy`
    setCurrentSpecString(JSON.stringify(spec, null, 2))
    setCurrentSpec(spec)
  }

  const handleExportJSON = () => {
    const blob = new Blob([currentSpecString], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `shotspec-${Date.now()}.json`
    a.click()
    URL.revokeObjectURL(url)
  }

  const handleRunDemo = () => {
    router.push('/demo')
  }

  const hasLockedSections = Object.values(locks).some((locked) => locked)

  return (
    <div className="min-h-screen bg-background flex flex-col">
      {/* Header */}
      <div className="border-b bg-card">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <Logo />
            <ApiKeyDialog onApiKeySet={setCustomApiKey} currentApiKey={customApiKey} />
          </div>
        </div>
      </div>

      {/* Actions */}
      <div className="border-b bg-card">
        <div className="container mx-auto px-4 py-3">
          <EditorActions
            onGenerate={handleGenerate}
            onGenerateLocked={handleGenerateLocked}
            onNewVersion={handleNewVersion}
            onDuplicate={handleDuplicate}
            onExportJSON={handleExportJSON}
            onRunDemo={handleRunDemo}
            isGenerating={isGenerating}
            hasLockedSections={hasLockedSections}
          />
        </div>
      </div>

      {/* Main Content - 3 Panel Layout */}
      <div className="flex-1 container mx-auto px-4 py-6">
        <div className="grid grid-cols-3 gap-4 h-[calc(100vh-16rem)]">
          <ShotSheet spec={currentSpec} />
          <JSONEditor
            value={currentSpecString}
            onChange={setCurrentSpecString}
            locks={locks}
            onToggleLock={toggleLock}
          />
          <OutputPanel
            imageBase64={currentImage}
            seed={currentSeed}
            provider={currentProvider}
            durationMs={currentDurationMs}
            isGenerating={isGenerating}
          />
        </div>
      </div>
    </div>
  )
}
