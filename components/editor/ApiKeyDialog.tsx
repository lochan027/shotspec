'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog'
import { Key, Info } from 'lucide-react'
import { useToast } from '@/components/ui/use-toast'

interface ApiKeyDialogProps {
  onApiKeySet: (apiKey: string | null) => void
  currentApiKey: string | null
}

export function ApiKeyDialog({ onApiKeySet, currentApiKey }: ApiKeyDialogProps) {
  const [open, setOpen] = useState(false)
  const [apiKey, setApiKey] = useState('')
  const { toast } = useToast()

  const handleSave = () => {
    if (apiKey.trim()) {
      onApiKeySet(apiKey.trim())
      toast({
        title: 'API Key Set',
        description: 'Your custom Hugging Face API key has been configured',
      })
    } else {
      onApiKeySet(null)
      toast({
        title: 'Using Demo Key',
        description: 'Switched back to demo API key',
      })
    }
    setOpen(false)
    setApiKey('')
  }

  const handleUseDemoKey = () => {
    onApiKeySet(null)
    toast({
      title: 'Using Demo Key',
      description: 'Switched to demo API key for quick testing',
    })
    setOpen(false)
    setApiKey('')
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="outline" size="sm" className="gap-2">
          <Key className="h-4 w-4" />
          {currentApiKey ? 'Custom Key' : 'Demo Key'}
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Hugging Face API Key</DialogTitle>
          <DialogDescription>
            Configure your API key for FIBO image generation
          </DialogDescription>
        </DialogHeader>
        <div className="space-y-4">
          <div className="bg-muted p-4 rounded-lg space-y-2">
            <div className="flex items-start gap-2">
              <Info className="h-4 w-4 mt-0.5 text-blue-500" />
              <div className="text-sm">
                <p className="font-semibold mb-1">Two Options:</p>
                <ul className="list-disc list-inside space-y-1 text-muted-foreground">
                  <li>Use our demo key (limited usage)</li>
                  <li>Provide your own key for unlimited access</li>
                </ul>
              </div>
            </div>
          </div>

          <div>
            <label className="text-sm font-medium mb-2 block">
              Your Hugging Face API Key
            </label>
            <Input
              type="password"
              placeholder="hf_..."
              value={apiKey}
              onChange={(e) => setApiKey(e.target.value)}
              className="font-mono"
            />
            <p className="text-xs text-muted-foreground mt-1">
              Get your key from{' '}
              <a
                href="https://huggingface.co/settings/tokens"
                target="_blank"
                rel="noopener noreferrer"
                className="text-primary hover:underline"
              >
                huggingface.co/settings/tokens
              </a>
            </p>
          </div>

          <div className="flex gap-2">
            <Button onClick={handleSave} className="flex-1">
              {apiKey.trim() ? 'Use Custom Key' : 'Clear Key'}
            </Button>
            <Button onClick={handleUseDemoKey} variant="outline" className="flex-1">
              Use Demo Key
            </Button>
          </div>

          {currentApiKey && (
            <p className="text-xs text-center text-green-600">
              ✓ Custom API key is currently active
            </p>
          )}
        </div>
      </DialogContent>
    </Dialog>
  )
}
