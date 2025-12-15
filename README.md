# ShotSpec - Deterministic JSON-Native Visual Control for FIBO

> **JSON is the product. Images are derived artifacts.**

ShotSpec is a production-grade web application that provides structured, deterministic control over image generation using **Bria AI FIBO 2.3** via direct API integration. Unlike traditional prompt playgrounds, ShotSpec treats the JSON specification as the primary creative artifact, enabling version control, reproducibility, and programmatic image generation.

🌐 **Live Demo**: https://shotspec-app.netlify.app  
📦 **GitHub**: https://github.com/lochan027/shotspec

## 🎯 Core Principles

1. **JSON-First Architecture**: The specification is always visible, editable, and versioned
2. **Determinism**: Same ShotSpec JSON + same seed → reproducible image
3. **Selective Locking**: Lock camera, lighting, color, or composition to prevent drift
4. **Provider Abstraction**: Works offline with MockProvider or live with FIBO
5. **Server-Side Generation**: Hugging Face API token never exposed to client

## 🏗️ Architecture

### Tech Stack

- **Framework**: Next.js 16 (App Router with Turbopack)
- **Language**: TypeScript
- **Styling**: Tailwind CSS
- **UI Components**: shadcn/ui
- **State Management**: Zustand
- **Database**: Prisma + PostgreSQL (Neon serverless)
- **Editor**: Monaco Editor
- **Image Generation**: Bria AI FIBO 2.3 (direct API)
- **Hosting**: Netlify (production) / Vercel-compatible

### Project Structure

```
shotspec/
├── app/
│   ├── api/generate/          # Server-side generation endpoint
│   ├── compare/               # Version comparison view
│   ├── demo/                  # Automated demo mode
│   ├── gallery/               # Grid view of all versions
│   ├── v/[id]/               # Individual version detail
│   ├── layout.tsx            # Root layout with dark mode
│   ├── page.tsx              # Main 3-panel editor
│   └── globals.css           # Tailwind styles
├── components/
│   ├── editor/               # Editor-specific components
│   │   ├── EditorActions.tsx # Top toolbar
│   │   ├── JSONEditor.tsx    # Monaco-based JSON editor
│   │   ├── OutputPanel.tsx   # Generated image display
│   │   └── ShotSheet.tsx     # Human-readable summary
│   └── ui/                   # shadcn/ui components
├── lib/
│   ├── providers.ts          # MockProvider + FiboProvider
│   ├── translator.ts         # ShotSpec → FIBO prompt translation
│   ├── types.ts              # TypeScript types & Zod schemas
│   ├── utils.ts              # Utility functions
│   ├── store.ts              # Zustand state management
│   └── prisma.ts             # Prisma client singleton
├── prisma/
│   ├── schema.prisma         # Database schema
│   └── seed.ts               # Seed data (3 mock versions)
├── package.json
├── tsconfig.json
├── tailwind.config.ts
└── .env.local                # Environment variables
```

## 📐 ShotSpec JSON Schema

Every image is defined by a structured JSON specification:

```json
{
  "meta": {
    "project": "ShotSpec Demo",
    "version": "v1"
  },
  "subject": {
    "what": "athlete",
    "action": "tying shoes"
  },
  "scene": {
    "environment": "urban alley",
    "timeOfDay": "dusk"
  },
  "camera": {
    "shotType": "medium_closeup",
    "angle": "eye_level",
    "fov": 39
  },
  "composition": {
    "subjectPosition": "left_third"
  },
  "lighting": {
    "setup": "soft_key_rim",
    "contrast": "medium"
  },
  "color": {
    "palette": ["#1E1E1E", "#F5C77A"],
    "bitDepth": 16,
    "hdr": true
  },
  "output": {
    "aspectRatio": "16:9",
    "seed": "auto"
  }
}
```

### Validation Rules

- `bitDepth`: Must be `8` or `16`
- `seed`: Can be `"auto"` (deterministic) or a specific number
- `fov`: Number between 10-120
- Schema validated with Zod on client and server

## 🔌 Provider System

### MockProvider (Default)

- **Purpose**: Offline development, demo mode, testing
- **Behavior**: Generates SVG placeholders with spec metadata
- **Speed**: 800-1400ms (simulated)
- **Output**: Base64-encoded SVG with hash, seed, and visual preview

### BriaProvider (Production)

