import { LEVELS } from '../bot/engine.js'

// What the start screen says about each opponent.
export const OPPONENTS = {
  bot500: {
    name: LEVELS.bot500.person,
    rating: String(LEVELS.bot500.rating),
    quote: 'Hi! I just learned how the knight moves. Be nice!',
  },
  bot1500: {
    name: LEVELS.bot1500.person,
    rating: String(LEVELS.bot1500.rating),
    quote: 'I play at the chess club every Thursday. Ready?',
  },
  bot2000: {
    name: LEVELS.bot2000.person,
    rating: String(LEVELS.bot2000.rating),
    quote: 'Sixty years of chess. Show me what you have got.',
  },
  human: {
    name: 'Friend',
    rating: '1 v 1',
    quote: 'Two players, one screen. Take turns moving!',
  },
}
