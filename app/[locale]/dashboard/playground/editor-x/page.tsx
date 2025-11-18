"use client";

import { useState } from "react";
import { SerializedEditorState } from "lexical";

import { Editor, EditorViewer } from "@/components/blocks/editor-x";
import { lexicalJsonToHtmlSync } from "@/components/blocks/editor-x/utils/json-to-html";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

export const initialValue = {
  root: {
    children: [
      {
        children: [
          {
            detail: 0,
            format: 0,
            mode: "normal",
            style: "",
            text: "",
            type: "text",
            version: 1,
          },
        ],
        direction: "ltr",
        format: "",
        indent: 0,
        type: "paragraph",
        version: 1,
      },
    ],
    direction: "ltr",
    format: "",
    indent: 0,
    type: "root",
    version: 1,
  },
} as unknown as SerializedEditorState;

export default function EditorPage() {
  const [editorContent, setEditorContent] =
    useState<SerializedEditorState>(initialValue);
  const [savedContent, setSavedContent] =
    useState<SerializedEditorState | null>(null);
  const [htmlOutput, setHtmlOutput] = useState<string>("");

  // Handle content changes
  const handleContentChange = (json: SerializedEditorState) => {
    setEditorContent(json);
  };

  // Simulate save to database
  const handleSave = () => {
    if (editorContent) {
      setSavedContent(editorContent);
      const html = lexicalJsonToHtmlSync(editorContent);
      setHtmlOutput(html);
      console.log("Saved JSON:", editorContent);
      console.log("Generated HTML:", html);
      alert("✅ Content saved! Check console for JSON and HTML output");
    }
  };

  return (
    <div className="space-y-4">
      <div className="mb-6">
        <h1 className="text-3xl font-bold">Lexical Editor - Demo</h1>
        <p className="text-muted-foreground mt-2">
          Full-featured rich text editor with JSON/HTML output
        </p>
      </div>

      {/* Action Buttons */}
      <div className="flex flex-wrap gap-2">
        <Button onClick={handleSave} variant="default">
          💾 Save & Generate HTML
        </Button>
      </div>

      {/* Tabs */}
      <Tabs defaultValue="editor" className="w-full">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="editor">✏️ Editor</TabsTrigger>
          <TabsTrigger value="viewer">👁️ HTML Viewer</TabsTrigger>
          <TabsTrigger value="json">📄 JSON</TabsTrigger>
          <TabsTrigger value="html">🔖 HTML Code</TabsTrigger>
        </TabsList>

        <TabsContent value="editor" className="mt-4">
          <Editor
            editorSerializedState={editorContent}
            onSerializedChange={handleContentChange}
          />
        </TabsContent>

        <TabsContent value="viewer" className="mt-4">
          <div className="rounded-lg border p-6">
            {savedContent ? (
              <EditorViewer content={savedContent} />
            ) : (
              <div className="text-muted-foreground text-center">
                <p>No saved content yet.</p>
                <p className="text-sm">
                  Write something and click {`"Save & Generate HTML"`}
                </p>
              </div>
            )}
          </div>
        </TabsContent>

        <TabsContent value="json" className="mt-4">
          <div className="rounded-lg border p-4">
            <h3 className="mb-2 font-semibold">JSON (Save to Database)</h3>
            <pre className="bg-muted max-h-96 overflow-auto rounded-md p-4 text-xs">
              {JSON.stringify(editorContent, null, 2)}
            </pre>
          </div>
        </TabsContent>

        <TabsContent value="html" className="mt-4">
          <div className="rounded-lg border p-4">
            <h3 className="mb-2 font-semibold">HTML Output</h3>
            <pre className="bg-muted max-h-96 overflow-auto rounded-md p-4 text-xs">
              {htmlOutput || "// Save content first to see HTML output"}
            </pre>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}
