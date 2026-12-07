import { chooseMove } from './engine.js'

// Runs in the background, so the page doesn't freeze while a bot thinks.
self.onmessage = (event) => {
  const move = chooseMove(event.data.position, event.data.level)
  self.postMessage({ id: event.data.id, move })
}
