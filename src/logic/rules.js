import { colorOf, movePiece, otherColor } from './board.js'
import { canMove } from './moves.js'

// Where is the king of this colour? Looks at squares 0..63 one by one, with recursion.
export function findKing(board, color, index) {
  if (index === 64) {
    return -1
  }
  if (board[index] === color + 'K') {
    return index
  }
  return findKing(board, color, index + 1)
}

// Can any piece of `byColor` capture on `square`?
export function isSquareAttacked(board, square, byColor, index) {
  if (index === 64) {
    return false
  }
  if (colorOf(board[index]) === byColor) {
    if (canMove(board, index, square)) {
      return true
    }
  }
  return isSquareAttacked(board, square, byColor, index + 1)
}

export function isInCheck(board, color) {
  const king = findKing(board, color, 0)
  if (king === -1) {
    return false
  }
  return isSquareAttacked(board, king, otherColor(color), 0)
}

// A move is legal if the piece can make it AND your own king is not in check afterwards.
export function isLegalMove(board, from, to) {
  if (!canMove(board, from, to)) {
    return false
  }
  const color = colorOf(board[from])
  const after = movePiece(board, from, to)
  if (isInCheck(after, color)) {
    return false
  }
  return true
}

// All legal target squares for the piece on `from`, as { square: true }.
export function legalTargets(board, from, to, targets) {
  if (to === 64) {
    return targets
  }
  if (isLegalMove(board, from, to)) {
    targets[to] = true
  }
  return legalTargets(board, from, to + 1, targets)
}

// Does the piece on `from` have at least one legal move? Tries every `to` square.
function pieceHasLegalMove(board, from, to) {
  if (to === 64) {
    return false
  }
  if (isLegalMove(board, from, to)) {
    return true
  }
  return pieceHasLegalMove(board, from, to + 1)
}

// Does `color` have at least one legal move anywhere on the board?
export function hasAnyLegalMove(board, color, from) {
  if (from === 64) {
    return false
  }
  if (colorOf(board[from]) === color) {
    if (pieceHasLegalMove(board, from, 0)) {
      return true
    }
  }
  return hasAnyLegalMove(board, color, from + 1)
}

// 'playing', 'check', 'checkmate' or 'stalemate' for the player whose turn it is.
export function gameStatus(board, turn) {
  const inCheck = isInCheck(board, turn)
  const canMoveAtAll = hasAnyLegalMove(board, turn, 0)

  if (!canMoveAtAll) {
    if (inCheck) {
      return 'checkmate'
    }
    return 'stalemate'
  }
  if (inCheck) {
    return 'check'
  }
  return 'playing'
}
