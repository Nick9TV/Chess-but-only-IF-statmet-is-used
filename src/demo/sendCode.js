import { SNIPPETS } from '../codeSnippets.js'

// Tells the page that shows this game in an <iframe> which code just ran,
// so it can display it next to the game.
// Does nothing when the game is opened on its own (not in a frame).
export function sendCode(codeEvent) {
  if (codeEvent === null) {
    return
  }
  if (window.parent === window) {
    return
  }

  const snippet = SNIPPETS[codeEvent.snippet]
  let line = 0
  if (snippet.lines[codeEvent.line] !== undefined) {
    line = snippet.lines[codeEvent.line]
  }

  window.parent.postMessage(
    {
      source: 'mikotech-demo',
      type: 'code',
      title: codeEvent.title,
      code: snippet.code,
      line,
    },
    '*',
  )
}
