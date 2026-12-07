// Fast move generator for the bots. The game itself uses src/logic/rules.js,
// which checks every square; a bot looks at thousands of positions per move,
// so here each piece only walks the squares it can actually reach.
// Still only `if` statements and recursion.

import { colOf, colorOf, otherColor, rowOf } from '../logic/board.js'
import { findKing, makeMove } from '../logic/rules.js'

const KNIGHT_JUMPS = [[-2, -1], [-2, 1], [-1, -2], [-1, 2], [1, -2], [1, 2], [2, -1], [2, 1]]
const KING_STEPS = [[-1, -1], [-1, 0], [-1, 1], [0, -1], [0, 1], [1, -1], [1, 0], [1, 1]]
const ROOK_LINES = [[-1, 0], [1, 0], [0, -1], [0, 1]]
const BISHOP_LINES = [[-1, -1], [-1, 1], [1, -1], [1, 1]]

function onBoard(row, col) {
  if (row < 0) {
    return false
  }
  if (row > 7) {
    return false
  }
  if (col < 0) {
    return false
  }
  if (col > 7) {
    return false
  }
  return true
}

function pieceAt(board, row, col) {
  if (!onBoard(row, col)) {
    return ''
  }
  return board[row * 8 + col]
}

// ---------- Is a square attacked? ----------

function jumpHits(board, row, col, steps, i, attacker) {
  if (i === steps.length) {
    return false
  }
  if (pieceAt(board, row + steps[i][0], col + steps[i][1]) === attacker) {
    return true
  }
  return jumpHits(board, row, col, steps, i + 1, attacker)
}

// First piece met when walking from (row, col) in one direction.
function firstPiece(board, row, col, stepRow, stepCol) {
  const nextRow = row + stepRow
  const nextCol = col + stepCol
  if (!onBoard(nextRow, nextCol)) {
    return ''
  }
  const piece = board[nextRow * 8 + nextCol]
  if (piece !== '') {
    return piece
  }
  return firstPiece(board, nextRow, nextCol, stepRow, stepCol)
}

function lineHits(board, row, col, lines, i, slider, queen) {
  if (i === lines.length) {
    return false
  }
  const piece = firstPiece(board, row, col, lines[i][0], lines[i][1])
  if (piece === slider) {
    return true
  }
  if (piece === queen) {
    return true
  }
  return lineHits(board, row, col, lines, i + 1, slider, queen)
}

export function isAttacked(board, square, by) {
  const row = rowOf(square)
  const col = colOf(square)

  if (jumpHits(board, row, col, KNIGHT_JUMPS, 0, by + 'N')) {
    return true
  }
  if (jumpHits(board, row, col, KING_STEPS, 0, by + 'K')) {
    return true
  }

  // A white pawn attacks one row up, so it would stand one row below the square.
  let pawnRow = row + 1
  if (by === 'b') {
    pawnRow = row - 1
  }
  if (pieceAt(board, pawnRow, col - 1) === by + 'P') {
    return true
  }
  if (pieceAt(board, pawnRow, col + 1) === by + 'P') {
    return true
  }

  if (lineHits(board, row, col, ROOK_LINES, 0, by + 'R', by + 'Q')) {
    return true
  }
  if (lineHits(board, row, col, BISHOP_LINES, 0, by + 'B', by + 'Q')) {
    return true
  }
  return false
}

export function isKingAttacked(board, color) {
  const king = findKing(board, color, 0)
  if (king === -1) {
    return false
  }
  return isAttacked(board, king, otherColor(color))
}

// ---------- Moves for each piece ----------

function addMove(moves, board, from, to, promotion) {
  moves.push({ from, to, promotion, captured: board[to] })
}

function jumps(board, from, color, steps, i, moves) {
  if (i === steps.length) {
    return moves
  }
  const row = rowOf(from) + steps[i][0]
  const col = colOf(from) + steps[i][1]
  if (onBoard(row, col)) {
    const to = row * 8 + col
    if (colorOf(board[to]) !== color) {
      addMove(moves, board, from, to, 'Q')
    }
  }
  return jumps(board, from, color, steps, i + 1, moves)
}

function slide(board, from, color, row, col, stepRow, stepCol, moves) {
  const nextRow = row + stepRow
  const nextCol = col + stepCol
  if (!onBoard(nextRow, nextCol)) {
    return moves
  }
  const to = nextRow * 8 + nextCol
  const target = board[to]
  if (target === '') {
    addMove(moves, board, from, to, 'Q')
    return slide(board, from, color, nextRow, nextCol, stepRow, stepCol, moves)
  }
  if (colorOf(target) !== color) {
    addMove(moves, board, from, to, 'Q')
  }
  return moves
}

function slides(board, from, color, lines, i, moves) {
  if (i === lines.length) {
    return moves
  }
  slide(board, from, color, rowOf(from), colOf(from), lines[i][0], lines[i][1], moves)
  return slides(board, from, color, lines, i + 1, moves)
}

