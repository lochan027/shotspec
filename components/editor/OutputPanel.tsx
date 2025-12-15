'use client'

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Download, Loader2 } from 'lucide-react'
import { formatDuration } from '@/lib/utils'

interface OutputPanelProps {
  imageBase64: string | null
  seed: number | null
  provider: string | null
  durationMs: number | null
  isGenerating: boolean
}

export function OutputPanel({
  imageBase64,
  seed,
  provider,
  durationMs,
  isGenerating,
}: OutputPanelProps) {
  const handleDownload = () => {
    if (!imageBase64) return

    const link = document.createElement('a')
    link.href = imageBase64
    link.download = `shotspec-${seed}-${Date.now()}.png`
    link.click()
  }

  return (
    <Card className="h-full flex flex-col">
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <CardTitle className="text-lg">Output</CardTitle>
          {imageBase64 && (
            <Button variant="outline" size="sm" onClick={handleDownload}>
              <Download className="h-4 w-4 mr-2" />
              Download
            </Button>
          )}
        </div>
      </CardHeader>
      <CardContent className="flex-1 flex flex-col">
        {isGenerating ? (
          <div className="flex-1 flex items-center justify-center">
            <div className="text-center">
              <Loader2 className="h-8 w-8 animate-spin mx-auto mb-4 text-primary" />
              <p className="text-sm text-muted-foreground">Generating image...</p>
            </div>
          </div>
        ) : imageBase64 ? (
          <>
            <div className="flex-1 flex items-center justify-center bg-muted rounded-lg overflow-hidden mb-4">
              <img
                src={imageBase64}
                alt="Generated output"
                className="max-w-full max-h-full object-contain"
              />
            </div>
            <div className="space-y-2">
              <div className="flex items-center gap-2 text-sm">
                <span className="text-muted-foreground">Seed:</span>
                <code className="bg-muted px-2 py-1 rounded text-xs">{seed}</code>
              </div>
              <div className="flex items-center gap-2 text-sm">
                <span className="text-muted-foreground">Provider:</span>
                <Badge variant="secondary">{provider}</Badge>
              </div>
              {durationMs && (
                <div className="flex items-center gap-2 text-sm">
                  <span className="text-muted-foreground">Generation Time:</span>
                  <span>{formatDuration(durationMs)}</span>
                </div>
              )}
            </div>
          </>
        ) : (
          <div className="flex-1 flex items-center justify-center">
            <p className="text-sm text-muted-foreground">No image generated yet</p>
          </div>
        )}
      </CardContent>
    </Card>
  )
}
