"use client"

/**
 * Example Usage - Lexical Editor
 * This file demonstrates how to use the Editor and EditorViewer components
 */

import { useState } from "react"
import { SerializedEditorState } from "lexical"

import { Editor, EditorViewer } from "@/components/blocks/editor-x"
import { lexicalJsonToHtmlSync } from "@/components/blocks/editor-x/utils/json-to-html"
import { Button } from "@/components/ui/button"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"

export default function EditorUsageExample() {
  const [editorContent, setEditorContent] =
    useState<SerializedEditorState | null>(null)
  const [savedContent, setSavedContent] =
    useState<SerializedEditorState | null>(null)
  const [htmlOutput, setHtmlOutput] = useState<string>("")

  // Handle content changes
  const handleContentChange = (json: SerializedEditorState) => {
    setEditorContent(json)
    console.log("Editor content changed:", json)
  }

  // Simulate save to database
  const handleSave = () => {
    if (editorContent) {
      // In real app, this would be an API call
      setSavedContent(editorContent)

      // Generate HTML version
      const html = lexicalJsonToHtmlSync(editorContent)
      setHtmlOutput(html)

      alert("Content saved! (Check console for JSON and HTML)")
      console.log("Saved JSON:", editorContent)
      console.log("Generated HTML:", html)
    }
  }

  // Simulate load from database
  const handleLoad = () => {
    if (savedContent) {
      setEditorContent(savedContent)
      alert("Content loaded from saved state!")
    } else {
      alert("No saved content yet. Save something first!")
    }
  }

  // Clear editor
  const handleClear = () => {
    setEditorContent(null)
    alert("Editor cleared!")
  }

  return (
    <div className="container mx-auto space-y-4 py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold">Lexical Editor - Example Usage</h1>
        <p className="text-muted-foreground mt-2">
          Demonstrates editor, viewer, and JSON to HTML conversion
        </p>
      </div>

      {/* Action Buttons */}
      <div className="flex flex-wrap gap-2">
        <Button onClick={handleSave} variant="default">
          💾 Save Content
        </Button>
        <Button onClick={handleLoad} variant="secondary">
          📂 Load Content
        </Button>
        <Button onClick={handleClear} variant="outline">
          🗑️ Clear Editor
        </Button>
      </div>

      {/* Tabs for different views */}
      <Tabs defaultValue="editor" className="w-full">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="editor">Editor</TabsTrigger>
          <TabsTrigger value="viewer">Viewer (HTML)</TabsTrigger>
          <TabsTrigger value="json">JSON Output</TabsTrigger>
          <TabsTrigger value="html">HTML Output</TabsTrigger>
        </TabsList>

        {/* Editor Tab */}
        <TabsContent value="editor" className="space-y-4">
          <div className="rounded-lg border p-4">
            <h2 className="mb-4 text-xl font-semibold">Edit Mode</h2>
            <Editor
              editorSerializedState={editorContent}
              onSerializedChange={handleContentChange}
            />
          </div>
        </TabsContent>

        {/* Viewer Tab */}
        <TabsContent value="viewer" className="space-y-4">
          <div className="rounded-lg border p-4">
            <h2 className="mb-4 text-xl font-semibold">
              View Mode (Read-only HTML Render)
            </h2>
            {savedContent ? (
              <EditorViewer content={savedContent} />
            ) : (
              <div className="text-muted-foreground rounded-md bg-muted p-8 text-center">
                <p>No saved content yet.</p>
                <p className="text-sm">
                  Write something in the editor and click "Save Content"
                </p>
              </div>
            )}
          </div>
        </TabsContent>

        {/* JSON Output Tab */}
        <TabsContent value="json" className="space-y-4">
          <div className="rounded-lg border p-4">
            <h2 className="mb-4 text-xl font-semibold">
              JSON Output (SerializedEditorState)
            </h2>
            <pre className="bg-muted max-h-96 overflow-auto rounded-md p-4 text-sm">
              {editorContent
                ? JSON.stringify(editorContent, null, 2)
                : "// No content yet"}
            </pre>
            <p className="text-muted-foreground mt-4 text-sm">
              This JSON format is what you save to your database.
            </p>
          </div>
        </TabsContent>

        {/* HTML Output Tab */}
        <TabsContent value="html" className="space-y-4">
          <div className="rounded-lg border p-4">
            <h2 className="mb-4 text-xl font-semibold">
              HTML Output (Generated from JSON)
            </h2>
            <pre className="bg-muted max-h-96 overflow-auto rounded-md p-4 text-sm">
              {htmlOutput || "// No HTML generated yet. Save content first."}
            </pre>
            <p className="text-muted-foreground mt-4 text-sm">
              This HTML is generated from JSON using{" "}
              <code>lexicalJsonToHtmlSync()</code>
            </p>
          </div>
        </TabsContent>
      </Tabs>

      {/* Info Section */}
      <div className="bg-muted rounded-lg p-6">
        <h3 className="mb-2 text-lg font-semibold">💡 How it works</h3>
        <ul className="text-muted-foreground space-y-2 text-sm">
          <li>
            ✅ <strong>Editor Tab:</strong> Full editing experience with all
            features
          </li>
          <li>
            ✅ <strong>Viewer Tab:</strong> Read-only HTML render (for blog
            posts, articles)
          </li>
          <li>
            ✅ <strong>JSON Tab:</strong> Raw JSON format (save this to
            database)
          </li>
          <li>
            ✅ <strong>HTML Tab:</strong> Converted HTML (optional: save for
            faster display)
          </li>
          <li>
            💾 <strong>Save Content:</strong> Simulates saving to database
          </li>
          <li>
            📂 <strong>Load Content:</strong> Simulates loading from database
          </li>
        </ul>
      </div>

      {/* Code Example */}
      <div className="rounded-lg border p-6">
        <h3 className="mb-4 text-lg font-semibold">📝 Code Example</h3>
        <pre className="bg-muted overflow-auto rounded-md p-4 text-xs">
          {`// Save to database
const handleSave = async (json: SerializedEditorState) => {
  const html = lexicalJsonToHtmlSync(json)

  await fetch('/api/content', {
    method: 'POST',
    body: JSON.stringify({
      content_json: json,  // for editing
      content_html: html,  // for display
    }),
  })
}

// Load from database and display in editor
<Editor
  editorSerializedState={dataFromDB.content_json}
  onSerializedChange={handleSave}
/>

// Or display as read-only HTML
<EditorViewer content={dataFromDB.content_json} />`}
        </pre>
      </div>
    </div>
  )
}
