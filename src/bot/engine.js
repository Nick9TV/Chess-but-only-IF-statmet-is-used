// The bots: they look a few moves ahead (alpha-beta search) and pick the best move.
// Like the rest of the game: only `if` statements, repetition is done with recursion.

import { rowOf } from '../logic/board.js'
import { VALUE, evaluateBoard } from './evaluate.js'
import { isKingAttacked, legalCaptures, legalMoves } from './generate.js'

export const MATE = 100000
const INFINITY = 1000000

// The three bots. Strength comes from how deep they look, how much they add
// random "noise" to their judgement, and how often a weak bot just plays anything.
export const LEVELS = {
  bot500: {
    name: 'Staś (500)', person: 'Staś', rating: 500,
    randomMoveChance: 0.45, maxDepth: 1, captureDepth: 0, noise: 150, thinkMs: 500,
  },
  bot1500: {
    name: 'Ola (1500)', person: 'Ola', rating: 1500,
    randomMoveChance: 0, maxDepth: 3, captureDepth: 4, noise: 30, thinkMs: 1500,
  },
  bot2000: {
    name: 'Zenon (2000)', person: 'Zenon', rating: 2000,
    randomMoveChance: 0, maxDepth: 6, captureDepth: 8, noise: 4, thinkMs: 2500,
  },
}

function randomBetween(min, max) {
  return min + Math.random() * (max - min)
}

// ---------- judging a position ----------

// Score for the player to move (positive = good for them), plus a bit of noise.
function scoreFor(position, search) {
  let score = evaluateBoard(position.board)
  if (position.turn === 'b') {
    score = -score
  }
  if (search.noise > 0) {
    score = score + randomBetween(-search.noise, search.noise)
  }
  return score
}

// ---------- trying good moves first (makes the search much faster) ----------

function moveOrder(board, move) {
  let order = 0
  if (move.captured !== '') {
    // Take the biggest piece with the smallest one first.
    order = 1000 + 10 * VALUE[move.captured[1]] - VALUE[board[move.from][1]]
  }
  if (board[move.from][1] === 'P') {
    if (rowOf(move.to) === 0) {
      order = order + 900
    }
    if (rowOf(move.to) === 7) {
      order = order + 900
    }
  }
  return order
}

function insertByOrder(sorted, move, i) {
  if (i === sorted.length) {
    sorted.push(move)
    return
  }
  if (move.order > sorted[i].order) {
    sorted.splice(i, 0, move)
    return
  }
  insertByOrder(sorted, move, i + 1)
}

function sortMoves(board, moves, i, sorted) {
  if (i === moves.length) {
    return sorted
  }
  moves[i].order = moveOrder(board, moves[i])
  insertByOrder(sorted, moves[i], 0)
  return sortMoves(board, moves, i + 1, sorted)
}

function orderedMoves(position) {
  return sortMoves(position.board, legalMoves(position), 0, [])
}

// ---------- the search ----------

function timeIsUp(search) {
  search.nodes = search.nodes + 1
  if (search.nodes % 1024 === 0) {
    if (Date.now() > search.deadline) {
      search.stopped = true
    }
  }
  return search.stopped
}

// At the end of the search, keep looking at captures only, so the bot doesn't
// stop right in the middle of an exchange and think it is a piece up.
function captures(position, alpha, beta, depth, search) {
  if (timeIsUp(search)) {
    return 0
  }
  const standPat = scoreFor(position, search)
  if (standPat >= beta) {
    return beta
  }
  let best = alpha
  if (standPat > best) {
    best = standPat
  }
  if (depth === 0) {
    return best
  }
  const moves = sortMoves(position.board, legalCaptures(position), 0, [])
  return captureList(moves, 0, best, beta, depth, search)
}

function captureList(moves, i, alpha, beta, depth, search) {
  if (i === moves.length) {
    return alpha
  }
  const score = -captures(moves[i].next, -beta, -alpha, depth - 1, search)
  if (score >= beta) {
    return beta
  }
  let best = alpha
  if (score > best) {
    best = score
  }
  return captureList(moves, i + 1, best, beta, depth, search)
}

function negamax(position, depth, alpha, beta, ply, search) {
  if (timeIsUp(search)) {
    return 0
  }
  if (depth === 0) {
    return captures(position, alpha, beta, search.captureDepth, search)
  }

  const moves = orderedMoves(position)
  if (moves.length === 0) {
    // No moves: checkmate (sooner is worse) or stalemate (a draw).
    if (isKingAttacked(position.board, position.turn)) {
      return -MATE + ply
    }
    return 0
  }
  return tryMoves(moves, 0, depth, alpha, beta, ply, search)
}

function tryMoves(moves, i, depth, alpha, beta, ply, search) {
  if (i === moves.length) {
    return alpha
  }
  const score = -negamax(moves[i].next, depth - 1, -beta, -alpha, ply + 1, search)
  if (score >= beta) {
    return beta // the opponent would never allow this line
  }
  let best = alpha
  if (score > best) {
    best = score
  }
  return tryMoves(moves, i + 1, depth, best, beta, ply, search)
}

// Top level: like tryMoves, but remembers WHICH move was best.
function searchRoot(moves, i, depth, alpha, result, search) {
  if (i === moves.length) {
    return result
  }
  const score = -negamax(moves[i].next, depth - 1, -INFINITY, -alpha, 1, search)
  if (search.stopped) {
    return result
  }
  if (score > alpha) {
    return searchRoot(moves, i + 1, depth, score, { move: moves[i], score }, search)
  }
  return searchRoot(moves, i + 1, depth, alpha, result, search)
}

// The best move from the last search goes first next time.
function bestFirst(moves, best, i, list) {
  if (i === moves.length) {
    return list
  }
  if (moves[i] !== best) {
    list.push(moves[i])
  }
  return bestFirst(moves, best, i + 1, list)
}

// Look 1 move ahead, then 2, then 3... until the time is up or maxDepth is reached.
function deepen(moves, depth, best, search) {
  if (depth > search.maxDepth) {
    return best
  }
  let ordered = moves
  if (best !== null) {
    ordered = bestFirst(moves, best.move, 0, [best.move])
  }
  const result = searchRoot(ordered, 0, depth, -INFINITY, null, search)
  if (search.stopped) {
    return best
  }
  if (result === null) {
    return best
  }
  result.depth = depth
  // Found a forced mate: no need to look further.
  if (result.score > MATE - 1000) {
    return result
  }
  return deepen(moves, depth + 1, result, search)
}

function pickRandom(moves) {
  return moves[Math.floor(Math.random() * moves.length)]
}

function answer(move, reason, depth, score) {
  return { from: move.from, to: move.to, promotion: move.promotion, reason, depth, score }
}

// Returns the bot's move { from, to, promotion, reason, depth, score }, or null if it has none.
export function chooseMove(position, levelName) {
  const level = LEVELS[levelName]
  const moves = orderedMoves(position)
  if (moves.length === 0) {
    return null
  }

  // Weak bot: sometimes it just plays any legal move.
  if (Math.random() < level.randomMoveChance) {
    return answer(pickRandom(moves), 'random', 0, 0)
  }

  const search = {
    nodes: 0,
    stopped: false,
    deadline: Date.now() + level.thinkMs,
    maxDepth: level.maxDepth,
    captureDepth: level.captureDepth,
    noise: level.noise,
  }
  const best = deepen(moves, 1, null, search)
  if (best === null) {
    return answer(pickRandom(moves), 'random', 0, 0)
  }
  return answer(best.move, 'search', best.depth, best.score)
}