- **Purpose**: Production image generation via Bria AI
- **Model**: FIBO 2.3 via `engine.prod.bria-api.com`
- **Authentication**: Server-side only (`BRIA_API_KEY`)
- **Async Generation**: Polls status endpoint every 2 seconds
- **Rate Limiting**: 20 requests per minute (configurable)
- **Identity Anchoring**: Explicit subject descriptors for consistent character generation

### Translation Layer

ShotSpec → FIBO conversion happens server-side:

```typescript
translateShotSpec(spec, seed) → {
  prompt: "athlete tying shoes, in urban alley, during dusk, ...",
  seed: 42001,
  aspectRatio: "16:9"
}
```

This translation is **logged in development mode** for debugging.

## 🚀 Getting Started

### Prerequisites

- Node.js 18+
- npm or pnpm

### Installation

```bash
# Clone or navigate to the project
cd shotspec

# Install dependencies
npm install

# Setup database and seed data
npm run setup

# Start development server
npm run dev
```

### Environment Variables

Create `.env.local`:
Bria AI API Key (server-side only)
BRIA_API_KEY=your_bria_api_key_here

# Demo Mode (forces MockProvider - set to false for production)
NEXT_PUBLIC_DEMO_MODE=false

# Database (Neon PostgreSQL)
DATABASE_URL="postgresql://user:password@host/database?sslmode=require"
DIRECT_URL="postgresql://user:password@host/database?sslmode=require"
```

**For demo/offline mode**: Keep `NEXT_PUBLIC_DEMO_MODE=true`  
**For production**: Set valid `BRIA_API_KEY` and Neon database URLs, set demo mode to `false`

**Get your Bria API key**: Contact Bria AI or visit their developer portal
**For demo/offline mode**: Keep `NEXT_PUBLIC_DEMO_MODE=true`  
**For production**: Set valid `HF_API_TOKEN` and set demo mode to `false`

### Available Scripts

```bash
npm run dev          # Start dev server (http://localhost:3000)
npm run build        # Build for production
npm run start        # Start production server
npm run setup        # Setup database and seed
npm run prisma:studio # Open Prisma Studio (database GUI)
```

## 🎮 Demo Mode

**Automated demonstration** that showcases all features:

1. Visit `http://localhost:3000/demo`
2. Click "Run Demo"
3. Watch automated flow:
   - Load base template
   - Generate v1
   - Change color palette → v2
   - Lock palette
   - Change camera FOV → v3
   - Navigate to comparison view

**Result**: 3 versions with deterministic changes, demonstrating version control and selective locking.

## 🖥️ User Interface

### Main Editor (`/`)

**3-Panel Layout:**

- **Left**: Shot Sheet (human-readable summary)
- **Center**: Monaco JSON Editor with lock controls
- **Right**: Generated output with metadata

**Actions:**
- Generate - Full generation
- Generate (Locked Only) - Preserve locked sections
- New Version - Save current spec
- Duplicate Version - Clone for editing
- Export JSON - Download spec file
- Run Demo - Launch automated demo

**Keyboard Shortcuts:**
- `Cmd/Ctrl + Enter`: Generate
- `Cmd/Ctrl + S`: New Version

### Gallery (`/gallery`)

Grid view of all generated versions with:
- Thumbnail preview
- Label and timestamp
- Provider badge
- Seed and generation time

Click any version to view details.

### Compare (`/compare`)

Side-by-side comparison:
- Select Version A and Version B
- Visual image comparison
- JSON diff with syntax highlighting
- Auto-generated change summary:
  - "FOV changed 39→50"
  - "Color palette changed"
  - "Lighting changed soft_key_rim→three_point"

### Version Detail (`/v/[id]`)

Read-only view with:
- Full-resolution image
- Complete spec summary
- Full JSON
- "Clone to Editor" button

## 🔐 Lock System

**Prevent Drift**: Lock specific sections to preserve intent across iterations.

**Lockable Sections:**
- Camera
- Lighting
- Color
- Composition

