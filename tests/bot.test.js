import { test } from 'node:test'
import assert from 'node:assert/strict'
import { initialPosition, isLegalMove, makeMove } from '../src/logic/rules.js'
import { legalMoves } from '../src/bot/generate.js'
import { chooseMove } from '../src/bot/engine.js'
import { describeBotMove } from '../src/demo/codeEvents.js'

const sq = (n) => (8 - Number(n[1])) * 8 + (n.charCodeAt(0) - 97)

function play(moves) {
  let p = initialPosition()
  for (const m of moves) {
    const [from, to] = m.split('-')
    p = makeMove(p, sq(from), sq(to), 'Q')
  }
  return p
}

// Position from FEN notation (only what the game needs).
function fen(text) {
  const [rows, turn, castling, ep] = text.split(' ')
  const board = []
  for (const ch of rows.replace(/\//g, '')) {
    if (/\d/.test(ch)) board.push(...new Array(Number(ch)).fill(''))
    else board.push((ch === ch.toUpperCase() ? 'w' : 'b') + ch.toUpperCase())
  }
  return {
    board,
    turn,
    castling: { wK: castling.includes('K'), wQ: castling.includes('Q'), bK: castling.includes('k'), bQ: castling.includes('q') },
    enPassant: ep === '-' ? -1 : sq(ep),
  }
}

// Counts all move sequences of a given length: the standard way to test a move generator.
function perft(position, depth) {
  if (depth === 0) return 1
  return legalMoves(position).reduce((sum, m) => sum + perft(m.next, depth - 1), 0)
}

test('move generator: perft from the start position', () => {
  assert.deepEqual([1, 2, 3].map((d) => perft(initialPosition(), d)), [20, 400, 8902])
})

test('move generator: perft "Kiwipete" (castling, en passant, pins)', () => {
  const kiwi = fen('r3k2r/p1ppqpb1/bn2pnp1/3PN3/1p2P3/2N2Q1p/PPPBBPPP/R3K2R w KQkq -')
  assert.deepEqual([1, 2].map((d) => perft(kiwi, d)), [48, 2039])
})

test('move generator agrees with the game rules', () => {
  const p = fen('r3k2r/p1ppqpb1/bn2pnp1/3PN3/1p2P3/2N2Q1p/PPPBBPPP/R3K2R w KQkq -')
  for (const m of legalMoves(p)) assert.ok(isLegalMove(p, m.from, m.to))
})

test('every bot plays a legal move', () => {
  const p = play(['e2-e4', 'e7-e5', 'g1-f3', 'b8-c6'])
  for (const level of ['bot500', 'bot1500', 'bot2000']) {
    const m = chooseMove(p, level)
    assert.ok(isLegalMove(p, m.from, m.to), level)
  }
})

test('stronger bots find mate in one', () => {
  const p = play(['e2-e4', 'e7-e5', 'f1-c4', 'b8-c6', 'd1-h5', 'g8-f6'])
  for (const level of ['bot1500', 'bot2000']) {
    const m = chooseMove(p, level)
    assert.deepEqual([m.from, m.to], [sq('h5'), sq('f7')], level)
  }
})

test('stronger bots take a free queen', () => {
  const p = fen('4k3/8/8/3q4/8/8/8/3QK3 w - -')
  for (const level of ['bot1500', 'bot2000']) {
    const m = chooseMove(p, level)
    assert.deepEqual([m.from, m.to], [sq('d1'), sq('d5')], level)
  }
})

test('no moves = no answer', () => {
  const mated = play(['f2-f3', 'e7-e5', 'g2-g4', 'd8-h4'])
  assert.equal(chooseMove(mated, 'bot2000'), null)
})

test('code preview for bot moves', () => {
  assert.deepEqual(describeBotMove('bot500', { reason: 'random' }).title, {
    pl: 'Bot 500 gra losowy ruch',
    en: 'Bot 500 plays a random move',
  })
  assert.deepEqual(describeBotMove('bot1500', { reason: 'search', depth: 3, score: 20 }).title, {
    pl: 'Bot 1500 sprawdza 3 posunięcia naprzód',
    en: 'Bot 1500 looks 3 moves ahead',
  })
  assert.deepEqual(describeBotMove('bot2000', { reason: 'search', depth: 1, score: 20 }).title, {
    pl: 'Bot 2000 sprawdza 1 posunięcie naprzód',
    en: 'Bot 2000 looks 1 move ahead',
  })
  assert.equal(describeBotMove('bot2000', { reason: 'search', depth: 5, score: 20 }).title.pl, 'Bot 2000 sprawdza 5 posunięć naprzód')
  const mate = describeBotMove('bot2000', { reason: 'search', depth: 2, score: 99999 })
  assert.equal(mate.snippet, 'botMate')
  assert.equal(mate.title.en, 'Bot 2000 sees a checkmate!')
})
