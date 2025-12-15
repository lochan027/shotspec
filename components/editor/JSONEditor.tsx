'use client'

import { useRef, useEffect } from 'react'
import Editor from '@monaco-editor/react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Lock, Unlock } from 'lucide-react'
import { LockState } from '@/lib/types'
import { useToast } from '@/components/ui/use-toast'

interface JSONEditorProps {
  value: string
  onChange: (value: string) => void
  locks: LockState
  onToggleLock: (key: keyof LockState) => void
}

export function JSONEditor({ value, onChange, locks, onToggleLock }: JSONEditorProps) {
  const { toast } = useToast()

  const handleEditorChange = (newValue: string | undefined) => {
    if (!newValue) return

    // Check if attempting to edit locked sections
    try {
      const oldSpec = JSON.parse(value)
      const newSpec = JSON.parse(newValue)

      // Check each locked section
      if (locks.identity && JSON.stringify(oldSpec.identity) !== JSON.stringify(newSpec.identity)) {
        toast({
          title: 'Identity Locked',
          description: 'Identity is anchored and cannot be changed - this ensures consistency across shots',
          variant: 'destructive',
        })
        return
      }

      if (locks.subject && JSON.stringify(oldSpec.subject) !== JSON.stringify(newSpec.subject)) {
        toast({
          title: 'Section Locked',
          description: 'Subject section is locked and cannot be edited',
          variant: 'destructive',
        })
        return
      }

      if (locks.camera && JSON.stringify(oldSpec.camera) !== JSON.stringify(newSpec.camera)) {
        toast({
          title: 'Section Locked',
          description: 'Camera section is locked and cannot be edited',
          variant: 'destructive',
        })
        return
      }

      if (locks.lighting && JSON.stringify(oldSpec.lighting) !== JSON.stringify(newSpec.lighting)) {
        toast({
          title: 'Section Locked',
          description: 'Lighting section is locked and cannot be edited',
          variant: 'destructive',
        })
        return
      }

      if (locks.color && JSON.stringify(oldSpec.color) !== JSON.stringify(newSpec.color)) {
        toast({
          title: 'Section Locked',
          description: 'Color section is locked and cannot be edited',
          variant: 'destructive',
        })
        return
      }

      if (locks.composition && JSON.stringify(oldSpec.composition) !== JSON.stringify(newSpec.composition)) {
        toast({
          title: 'Section Locked',
          description: 'Composition section is locked and cannot be edited',
          variant: 'destructive',
        })
        return
      }

      onChange(newValue)
    } catch (e) {
      // Invalid JSON, allow editing to fix
      onChange(newValue)
    }
  }

  const lockButtons = [
    { key: 'identity' as const, label: 'Identity' },
    { key: 'subject' as const, label: 'Subject' },
    { key: 'camera' as const, label: 'Camera' },
    { key: 'lighting' as const, label: 'Lighting' },
    { key: 'color' as const, label: 'Color' },
    { key: 'composition' as const, label: 'Composition' },
  ]

  return (
    <Card className="h-full flex flex-col">
      <CardHeader className="pb-3">
        <CardTitle className="text-lg mb-2">JSON Editor</CardTitle>
        <div className="flex flex-wrap gap-1.5">
          {lockButtons.map(({ key, label }) => (
            <Button
              key={key}
              variant={locks[key] ? 'default' : 'outline'}
              size="sm"
              onClick={() => onToggleLock(key)}
              className="gap-1 h-7 px-2 text-xs"
            >
              {locks[key] ? <Lock className="h-3 w-3" /> : <Unlock className="h-3 w-3" />}
              {label}
            </Button>
          ))}
        </div>
      </CardHeader>
      <CardContent className="flex-1 p-0 overflow-hidden">
        <Editor
          height="100%"
          defaultLanguage="json"
          value={value}
          onChange={handleEditorChange}
          theme="vs-dark"
          options={{
            minimap: { enabled: false },
            fontSize: 13,
            lineNumbers: 'on',
            scrollBeyondLastLine: false,
            automaticLayout: true,
            tabSize: 2,
            formatOnPaste: true,
            formatOnType: true,
          }}
        />
      </CardContent>
    </Card>
  )
}
