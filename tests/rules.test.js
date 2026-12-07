import { test } from 'node:test'
import assert from 'node:assert/strict'
import {
  gameStatus,
  initialPosition,
  isInCheck,
  isLegalMove,
  isPromotion,
  legalTargets,
  makeMove,
} from '../src/logic/rules.js'

function sq(name) {
  return (8 - Number(name[1])) * 8 + (name.charCodeAt(0) - 97)
}

// Plays moves like 'e2-e4' (optionally 'e7-e8=N') and fails on an illegal one.
function play(position, moves) {
  let p = position
  for (const m of moves) {
    const [squares, promo = 'Q'] = m.split('=')
    const [from, to] = squares.split('-')
    assert.ok(isLegalMove(p, sq(from), sq(to)), `illegal: ${m}`)
    p = makeMove(p, sq(from), sq(to), promo)
  }
  return p
}

// A position with only the given pieces, e.g. { e1: 'wK', e8: 'bK' }.
function setup(pieces, turn = 'w', castling = { wK: false, wQ: false, bK: false, bQ: false }) {
  const board = new Array(64).fill('')
  for (const [name, piece] of Object.entries(pieces)) {
    board[sq(name)] = piece
  }
  return { board, turn, castling, enPassant: -1 }
}

// ---------- check, mate, stalemate ----------

test('start position is just playing', () => {
  assert.equal(gameStatus(initialPosition()), 'playing')
})

test("fool's mate is checkmate", () => {
  const p = play(initialPosition(), ['f2-f3', 'e7-e5', 'g2-g4', 'd8-h4'])
  assert.equal(gameStatus(p), 'checkmate')
})

test("scholar's mate is checkmate", () => {
  const p = play(initialPosition(), ['e2-e4', 'e7-e5', 'f1-c4', 'b8-c6', 'd1-h5', 'g8-f6', 'h5-f7'])
  assert.equal(gameStatus(p), 'checkmate')
})

test('check that can be answered is just check', () => {
  const p = play(initialPosition(), ['e2-e4', 'f7-f6', 'd1-h5'])
  assert.equal(gameStatus(p), 'check')
  assert.deepEqual(Object.keys(legalTargets(p, sq('g7'), 0, {})), [String(sq('g6'))])
})

test('cannot move the opponent pieces', () => {
  assert.equal(isLegalMove(initialPosition(), sq('e7'), sq('e5')), false)
})

test('pinned piece cannot move', () => {
  const p = setup({ e1: 'wK', e2: 'wR', e8: 'bR', a8: 'bK' })
  assert.equal(isLegalMove(p, sq('e2'), sq('d2')), false)
  assert.equal(isLegalMove(p, sq('e2'), sq('e5')), true)
})

test('king cannot walk into check', () => {
  const p = setup({ e1: 'wK', d8: 'bR', h8: 'bK' })
  assert.equal(isLegalMove(p, sq('e1'), sq('d1')), false)
  assert.equal(isLegalMove(p, sq('e1'), sq('f1')), true)
})

test('king cannot step next to an enemy pawn attack', () => {
  const p = setup({ e1: 'wK', e3: 'bP', a8: 'bK' })
  assert.equal(isLegalMove(p, sq('e1'), sq('d2')), false)
  assert.equal(isLegalMove(p, sq('e1'), sq('e2')), true)
})

test('stalemate', () => {
  const p = setup({ h8: 'bK', f7: 'wK', g6: 'wQ' }, 'b')
  assert.equal(isInCheck(p.board, 'b'), false)
  assert.equal(gameStatus(p), 'stalemate')
})

// ---------- castling ----------

const allRights = { wK: true, wQ: true, bK: true, bQ: true }

test('castling both sides moves the rook too', () => {
  const p = setup({ e1: 'wK', a1: 'wR', h1: 'wR', e8: 'bK' }, 'w', allRights)
  assert.equal(isLegalMove(p, sq('e1'), sq('g1')), true)
  assert.equal(isLegalMove(p, sq('e1'), sq('c1')), true)
  const short = makeMove(p, sq('e1'), sq('g1'), 'Q')
  assert.equal(short.board[sq('g1')], 'wK')
  assert.equal(short.board[sq('f1')], 'wR')
  assert.equal(short.board[sq('h1')], '')
  const long = makeMove(p, sq('e1'), sq('c1'), 'Q')
  assert.equal(long.board[sq('c1')], 'wK')
  assert.equal(long.board[sq('d1')], 'wR')
  assert.equal(long.board[sq('a1')], '')
})

