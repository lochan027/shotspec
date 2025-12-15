'use client'

import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { 
  Zap, 
  Lock, 
  Save, 
  Copy, 
  Download, 
  Play,
  Image,
  Grid3x3,
  GitCompare
} from 'lucide-react'
import Link from 'next/link'

interface EditorActionsProps {
  onGenerate: () => void
  onGenerateLocked: () => void
  onNewVersion: () => void
  onDuplicate: () => void
  onExportJSON: () => void
  onRunDemo: () => void
  isGenerating: boolean
  hasLockedSections: boolean
}

export function EditorActions({
  onGenerate,
  onGenerateLocked,
  onNewVersion,
  onDuplicate,
  onExportJSON,
  onRunDemo,
  isGenerating,
  hasLockedSections,
}: EditorActionsProps) {
  return (
    <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Button
              variant="default"
              onClick={onGenerate}
              disabled={isGenerating}
              className="gap-2"
            >
              <Zap className="h-4 w-4" />
              Generate
            </Button>

            {hasLockedSections && (
              <Button
                variant="secondary"
                onClick={onGenerateLocked}
                disabled={isGenerating}
                className="gap-2"
              >
                <Lock className="h-4 w-4" />
                Generate (Locked Only)
              </Button>
            )}

            <Button variant="outline" onClick={onNewVersion} className="gap-2">
              <Save className="h-4 w-4" />
              New Version
            </Button>

            <Button variant="outline" onClick={onDuplicate} className="gap-2">
              <Copy className="h-4 w-4" />
              Duplicate
            </Button>

            <Button variant="outline" onClick={onExportJSON} className="gap-2">
              <Download className="h-4 w-4" />
              Export JSON
            </Button>

            <div className="w-px h-6 bg-border" />

            <Link href="/gallery">
              <Button variant="ghost" size="icon">
                <Grid3x3 className="h-4 w-4" />
              </Button>
            </Link>

            <Link href="/compare">
              <Button variant="ghost" size="icon">
                <GitCompare className="h-4 w-4" />
              </Button>
            </Link>

            <div className="w-px h-6 bg-border" />

            <Button 
              variant="outline" 
              onClick={onRunDemo}
              className="gap-2 bg-primary/10 hover:bg-primary/20"
            >
              <Play className="h-4 w-4" />
              Run Demo
            </Button>
          </div>
        </div>
  )
}
