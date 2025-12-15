'use client'

import { useEffect, useState } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import Link from 'next/link'
import { ArrowLeft, Copy } from 'lucide-react'
import { useParams, useRouter } from 'next/navigation'
import { ShotVersionWithSpec } from '@/lib/types'
import { formatDuration, extractSummary } from '@/lib/utils'
import { useEditorStore } from '@/lib/store'
import { useToast } from '@/components/ui/use-toast'

export default function VersionPage() {
  const params = useParams()
  const router = useRouter()
  const { toast } = useToast()
  
  const [version, setVersion] = useState<ShotVersionWithSpec | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchVersion()
  }, [params.id])

  const fetchVersion = async () => {
    try {
      const response = await fetch('/api/generate')
      if (response.ok) {
        const versions = await response.json()
        const found = versions.find((v: ShotVersionWithSpec) => v.id === params.id)
        setVersion(found || null)
      }
    } catch (error) {
      console.error('Failed to load version:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleCloneToEditor = () => {
    if (version) {
      useEditorStore.getState().loadVersion(version)
      router.push('/editor')
      toast({
        title: 'Version Loaded',
        description: 'Version cloned to editor',
      })
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <p className="text-muted-foreground">Loading...</p>
      </div>
    )
  }

  if (!version) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <p className="text-muted-foreground mb-4">Version not found</p>
          <Link href="/gallery">
            <Button>Back to Gallery</Button>
          </Link>
        </div>
      </div>
    )
  }

  const summary = extractSummary(version.spec)

  return (
    <div className="min-h-screen bg-background">
      <div className="border-b bg-card">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <Link href="/gallery">
                <Button variant="ghost" size="icon">
                  <ArrowLeft className="h-4 w-4" />
                </Button>
              </Link>
              <div>
                <h1 className="text-2xl font-bold">{version.label}</h1>
                <p className="text-sm text-muted-foreground">
                  {new Date(version.createdAt).toLocaleString()}
                </p>
              </div>
            </div>
            <Button onClick={handleCloneToEditor} className="gap-2">
              <Copy className="h-4 w-4" />
              Clone to Editor
            </Button>
          </div>
        </div>
      </div>

      <div className="container mx-auto px-4 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Image */}
          <Card>
            <CardContent className="p-6">
              <div className="aspect-video bg-muted rounded-lg overflow-hidden mb-4">
                <img
                  src={version.imageBase64}
                  alt={version.label}
                  className="w-full h-full object-contain"
                />
              </div>
              <div className="flex items-center gap-2 flex-wrap">
                <Badge variant="secondary">{version.provider}</Badge>
                <Badge variant="outline">Seed: {version.seed}</Badge>
                <Badge variant="outline">{formatDuration(version.durationMs)}</Badge>
              </div>
            </CardContent>
          </Card>

          {/* Spec Summary */}
          <Card>
            <CardHeader>
              <CardTitle>Specification</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <h4 className="text-xs font-semibold text-muted-foreground uppercase mb-1">
                  Subject
                </h4>
                <p className="text-sm">{summary.subject}</p>
              </div>

              <div>
                <h4 className="text-xs font-semibold text-muted-foreground uppercase mb-1">
                  Scene
                </h4>
                <p className="text-sm">{summary.scene}</p>
              </div>

              <div>
                <h4 className="text-xs font-semibold text-muted-foreground uppercase mb-1">
                  Camera
                </h4>
                <p className="text-sm">{summary.camera}</p>
              </div>

              <div>
                <h4 className="text-xs font-semibold text-muted-foreground uppercase mb-1">
                  Lighting
                </h4>
                <p className="text-sm">{summary.lighting}</p>
              </div>

              <div>
                <h4 className="text-xs font-semibold text-muted-foreground uppercase mb-1">
                  Color Palette
                </h4>
                <div className="flex flex-wrap gap-2">
                  {version.spec.color.palette.map((color, i) => (
                    <div key={i} className="flex items-center gap-2">
                      <div
                        className="w-8 h-8 rounded border border-border"
                        style={{ backgroundColor: color }}
                      />
                      <span className="text-xs font-mono">{color}</span>
                    </div>
                  ))}
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Full JSON */}
          <Card className="lg:col-span-2">
            <CardHeader>
              <CardTitle>Full JSON Specification</CardTitle>
            </CardHeader>
            <CardContent>
              <pre className="bg-muted p-4 rounded-lg overflow-auto text-xs">
                {JSON.stringify(version.spec, null, 2)}
              </pre>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}