test('black can castle too', () => {
  const p = setup({ e8: 'bK', h8: 'bR', e1: 'wK' }, 'b', allRights)
  const after = makeMove(p, sq('e8'), sq('g8'), 'Q')
  assert.equal(after.board[sq('g8')], 'bK')
  assert.equal(after.board[sq('f8')], 'bR')
})

test('no castling out of, through or into check', () => {
  const inCheck = setup({ e1: 'wK', h1: 'wR', e8: 'bR', a8: 'bK' }, 'w', allRights)
  assert.equal(isLegalMove(inCheck, sq('e1'), sq('g1')), false)
  const through = setup({ e1: 'wK', h1: 'wR', f8: 'bR', a8: 'bK' }, 'w', allRights)
  assert.equal(isLegalMove(through, sq('e1'), sq('g1')), false)
  const into = setup({ e1: 'wK', h1: 'wR', g8: 'bR', a8: 'bK' }, 'w', allRights)
  assert.equal(isLegalMove(into, sq('e1'), sq('g1')), false)
  const pawn = setup({ e1: 'wK', h1: 'wR', g2: 'bP', a8: 'bK' }, 'w', allRights)
  assert.equal(isLegalMove(pawn, sq('e1'), sq('g1')), false)
})

test('no castling through pieces', () => {
  const p = setup({ e1: 'wK', a1: 'wR', b1: 'wN', e8: 'bK' }, 'w', allRights)
  assert.equal(isLegalMove(p, sq('e1'), sq('c1')), false)
})

test('castling rights are lost after the king or rook moves', () => {
  let p = setup({ e1: 'wK', a1: 'wR', h1: 'wR', e8: 'bK' }, 'w', allRights)
  p = play(p, ['h1-h2', 'e8-e7', 'h2-h1', 'e7-e8'])
  assert.equal(isLegalMove(p, sq('e1'), sq('g1')), false)
  assert.equal(isLegalMove(p, sq('e1'), sq('c1')), true)
  p = play(p, ['e1-e2', 'e8-e7', 'e2-e1', 'e7-e8'])
  assert.equal(isLegalMove(p, sq('e1'), sq('c1')), false)
})

test('castling works in a real game', () => {
  const p = play(initialPosition(), ['e2-e4', 'e7-e5', 'g1-f3', 'b8-c6', 'f1-c4', 'g8-f6', 'e1-g1'])
  assert.equal(p.board[sq('g1')], 'wK')
  assert.equal(p.board[sq('f1')], 'wR')
})

// ---------- en passant ----------

test('en passant right after the two-square move', () => {
  const p = play(initialPosition(), ['e2-e4', 'a7-a6', 'e4-e5', 'd7-d5'])
  assert.equal(isLegalMove(p, sq('e5'), sq('d6')), true)
  const after = makeMove(p, sq('e5'), sq('d6'), 'Q')
  assert.equal(after.board[sq('d6')], 'wP')
  assert.equal(after.board[sq('d5')], '', 'captured pawn is removed')
})

test('en passant is gone one move later', () => {
  const p = play(initialPosition(), ['e2-e4', 'a7-a6', 'e4-e5', 'd7-d5', 'h2-h3', 'h7-h6'])
  assert.equal(isLegalMove(p, sq('e5'), sq('d6')), false)
})

// ---------- promotion ----------

test('promotion to queen or knight', () => {
  const p = setup({ a7: 'wP', e1: 'wK', h8: 'bK' })
  assert.equal(isPromotion(p, sq('a7'), sq('a8')), true)
  assert.equal(makeMove(p, sq('a7'), sq('a8'), 'Q').board[sq('a8')], 'wQ')
  assert.equal(makeMove(p, sq('a7'), sq('a8'), 'N').board[sq('a8')], 'wN')
})

test('black promotes on rank 1', () => {
  const p = setup({ b2: 'bP', e8: 'bK', h1: 'wK' }, 'b')
  assert.equal(makeMove(p, sq('b2'), sq('b1'), 'R').board[sq('b1')], 'bR')
})
