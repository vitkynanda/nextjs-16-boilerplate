# Lexical Editor Block (Editor-X)

Rich text editor dengan fitur lengkap menggunakan Lexical framework.

## Features

✅ Rich text formatting (Bold, Italic, Underline, Strikethrough)
✅ Heading levels (H1, H2, H3)
✅ Lists (Bulleted, Numbered, Checklist)
✅ Code blocks with syntax highlighting
✅ Tables with dynamic rows/columns
✅ Images with resize
✅ Embeds (YouTube, Twitter)
✅ Columns layout
✅ Link editing
✅ Font family & size
✅ Text color & background
✅ Alignment options
✅ Speech to text
✅ Markdown shortcuts
✅ Import/Export
✅ Undo/Redo
✅ Responsive design

## Usage

### 1. Editor Mode (For Editing)

```tsx
"use client"

import { useState } from "react"
import { Editor } from "@/components/blocks/editor-x/editor"
import type { SerializedEditorState } from "lexical"

export default function EditorPage() {
  const [content, setContent] = useState<SerializedEditorState | null>(null)

  const handleSave = async (json: SerializedEditorState) => {
    // Save to database
    await fetch("/api/content", {
      method: "POST",
      body: JSON.stringify({ content: json }),
    })
  }

  return (
    <div className="container mx-auto py-8">
      <Editor
        editorSerializedState={content}
        onSerializedChange={handleSave}
      />
    </div>
  )
}
```

### 2. Viewer Mode (Read-only Display)

```tsx
import { EditorViewer } from "@/components/blocks/editor-x"

export default async function ViewPage({ params }: { params: { id: string } }) {
  // Load from database
  const data = await db.content.findUnique({ where: { id: params.id } })

  return (
    <div className="container mx-auto py-8">
      <h1>View Content</h1>
      <EditorViewer content={data.content} />
    </div>
  )
}
```

**Note:** `EditorViewer` is automatically wrapped with `next/dynamic` for SSR safety.

### 3. Convert JSON to HTML (Server-side)

```tsx
import { lexicalJsonToHtmlSync } from "@/components/blocks/editor-x/utils/json-to-html"

export default async function Page() {
  const data = await db.content.findUnique({ where: { id: "123" } })
  const html = lexicalJsonToHtmlSync(data.content)

  return <div dangerouslySetInnerHTML={{ __html: html }} />
}
```

### 4. Dual Storage (JSON + HTML)

```tsx
"use client"

import { useState } from "react"
import { Editor } from "@/components/blocks/editor-x/editor"
import { lexicalJsonToHtmlSync } from "@/components/blocks/editor-x/utils/json-to-html"

export default function EditorPage() {
  const handleSave = async (json: SerializedEditorState) => {
    // Convert to HTML
    const html = lexicalJsonToHtmlSync(json)

    // Save both JSON and HTML
    await fetch("/api/content", {
      method: "POST",
      body: JSON.stringify({
        content_json: json, // for editing
        content_html: html, // for display
      }),
    })
  }

  return <Editor onSerializedChange={handleSave} />
}
```

## Database Schema Example

```prisma
model Content {
  id           String   @id @default(cuid())
  title        String
  content_json Json     // Lexical SerializedEditorState
  content_html String   @db.Text // HTML for display
  createdAt    DateTime @default(now())
  updatedAt    DateTime @updatedAt
}
```

## API Route Example

```ts
// app/api/content/route.ts
import { NextResponse } from "next/server"
import { db } from "@/lib/db"

export async function POST(req: Request) {
  const { content_json, content_html } = await req.json()

  const content = await db.content.create({
    data: {
      content_json,
      content_html,
    },
  })

  return NextResponse.json(content)
}

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url)
  const id = searchParams.get("id")

  const content = await db.content.findUnique({
    where: { id },
  })

  return NextResponse.json(content)
}
```

## Responsive Design

Editor sudah dioptimasi untuk berbagai ukuran layar:

- **Mobile** (< 640px): Compact toolbar dengan wrap, minimal padding
- **Tablet** (640px - 1024px): Medium toolbar, comfortable spacing
- **Desktop** (> 1024px): Full toolbar dengan semua fitur visible

## Components Structure

```
editor-x/
├── editor.tsx           # Main editor wrapper
├── plugins.tsx          # All editor plugins
├── nodes.ts            # Custom Lexical nodes
├── editor-viewer.tsx   # Read-only HTML viewer
├── utils/
│   └── json-to-html.ts # JSON to HTML converter
└── README.md           # This file
```

## Performance Notes

- Editor plugins are lazy-loaded with `next/dynamic` for better performance
- SSR is disabled for plugins to prevent browser API issues
- Headless editor is used for JSON to HTML conversion (no DOM overhead)

## Troubleshooting

### Error: "window is not defined"
✅ Fixed - Editor and Plugins use `next/dynamic` with `ssr: false`

### Warning: "setState synchronously within an effect"
✅ Fixed - EditorViewer now uses `useMemo` instead of `useEffect` + `setState`

### Content not rendering correctly
- Make sure you're using the same `nodes` configuration when converting JSON to HTML
- Check that all custom node types are registered

### Speech-to-text not working
- Requires HTTPS in production
- Only works in browsers that support Web Speech API (Chrome, Edge)

### EditorViewer not showing content
- Check browser console for errors
- Ensure `content` prop is valid SerializedEditorState JSON
- EditorViewer is client-side only (wrapped with `next/dynamic`)

## License

MIT