**Behavior:**
- Locked sections cannot be edited
- Attempting to edit shows toast warning
- GreAPI Key Security**: `BRIA_API_KEY` is server-side only, never exposed to client
2. **Rate Limiting**: 20 requests/minute (adjustable in API route)
3. **Input Validation**: Zod schema validation on all specs
4. **SQL Safety**: Prisma provides SQL injection protection with parameterized queries
5. **Type Safety**: Full TypeScript coverage with strict mode
6. **Database Security**: Connection pooling with SSL for Neon PostgreSQL
1. **Token Security**: `HF_API_TOKEN` is server-side only, never sent to client
2. **Rate Limiting**: 20 requests/minute (adjustable in API route)
3. **Input Validation**: Zod schema validation on all specs
4. **SQL Safety**: Prisma provides SQL injection protection
5. **Type Safety**: Full TypeScript coverage

## 📊 Data Model

### ShotVersion (Prisma)
@db.Text // JSON as text (large field)
  specHash    String   // SHA-256 of canonical JSON
  imageBase64 String   @db.Text // base64 encoded image (large field)
  provider    String   // "mock" | "bria"
  seed        Int
  durationMs  Int
  
  @@index([createdAt])
  @@index([specHash])
}
```

**Database**: Deployed on Neon (serverless PostgreSQL) for production persistencepecHash    String   // SHA-256 of canonical JSON
  imageBase64 String   // base64 encoded image
  provider    String   // "mock" | "fibo"
  seed        Int
  durationMs  Int
}
```

## 🎯 For Judges: Why ShotSpec Matters

### The Problem with Prompts

Traditional image generation treats prompts as ephemeral strings. This creates:
- **No version control**: Can't track what changed
- **No reproducibility**: Same prompt ≠ same image
- **No programmatic control**: Can't integrate with tools
- **No structured data**: Can't query or analyze

### ShotSpec's Solution

1. **JSON as Source of Truth**: Every image is derived from a structured spec
2. **Deterministic Output**: Hash + seed = reproducibility
3. **Version Control**: Every change is tracked with metadata
4. **Selective Control**: Lock what matters, iterate on the rest
5. **API-First*Deployment

**Current Setup:**
- **Hosting**: Netlify (https://shotspec-app.netlify.app)
- **Database**: Neon PostgreSQL (serverless, persistent)
- **Binary Targets**: Prisma configured for Linux (`rhel-openssl-3.0.x`)
- **Environment**: All secrets managed via Netlify dashboard

**Deploy Steps:**
1. Push code to GitHub
2. Connect Netlify to repository
3. Set environment variables (BRIA_API_KEY, DATABASE_URL, DIRECT_URL)
4. Deploy automatically on push

**Scaling**: Provider abstraction supports multiple backends (Bria, Replicate, etc.)
- FIBO generates the image
- ShotSpec manages creative intent
- Translation layer bridges structured → natural language
- Judges can evaluate FIBO's output with perfect reproducibility

### Production Considerations

- **Vercel-Ready**: Deploy with `vercel deploy`
- **Database**: SQLite (dev) → PostgreSQL (prod)
- **Scaling**: Provider abstraction supports multiple backends
- **Cost**: MockProvider enables unlimited free testing

## 🔧 Customization

### Adding New Spec Fields

1. Update `ShotSpecSchema` in `lib/types.ts`
2. Extend translation in `lib/translator.ts`
3. Add UI controls in `components/editor/`

### Custom Providers

Implement `ImageProvider` abstract class:

```typescript
class CustomProvider extends ImageProvider {
  name = 'custom'
  
  async generate(translation: TranslatedPrompt): Promise<string> {
    // YouBRIA_API_KEY` is set correctly (contact Bria AI for access)
- Check rate limiting (max 20/min)
- Review Netlify function logs for detailed errors
- Ensure database connection is working (check DATABASE_URL)
}
```

### Styling
 (development)
npx prisma migrate reset

# Push schema to production
npx prisma db pushlobals.css` for dark mode colors
- All components use Tailwind + shadcn/ui

## 🐛 Troubleshooting

### "Invalid JSON" Error
- Check JSON syntax in Monaco editor
- Use auto-format (built-in)
- Validate against schema

### "Generation Failed"
- Verify `HF_API_TOKEN` is set correctly
- Check rate limiting (max 20/min)
- Review server logs for detailed errors

### Database Issues
```bash
# Reset database
rm prisma/dev.db
npm run setup
```

## 📝 License

MIT License - See LICENSE file for details

## 🤝 Contributing

This is a competition submission. For production use, consider:
- Adding authentication
- Implementing team collaboration
- Cloud storage for images
- Advanced diff visualization
- Batch generation workflows

---

**Built with precision. Designed for control.**

*ShotSpec: Because creative intent deserves structure.*
