import { test } from 'node:test'
import assert from 'node:assert/strict'
import { initialBoard, movePiece } from '../src/logic/board.js'
import { canMove, moveTargets } from '../src/logic/moves.js'

// Square index from a name like 'e2'.
function sq(name) {
  const col = name.charCodeAt(0) - 97
  const row = 8 - Number(name[1])
  return row * 8 + col
}

function emptyBoard() {
  return new Array(64).fill('')
}

function targetNames(board, from) {
  const t = moveTargets(board, sq(from), 0, {})
  return Object.keys(t)
    .map(Number)
    .map((i) => String.fromCharCode(97 + (i % 8)) + (8 - Math.floor(i / 8)))
    .sort()
}

test('pawns: one or two steps from the start, blocked by pieces', () => {
  const b = initialBoard()
  assert.deepEqual(targetNames(b, 'e2'), ['e3', 'e4'])
  assert.deepEqual(targetNames(b, 'd7'), ['d5', 'd6'])
  const blocked = movePiece(b, sq('g8'), sq('e3'))
  assert.deepEqual(targetNames(blocked, 'e2'), [])
})

test('pawns capture diagonally only', () => {
  const b = emptyBoard()
  b[sq('e4')] = 'wP'
  b[sq('d5')] = 'bP'
  b[sq('e5')] = 'bN'
  assert.deepEqual(targetNames(b, 'e4'), ['d5'])
})

test('knights jump', () => {
  assert.deepEqual(targetNames(initialBoard(), 'g1'), ['f3', 'h3'])
})

test('no moves for blocked pieces at the start', () => {
  const b = initialBoard()
  for (const s of ['a1', 'c1', 'd1', 'e1', 'h8']) {
    assert.deepEqual(targetNames(b, s), [], s)
  }
})

test('rook slides until blocked and can capture', () => {
  const b = emptyBoard()
  b[sq('d4')] = 'wR'
  b[sq('d6')] = 'bP'
  b[sq('f4')] = 'wP'
  assert.deepEqual(targetNames(b, 'd4'), ['a4', 'b4', 'c4', 'd1', 'd2', 'd3', 'd5', 'd6', 'e4'])
})

test('bishop and queen', () => {
  const b = emptyBoard()
  b[sq('c1')] = 'wB'
  assert.deepEqual(targetNames(b, 'c1'), ['a3', 'b2', 'd2', 'e3', 'f4', 'g5', 'h6'])
  const q = emptyBoard()
  q[sq('a1')] = 'wQ'
  q[sq('a2')] = 'wP'
  q[sq('b1')] = 'wP'
  assert.deepEqual(targetNames(q, 'a1'), ['b2', 'c3', 'd4', 'e5', 'f6', 'g7', 'h8'])
})

test('king moves one square', () => {
  const b = emptyBoard()
  b[sq('e1')] = 'wK'
  assert.deepEqual(targetNames(b, 'e1'), ['d1', 'd2', 'e2', 'f1', 'f2'])
})

test('cannot capture own piece', () => {
  const b = initialBoard()
  assert.equal(canMove(b, sq('d1'), sq('d2')), false)
})
