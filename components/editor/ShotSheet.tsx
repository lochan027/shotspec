'use client'

import { ShotSpec } from '@/lib/types'
import { extractSummary } from '@/lib/utils'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'

interface ShotSheetProps {
  spec: ShotSpec | null
}

export function ShotSheet({ spec }: ShotSheetProps) {
  if (!spec) {
    return (
      <Card className="h-full">
        <CardHeader>
          <CardTitle className="text-lg">Shot Sheet</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-muted-foreground">No spec loaded</p>
        </CardContent>
      </Card>
    )
  }

  const summary = extractSummary(spec)

  return (
    <Card className="h-full overflow-auto">
      <CardHeader>
        <CardTitle className="text-lg">Shot Sheet</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Subject */}
        <div>
          <h4 className="text-xs font-semibold text-muted-foreground uppercase mb-1">
            Subject
          </h4>
          <p className="text-sm">{summary.subject}</p>
        </div>

        {/* Scene */}
        <div>
          <h4 className="text-xs font-semibold text-muted-foreground uppercase mb-1">
            Scene
          </h4>
          <p className="text-sm">{summary.scene}</p>
        </div>

        {/* Camera */}
        <div>
          <h4 className="text-xs font-semibold text-muted-foreground uppercase mb-1">
            Camera
          </h4>
          <p className="text-sm">{summary.camera}</p>
        </div>

        {/* Composition */}
        <div>
          <h4 className="text-xs font-semibold text-muted-foreground uppercase mb-1">
            Composition
          </h4>
          <p className="text-sm capitalize">{summary.composition.replace(/_/g, ' ')}</p>
        </div>

        {/* Lighting */}
        <div>
          <h4 className="text-xs font-semibold text-muted-foreground uppercase mb-1">
            Lighting
          </h4>
          <p className="text-sm">{summary.lighting}</p>
        </div>

        {/* Color */}
        <div>
          <h4 className="text-xs font-semibold text-muted-foreground uppercase mb-1">
            Color Palette
          </h4>
          <div className="flex flex-wrap gap-2 mb-2">
            {spec.color.palette.map((color, i) => (
              <div key={i} className="flex items-center gap-2">
                <div
                  className="w-8 h-8 rounded border border-border"
                  style={{ backgroundColor: color }}
                />
                <span className="text-xs font-mono">{color}</span>
              </div>
            ))}
          </div>
          <div className="flex gap-2 mt-2">
            {summary.hdr && <Badge variant="secondary">HDR</Badge>}
            <Badge variant="secondary">{summary.bitDepth}-bit</Badge>
          </div>
        </div>

        {/* Output */}
        <div>
          <h4 className="text-xs font-semibold text-muted-foreground uppercase mb-1">
            Output
          </h4>
          <p className="text-sm">Aspect Ratio: {summary.aspectRatio}</p>
        </div>
      </CardContent>
    </Card>
  )
}