// A pawn reaching the last rank becomes a queen (or a knight, the only useful other choice).
function addPawnMove(moves, board, from, to) {
  if (rowOf(to) === 0) {
    addMove(moves, board, from, to, 'Q')
    addMove(moves, board, from, to, 'N')
    return
  }
  if (rowOf(to) === 7) {
    addMove(moves, board, from, to, 'Q')
    addMove(moves, board, from, to, 'N')
    return
  }
  addMove(moves, board, from, to, 'Q')
}

function pawnCapture(position, from, color, row, col, moves) {
  if (!onBoard(row, col)) {
    return
  }
  const to = row * 8 + col
  if (colorOf(position.board[to]) === otherColor(color)) {
    addPawnMove(moves, position.board, from, to)
    return
  }
  if (to === position.enPassant) {
    moves.push({ from, to, promotion: 'Q', captured: otherColor(color) + 'P' })
  }
}

function pawnMoves(position, from, color, moves) {
  const board = position.board
  let direction = -1
  let startRow = 6
  if (color === 'b') {
    direction = 1
    startRow = 1
  }

  const oneStep = from + direction * 8
  if (board[oneStep] === '') {
    addPawnMove(moves, board, from, oneStep)
    if (rowOf(from) === startRow) {
      const twoSteps = from + direction * 16
      if (board[twoSteps] === '') {
        addMove(moves, board, from, twoSteps, 'Q')
      }
    }
  }
  pawnCapture(position, from, color, rowOf(from) + direction, colOf(from) - 1, moves)
  pawnCapture(position, from, color, rowOf(from) + direction, colOf(from) + 1, moves)
  return moves
}

// Same rules as the game: rights left, rook in place, empty between, no check on the way.
function castlingMoves(position, from, color, moves) {
  const board = position.board
  const enemy = otherColor(color)
  let base = 56
  if (color === 'b') {
    base = 0
  }
  if (from !== base + 4) {
    return
  }
  if (isAttacked(board, from, enemy)) {
    return
  }

  if (position.castling[color + 'K']) {
    if (board[base + 7] === color + 'R') {
      if (board[base + 5] === '') {
        if (board[base + 6] === '') {
          if (!isAttacked(board, base + 5, enemy)) {
            if (!isAttacked(board, base + 6, enemy)) {
              addMove(moves, board, from, base + 6, 'Q')
            }
          }
        }
      }
    }
  }

  if (position.castling[color + 'Q']) {
    if (board[base] === color + 'R') {
      if (board[base + 1] === '') {
        if (board[base + 2] === '') {
          if (board[base + 3] === '') {
            if (!isAttacked(board, base + 3, enemy)) {
              if (!isAttacked(board, base + 2, enemy)) {
                addMove(moves, board, from, base + 2, 'Q')
              }
            }
          }
        }
      }
    }
  }
}

function pieceMoves(position, from, moves) {
  const board = position.board
  const piece = board[from]
  const color = piece[0]
  const type = piece[1]

  if (type === 'P') {
    pawnMoves(position, from, color, moves)
  }
  if (type === 'N') {
    jumps(board, from, color, KNIGHT_JUMPS, 0, moves)
  }
  if (type === 'B') {
    slides(board, from, color, BISHOP_LINES, 0, moves)
  }
  if (type === 'R') {
    slides(board, from, color, ROOK_LINES, 0, moves)
  }
  if (type === 'Q') {
    slides(board, from, color, ROOK_LINES, 0, moves)
    slides(board, from, color, BISHOP_LINES, 0, moves)
  }
  if (type === 'K') {
    jumps(board, from, color, KING_STEPS, 0, moves)
    castlingMoves(position, from, color, moves)
  }
}

function allPieceMoves(position, from, moves) {
  if (from === 64) {
    return moves
  }
  if (colorOf(position.board[from]) === position.turn) {
    pieceMoves(position, from, moves)
  }
  return allPieceMoves(position, from + 1, moves)
}

// Keeps the moves that don't leave your own king in check,
// and remembers the position after each one (the search needs it anyway).
function keepLegal(position, moves, i, legal, onlyCaptures) {
  if (i === moves.length) {
    return legal
  }
  const move = moves[i]
  let wanted = true
  if (onlyCaptures) {
    if (move.captured === '') {
      wanted = false
    }
  }
  if (wanted) {
    const next = makeMove(position, move.from, move.to, move.promotion)
    if (!isKingAttacked(next.board, position.turn)) {
      move.next = next
      legal.push(move)
    }
  }
  return keepLegal(position, moves, i + 1, legal, onlyCaptures)
}

export function legalMoves(position) {
  return keepLegal(position, allPieceMoves(position, 0, []), 0, [], false)
}

export function legalCaptures(position) {
  return keepLegal(position, allPieceMoves(position, 0, []), 0, [], true)
}
