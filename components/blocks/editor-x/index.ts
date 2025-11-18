import dynamic from "next/dynamic"

// Main editor components
export { Editor } from "./editor"

// EditorViewer with dynamic import for better SSR handling
export const EditorViewer = dynamic(
  () => import("./editor-viewer").then((mod) => mod.EditorViewer),
  { ssr: false }
)

// Direct export (use this if you don't need SSR safety)
export { EditorViewer as EditorViewerDirect } from "./editor-viewer"

// Utilities
export { lexicalJsonToHtml, lexicalJsonToHtmlSync } from "./utils/json-to-html"

// Types (re-export from lexical for convenience)
export type { SerializedEditorState, EditorState } from "lexical"
