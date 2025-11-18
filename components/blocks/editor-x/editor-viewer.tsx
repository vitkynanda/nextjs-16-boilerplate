"use client"

import { useMemo } from "react"
import type { SerializedEditorState } from "lexical"

import { lexicalJsonToHtmlSync } from "./utils/json-to-html"

interface EditorViewerProps {
  /** Serialized editor state from database */
  content: SerializedEditorState
  /** Optional className for styling */
  className?: string
}

/**
 * EditorViewerImpl - Internal implementation
 * Display Lexical content as HTML (read-only)
 */
function EditorViewerImpl({ content, className = "" }: EditorViewerProps) {
  // Use useMemo to avoid re-rendering on every render
  const { html, error } = useMemo(() => {
    try {
      const htmlContent = lexicalJsonToHtmlSync(content)
      return { html: htmlContent, error: null }
    } catch (err) {
      console.error("Error rendering editor content:", err)
      return { html: "", error: "Failed to render content" }
    }
  }, [content])

  if (error) {
    return (
      <div className="text-destructive rounded-md border border-destructive/50 bg-destructive/10 p-4">
        <p className="font-medium">Error</p>
        <p className="text-sm">{error}</p>
      </div>
    )
  }

  if (!html) {
    return (
      <div className="bg-muted animate-pulse rounded-md p-4">
        <div className="bg-muted-foreground/20 mb-2 h-4 rounded" />
        <div className="bg-muted-foreground/20 mb-2 h-4 w-5/6 rounded" />
        <div className="bg-muted-foreground/20 h-4 w-4/6 rounded" />
      </div>
    )
  }

  return (
    <div
      className={`prose prose-neutral dark:prose-invert max-w-none ${className}`}
      dangerouslySetInnerHTML={{ __html: html }}
    />
  )
}

// Export with display name for better debugging
EditorViewerImpl.displayName = "EditorViewer"

/**
 * EditorViewer - Display Lexical content as HTML (read-only)
 * Use this component to display saved editor content without the editor UI
 *
 * Note: This component uses Lexical headless editor internally
 */
export const EditorViewer = EditorViewerImpl
