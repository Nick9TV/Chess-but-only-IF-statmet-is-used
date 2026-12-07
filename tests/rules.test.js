import { test } from 'node:test'
import assert from 'node:assert/strict'
import { initialBoard, movePiece } from '../src/logic/board.js'
import { gameStatus, isInCheck, isLegalMove, legalTargets } from '../src/logic/rules.js'

function sq(name) {
  return (8 - Number(name[1])) * 8 + (name.charCodeAt(0) - 97)
}

function play(board, moves) {
  let b = board
  for (const m of moves) {
    const [from, to] = m.split('-')
    assert.ok(isLegalMove(b, sq(from), sq(to)), `illegal: ${m}`)
    b = movePiece(b, sq(from), sq(to))
  }
  return b
}

function emptyBoard() {
  return new Array(64).fill('')
}

test('start position is just playing', () => {
  assert.equal(gameStatus(initialBoard(), 'w'), 'playing')
})

test("fool's mate is checkmate", () => {
  const b = play(initialBoard(), ['f2-f3', 'e7-e5', 'g2-g4', 'd8-h4'])
  assert.equal(gameStatus(b, 'w'), 'checkmate')
})

test("scholar's mate is checkmate", () => {
  const b = play(initialBoard(), ['e2-e4', 'e7-e5', 'f1-c4', 'b8-c6', 'd1-h5', 'g8-f6', 'h5-f7'])
  assert.equal(gameStatus(b, 'b'), 'checkmate')
})

test('check that can be answered is just check', () => {
  const b = play(initialBoard(), ['e2-e4', 'f7-f6', 'd1-h5'])
  assert.equal(gameStatus(b, 'b'), 'check')
  // Only g7-g6 blocks; the king can't go anywhere else.
  assert.deepEqual(Object.keys(legalTargets(b, sq('g7'), 0, {})), [String(sq('g6'))])
})

test('pinned piece cannot move', () => {
  const b = emptyBoard()
  b[sq('e1')] = 'wK'
  b[sq('e2')] = 'wR'
  b[sq('e8')] = 'bR'
  b[sq('a8')] = 'bK'
  assert.equal(isLegalMove(b, sq('e2'), sq('d2')), false)
  assert.equal(isLegalMove(b, sq('e2'), sq('e5')), true)
})

test('king cannot walk into check', () => {
  const b = emptyBoard()
  b[sq('e1')] = 'wK'
  b[sq('d8')] = 'bR'
  b[sq('h8')] = 'bK'
  assert.equal(isLegalMove(b, sq('e1'), sq('d1')), false)
  assert.equal(isLegalMove(b, sq('e1'), sq('f1')), true)
})

test('stalemate', () => {
  const b = emptyBoard()
  b[sq('h8')] = 'bK'
  b[sq('f7')] = 'wK'
  b[sq('g6')] = 'wQ'
  assert.equal(isInCheck(b, 'b'), false)
  assert.equal(gameStatus(b, 'b'), 'stalemate')
})
