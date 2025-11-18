import { createHeadlessEditor } from "@lexical/headless"
import { $generateHtmlFromNodes } from "@lexical/html"
import type { SerializedEditorState } from "lexical"

import { editorTheme } from "@/components/editor/themes/editor-theme"

import { nodes } from "../nodes"

/**
 * Convert Lexical JSON (SerializedEditorState) to HTML string
 * @param json - Serialized editor state from database
 * @returns HTML string
 */
export async function lexicalJsonToHtml(
  json: SerializedEditorState
): Promise<string> {
  try {
    // Create a headless editor instance (no DOM needed)
    const editor = createHeadlessEditor({
      namespace: "JsonToHtml",
      theme: editorTheme,
      nodes,
      onError: (error: Error) => {
        console.error("Error converting JSON to HTML:", error)
        throw error
      },
    })

    // Set the editor state from JSON
    const editorState = editor.parseEditorState(JSON.stringify(json))
    editor.setEditorState(editorState)

    // Generate HTML from the editor state
    let html = ""
    editor.update(() => {
      html = $generateHtmlFromNodes(editor, null)
    })

    return html
  } catch (error) {
    console.error("Failed to convert Lexical JSON to HTML:", error)
    throw error
  }
}

/**
 * Synchronous version - Convert Lexical JSON to HTML (blocking)
 * Use this when you need immediate HTML without async
 * @param json - Serialized editor state from database
 * @returns HTML string
 */
export function lexicalJsonToHtmlSync(json: SerializedEditorState): string {
  try {
    const editor = createHeadlessEditor({
      namespace: "JsonToHtml",
      theme: editorTheme,
      nodes,
      onError: (error: Error) => {
        console.error("Error converting JSON to HTML:", error)
        throw error
      },
    })

    const editorState = editor.parseEditorState(JSON.stringify(json))
    editor.setEditorState(editorState)

    let html = ""
    editor.getEditorState().read(() => {
      html = $generateHtmlFromNodes(editor, null)
    })

    return html
  } catch (error) {
    console.error("Failed to convert Lexical JSON to HTML:", error)
    return "<p>Error rendering content</p>"
  }
}
