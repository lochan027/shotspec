import { create } from 'zustand'
import { ShotSpec, LockState, ShotVersionWithSpec } from '@/lib/types'

interface EditorState {
  // Current spec being edited
  currentSpec: ShotSpec | null
  currentSpecString: string
  
  // Lock state
  locks: LockState
  
  // Current generation
  currentImage: string | null
  currentSeed: number | null
  currentProvider: string | null
  currentDurationMs: number | null
  isGenerating: boolean
  
  // Versions
  versions: ShotVersionWithSpec[]
  selectedVersionId: string | null
  
  // Actions
  setCurrentSpec: (spec: ShotSpec) => void
  setCurrentSpecString: (json: string) => void
  toggleLock: (key: keyof LockState) => void
  setLocks: (locks: LockState) => void
  
  setGenerating: (generating: boolean) => void
  setGenerationResult: (result: {
    imageBase64: string
    seed: number
    provider: string
    durationMs: number
  }) => void
  
  setVersions: (versions: ShotVersionWithSpec[]) => void
  addVersion: (version: ShotVersionWithSpec) => void
  selectVersion: (id: string | null) => void
  loadVersion: (version: ShotVersionWithSpec) => void
  
  reset: () => void
}

const defaultSpec: ShotSpec = {
  meta: { project: 'ShotSpec Demo', version: 'v1' },
  identity: {
    id: 'athlete_01',
    description: 'male athlete, mid 20s, lean athletic build, short dark hair, clean-shaven',
    wardrobe: 'black compression shirt, dark running shoes',
  },
  subject: { what: 'athlete', action: 'tying shoes' },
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

export const useEditorStore = create<EditorState>((set, get) => ({
  currentSpec: defaultSpec,
  currentSpecString: JSON.stringify(defaultSpec, null, 2),
  
  locks: {
    identity: false,
    subject: false,
    camera: false,
    lighting: false,
    color: false,
    composition: false,
  },
  
  currentImage: null,
  currentSeed: null,
  currentProvider: null,
  currentDurationMs: null,
  isGenerating: false,
  
  versions: [],
  selectedVersionId: null,
  
  setCurrentSpec: (spec) => set({ 
    currentSpec: spec,
    currentSpecString: JSON.stringify(spec, null, 2)
  }),
  
  setCurrentSpecString: (json) => set({ currentSpecString: json }),
  
  toggleLock: (key) => set((state) => ({
    locks: { ...state.locks, [key]: !state.locks[key] }
  })),
  
  setLocks: (locks) => set({ locks }),
  
  setGenerating: (generating) => set({ isGenerating: generating }),
  
  setGenerationResult: (result) => set({
    currentImage: result.imageBase64,
    currentSeed: result.seed,
    currentProvider: result.provider,
    currentDurationMs: result.durationMs,
    isGenerating: false,
  }),
  
  setVersions: (versions) => set({ versions }),
  
  addVersion: (version) => set((state) => ({
    versions: [version, ...state.versions]
  })),
  
  selectVersion: (id) => set({ selectedVersionId: id }),
  
  loadVersion: (version) => set({
    currentSpec: version.spec,
    currentSpecString: JSON.stringify(version.spec, null, 2),
    currentImage: version.imageBase64,
    currentSeed: version.seed,
    currentProvider: version.provider,
    currentDurationMs: version.durationMs,
    selectedVersionId: version.id,
  }),
  
  reset: () => set({
    currentSpec: defaultSpec,
    currentSpecString: JSON.stringify(defaultSpec, null, 2),
    locks: { identity: false, subject: false, camera: false, lighting: false, color: false, composition: false },
    currentImage: null,
    currentSeed: null,
    currentProvider: null,
    currentDurationMs: null,
    isGenerating: false,
    selectedVersionId: null,
  }),
}))
