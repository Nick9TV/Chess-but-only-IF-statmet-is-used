import { test } from 'node:test'
import assert from 'node:assert/strict'
import { initialPosition, isLegalMove, makeMove } from '../src/logic/rules.js'
import { moveToText } from '../src/logic/notation.js'

function sq(name) {
  return (8 - Number(name[1])) * 8 + (name.charCodeAt(0) - 97)
}

// Plays moves like 'e2-e4' or 'g7-h8=N' and returns what each one is written as.
function notate(position, moves) {
  let p = position
  const out = []
  for (const m of moves) {
    const [squares, promo = 'Q'] = m.split('=')
    const [from, to] = squares.split('-')
    assert.ok(isLegalMove(p, sq(from), sq(to)), `illegal: ${m}`)
    out.push(moveToText(p, sq(from), sq(to), promo))
    p = makeMove(p, sq(from), sq(to), promo)
  }
  return out
}

function setup(pieces, turn = 'w') {
  const board = new Array(64).fill('')
  for (const [name, piece] of Object.entries(pieces)) {
    board[sq(name)] = piece
  }
  return { board, turn, castling: { wK: false, wQ: false, bK: false, bQ: false }, enPassant: -1 }
}

test('pawn, piece moves, captures and castling', () => {
  assert.deepEqual(
    notate(initialPosition(), ['e2-e4', 'd7-d5', 'e4-d5', 'g8-f6', 'g1-f3', 'f6-d5', 'f1-c4', 'e7-e6', 'e1-g1']),
    ['e4', 'd5', 'exd5', 'Nf6', 'Nf3', 'Nxd5', 'Bc4', 'e6', 'O-O'],
  )
})

test("check and mate signs (fool's mate)", () => {
  assert.deepEqual(notate(initialPosition(), ['f2-f3', 'e7-e5', 'g2-g4', 'd8-h4']), ['f3', 'e5', 'g4', 'Qh4#'])
  assert.deepEqual(notate(initialPosition(), ['e2-e4', 'f7-f6', 'd1-h5']), ['e4', 'f6', 'Qh5+'])
})

test('en passant and promotion', () => {
  assert.deepEqual(
    notate(initialPosition(), ['e2-e4', 'a7-a6', 'e4-e5', 'f7-f5', 'e5-f6', 'a6-a5', 'f6-g7', 'a5-a4', 'g7-h8=N']),
    ['e4', 'a6', 'e5', 'f5', 'exf6', 'a5', 'fxg7', 'a4', 'gxh8=N'],
  )
})

test('queen side castling', () => {
  const p = setup({ e1: 'wK', a1: 'wR', h8: 'bK' })
  p.castling.wQ = true
  assert.deepEqual(notate(p, ['e1-c1']), ['O-O-O'])
})

test('two knights that can reach the same square', () => {
  const p = setup({ b1: 'wN', f3: 'wN', e1: 'wK', h8: 'bK' })
  assert.deepEqual(notate(p, ['b1-d2']), ['Nbd2'])
  const rooks = setup({ a1: 'wR', a5: 'wR', h1: 'wK', h8: 'bK' })
  assert.deepEqual(notate(rooks, ['a1-a3']), ['R1a3'])
})
