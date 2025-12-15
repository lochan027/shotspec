'use client'

import { useEffect, useState } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Logo } from '@/components/ui/logo'
import Link from 'next/link'
import { ArrowLeft, ExternalLink } from 'lucide-react'
import { ShotVersionWithSpec } from '@/lib/types'
import { formatDuration } from '@/lib/utils'

export default function GalleryPage() {
  const [versions, setVersions] = useState<ShotVersionWithSpec[]>([])
  const [loading, setLoading] = useState(true)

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
    } finally {
      setLoading(false)
    }
  }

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
                <h1 className="text-2xl font-bold">Gallery</h1>
                <p className="text-sm text-muted-foreground">
                  All generated versions
                </p>
              </div>
            </div>
            <Link href="/compare">
              <Button variant="outline">Compare Versions</Button>
            </Link>
          </div>
        </div>
      </div>

      <div className="container mx-auto px-4 py-8">
        {loading ? (
          <p className="text-center text-muted-foreground">Loading...</p>
        ) : versions.length === 0 ? (
          <p className="text-center text-muted-foreground">
            No versions yet. Generate your first image!
          </p>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {versions.map((version) => (
              <Link key={version.id} href={`/v/${version.id}`}>
                <Card className="hover:border-primary transition-colors cursor-pointer">
                  <CardHeader className="pb-3">
                    <CardTitle className="text-base">{version.label}</CardTitle>
                    <p className="text-xs text-muted-foreground">
                      {new Date(version.createdAt).toLocaleString()}
                    </p>
                  </CardHeader>
                  <CardContent>
                    <div className="aspect-video bg-muted rounded-lg overflow-hidden mb-3">
                      <img
                        src={version.imageBase64}
                        alt={version.label}
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <div className="flex items-center gap-2 flex-wrap">
                      <Badge variant="secondary">{version.provider}</Badge>
                      <Badge variant="outline">Seed: {version.seed}</Badge>
                      <Badge variant="outline">{formatDuration(version.durationMs)}</Badge>
                    </div>
                  </CardContent>
                </Card>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
