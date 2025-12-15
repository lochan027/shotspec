'use client'

import { useEffect, useState } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Logo } from '@/components/ui/logo'
import Link from 'next/link'
import { ArrowLeft } from 'lucide-react'
import { ShotVersionWithSpec, ShotSpec } from '@/lib/types'
import * as Diff from 'diff'

export default function ComparePage() {
  const [versions, setVersions] = useState<ShotVersionWithSpec[]>([])
  const [versionA, setVersionA] = useState<ShotVersionWithSpec | null>(null)
  const [versionB, setVersionB] = useState<ShotVersionWithSpec | null>(null)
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
        if (data.length >= 2) {
          setVersionA(data[0])
          setVersionB(data[1])
        }
      }
    } catch (error) {
      console.error('Failed to load versions:', error)
    } finally {
      setLoading(false)
    }
  }

  const getDiff = () => {
    if (!versionA || !versionB) return []

    const jsonA = JSON.stringify(versionA.spec, null, 2)
    const jsonB = JSON.stringify(versionB.spec, null, 2)

    return Diff.diffLines(jsonA, jsonB)
  }

  const getChangeSummary = () => {
    if (!versionA || !versionB) return ''

    const changes: string[] = []
    const specA = versionA.spec
    const specB = versionB.spec

    // Check camera
    if (JSON.stringify(specA.camera) !== JSON.stringify(specB.camera)) {
      if (specA.camera.fov !== specB.camera.fov) {
        changes.push(`FOV changed ${specA.camera.fov}→${specB.camera.fov}`)
      }
      if (specA.camera.shotType !== specB.camera.shotType) {
        changes.push(`Shot type changed ${specA.camera.shotType}→${specB.camera.shotType}`)
      }
      if (specA.camera.angle !== specB.camera.angle) {
        changes.push(`Angle changed ${specA.camera.angle}→${specB.camera.angle}`)
      }
    }

    // Check lighting
    if (JSON.stringify(specA.lighting) !== JSON.stringify(specB.lighting)) {
      changes.push(`Lighting changed ${specA.lighting.setup}→${specB.lighting.setup}`)
    }

    // Check color
    if (JSON.stringify(specA.color.palette) !== JSON.stringify(specB.color.palette)) {
      changes.push('Color palette changed')
    }

    // Check composition
    if (specA.composition.subjectPosition !== specB.composition.subjectPosition) {
      changes.push(`Composition changed ${specA.composition.subjectPosition}→${specB.composition.subjectPosition}`)
    }

    return changes.length > 0 ? changes.join(', ') : 'No changes detected'
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <p className="text-muted-foreground">Loading...</p>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-background">
      <div className="border-b bg-card">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center gap-4">
            <Logo />
            <div className="h-6 w-px bg-border" />
            <Link href="/">
              <Button variant="ghost" size="icon">
                <ArrowLeft className="h-4 w-4" />
              </Button>
            </Link>
            <div>
              <h1 className="text-2xl font-bold">Compare Versions</h1>
              <p className="text-sm text-muted-foreground">
                Side-by-side comparison with JSON diff
              </p>
            </div>
          </div>
        </div>
      </div>

      <div className="container mx-auto px-4 py-8">
        {versions.length < 2 ? (
          <p className="text-center text-muted-foreground">
            Need at least 2 versions to compare
          </p>
        ) : (
          <div className="space-y-6">
            {/* Version Selectors */}
            <div className="grid grid-cols-2 gap-4">
              <Card>
                <CardHeader>
                  <CardTitle className="text-base">Version A</CardTitle>
                </CardHeader>
                <CardContent>
                  <select
                    className="w-full p-2 rounded bg-muted"
                    value={versionA?.id || ''}
                    onChange={(e) => {
                      const v = versions.find((v) => v.id === e.target.value)
                      setVersionA(v || null)
                    }}
                  >
                    {versions.map((v) => (
                      <option key={v.id} value={v.id}>
                        {v.label}
                      </option>
                    ))}
                  </select>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="text-base">Version B</CardTitle>
                </CardHeader>
                <CardContent>
                  <select
                    className="w-full p-2 rounded bg-muted"
                    value={versionB?.id || ''}
                    onChange={(e) => {
                      const v = versions.find((v) => v.id === e.target.value)
                      setVersionB(v || null)
                    }}
                  >
                    {versions.map((v) => (
                      <option key={v.id} value={v.id}>
                        {v.label}
                      </option>
                    ))}
                  </select>
                </CardContent>
              </Card>
            </div>

            {versionA && versionB && (
              <>
                {/* Change Summary */}
                <Card>
                  <CardHeader>
                    <CardTitle className="text-base">Change Summary</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-sm">{getChangeSummary()}</p>
                  </CardContent>
                </Card>

                {/* Side by Side Images */}
                <div className="grid grid-cols-2 gap-4">
                  <Card>
                    <CardHeader>
                      <CardTitle className="text-base">{versionA.label}</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="aspect-video bg-muted rounded-lg overflow-hidden mb-3">
                        <img
                          src={versionA.imageBase64}
                          alt={versionA.label}
                          className="w-full h-full object-contain"
                        />
                      </div>
                      <div className="flex gap-2">
                        <Badge variant="secondary">{versionA.provider}</Badge>
                        <Badge variant="outline">Seed: {versionA.seed}</Badge>
                      </div>
                    </CardContent>
                  </Card>

                  <Card>
                    <CardHeader>
                      <CardTitle className="text-base">{versionB.label}</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="aspect-video bg-muted rounded-lg overflow-hidden mb-3">
                        <img
                          src={versionB.imageBase64}
                          alt={versionB.label}
                          className="w-full h-full object-contain"
                        />
                      </div>
                      <div className="flex gap-2">
                        <Badge variant="secondary">{versionB.provider}</Badge>
                        <Badge variant="outline">Seed: {versionB.seed}</Badge>
                      </div>
                    </CardContent>
                  </Card>
                </div>

                {/* JSON Diff */}
                <Card>
                  <CardHeader>
                    <CardTitle className="text-base">JSON Diff</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <pre className="bg-muted p-4 rounded-lg overflow-auto text-xs">
                      {getDiff().map((part, i) => (
                        <span
                          key={i}
                          style={{
                            backgroundColor: part.added
                              ? '#22c55e20'
                              : part.removed
                              ? '#ef444420'
                              : 'transparent',
                            color: part.added
                              ? '#22c55e'
                              : part.removed
                              ? '#ef4444'
                              : 'inherit',
                          }}
                        >
                          {part.value}
                        </span>
                      ))}
                    </pre>
                  </CardContent>
                </Card>
              </>
            )}
          </div>
        )}
      </div>
    </div>
  )
}
