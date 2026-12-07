import { colOf, colorOf, initialBoard, otherColor, rowOf } from './board.js'
import { canMove } from './moves.js'

// A "position" is everything needed to know what moves are legal:
//   board      – the 64 squares
//   turn       – 'w' or 'b'
//   castling   – which castlings are still allowed { wK, wQ, bK, bQ }
//   enPassant  – square a pawn can capture onto "in passing", or -1
export function initialPosition() {
  return {
    board: initialBoard(),
    turn: 'w',
    castling: { wK: true, wQ: true, bK: true, bQ: true },
    enPassant: -1,
  }
}

function abs(x) {
  if (x < 0) {
    return -x
  }
  return x
}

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

// Pawns attack diagonally even when the square is empty (matters for castling).
function pawnAttacks(from, to, color) {
  let direction = -1
  if (color === 'b') {
    direction = 1
  }
  if (rowOf(to) - rowOf(from) === direction) {
    if (abs(colOf(to) - colOf(from)) === 1) {
      return true
    }
  }
  return false
}

// Can any piece of `byColor` capture on `square`?
export function isSquareAttacked(board, square, byColor, index) {
  if (index === 64) {
    return false
  }
  const piece = board[index]
  if (colorOf(piece) === byColor) {
    if (piece[1] === 'P') {
      if (pawnAttacks(index, square, byColor)) {
        return true
      }
    }
    if (piece[1] !== 'P') {
      if (canMove(board, index, square)) {
        return true
      }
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

// ---------- Special moves ----------

// Castling: king on its start square moves two squares towards a rook that hasn't moved.
// Squares between must be empty, and the king may not be in check, pass through check
// or land in check.
export function isCastling(position, from, to) {
  const board = position.board
  const piece = board[from]
  if (piece[1] !== 'K') {
    return false
  }

  const color = colorOf(piece)
  const enemy = otherColor(color)
  let base = 56 // white's back rank starts at a1 = 56
  if (color === 'b') {
    base = 0 // black's back rank starts at a8 = 0
  }
  if (from !== base + 4) {
    return false
  }

  // King side: e -> g
  if (to === base + 6) {
    if (!position.castling[color + 'K']) {
      return false
    }
    if (board[base + 7] !== color + 'R') {
      return false
    }
    if (board[base + 5] !== '') {
      return false
    }
    if (board[base + 6] !== '') {
      return false
    }
    if (isSquareAttacked(board, base + 4, enemy, 0)) {
      return false
    }
    if (isSquareAttacked(board, base + 5, enemy, 0)) {
      return false
    }
    if (isSquareAttacked(board, base + 6, enemy, 0)) {
      return false
    }
    return true
  }

  // Queen side: e -> c
  if (to === base + 2) {
    if (!position.castling[color + 'Q']) {
      return false
    }
    if (board[base] !== color + 'R') {
      return false
    }
    if (board[base + 1] !== '') {
      return false
    }
    if (board[base + 2] !== '') {
      return false
    }
    if (board[base + 3] !== '') {
      return false
    }
    if (isSquareAttacked(board, base + 4, enemy, 0)) {
      return false
    }
    if (isSquareAttacked(board, base + 3, enemy, 0)) {
      return false
    }
    if (isSquareAttacked(board, base + 2, enemy, 0)) {
      return false
    }
    return true
  }

  return false
}

// En passant: a pawn captures diagonally onto the empty square an enemy pawn
// just skipped over with its two-square move.
export function isEnPassant(position, from, to) {
  const piece = position.board[from]
  if (piece[1] !== 'P') {
    return false
  }
  if (to !== position.enPassant) {
    return false
  }
  return pawnAttacks(from, to, colorOf(piece))
}

export function isPromotion(position, from, to) {
  const piece = position.board[from]
  if (piece[1] !== 'P') {
    return false
  }
  if (rowOf(to) === 0) {
    return true
  }
  if (rowOf(to) === 7) {
    return true
  }
  return false
}

// ---------- Making moves ----------

// Plays a move and returns the NEW position. `promotion` is 'Q', 'R', 'B' or 'N'.
export function makeMove(position, from, to, promotion) {
  const board = position.board.slice()
  const piece = board[from]
  const color = colorOf(piece)
  const type = piece[1]

  // En passant: the captured pawn is beside us, not on the target square.
  if (isEnPassant(position, from, to)) {
    board[rowOf(from) * 8 + colOf(to)] = ''
  }

  // Castling: move the rook over the king too.
  if (type === 'K') {
    if (abs(to - from) === 2) {
      if (to > from) {
        board[from + 1] = board[from + 3]
        board[from + 3] = ''
      }
      if (to < from) {
        board[from - 1] = board[from - 4]
        board[from - 4] = ''
      }
    }
  }

  board[to] = piece
  board[from] = ''

  if (isPromotion(position, from, to)) {
    board[to] = color + promotion
  }

  // Castling rights: lost when the king moves, or a rook moves / is captured.
  const castling = { ...position.castling }
  if (piece === 'wK') {
    castling.wK = false
    castling.wQ = false
  }
  if (piece === 'bK') {
    castling.bK = false
    castling.bQ = false
  }
  if (from === 63) { castling.wK = false }
  if (to === 63) { castling.wK = false }
  if (from === 56) { castling.wQ = false }
  if (to === 56) { castling.wQ = false }
  if (from === 7) { castling.bK = false }
  if (to === 7) { castling.bK = false }
  if (from === 0) { castling.bQ = false }
  if (to === 0) { castling.bQ = false }

  // A two-square pawn move leaves an en passant square behind it.
  let enPassant = -1
  if (type === 'P') {
    if (abs(to - from) === 16) {
      enPassant = (from + to) / 2
    }
  }

  return {
    board,
    turn: otherColor(position.turn),
    castling,
    enPassant,
  }
}

// ---------- Legal moves ----------

// Does the move follow the rules of the piece? (Normal moves, castling or en passant.)
export function followsPieceRules(position, from, to) {
  if (canMove(position.board, from, to)) {
    return true
  }
  if (isCastling(position, from, to)) {
    return true
  }
  if (isEnPassant(position, from, to)) {
    return true
  }
  return false
}

// Legal = it's your piece, the move follows the rules, and your king is safe afterwards.
export function isLegalMove(position, from, to) {
  const piece = position.board[from]
  if (colorOf(piece) !== position.turn) {
    return false
  }
  if (!followsPieceRules(position, from, to)) {
    return false
  }

  // Your own king may not be left in check.
  const after = makeMove(position, from, to, 'Q')
  if (isInCheck(after.board, position.turn)) {
    return false
  }
  return true
}

// All legal target squares for the piece on `from`, as { square: true }.
export function legalTargets(position, from, to, targets) {
  if (to === 64) {
    return targets
  }
  if (isLegalMove(position, from, to)) {
    targets[to] = true
  }
  return legalTargets(position, from, to + 1, targets)
}

function pieceHasLegalMove(position, from, to) {
  if (to === 64) {
    return false
  }
  if (isLegalMove(position, from, to)) {
    return true
  }
  return pieceHasLegalMove(position, from, to + 1)
}

export function hasAnyLegalMove(position, from) {
  if (from === 64) {
    return false
  }
  if (colorOf(position.board[from]) === position.turn) {
    if (pieceHasLegalMove(position, from, 0)) {
      return true
    }
  }
  return hasAnyLegalMove(position, from + 1)
}

// 'playing', 'check', 'checkmate' or 'stalemate' for the player whose turn it is.
export function gameStatus(position) {
  const inCheck = isInCheck(position.board, position.turn)
  const canMoveAtAll = hasAnyLegalMove(position, 0)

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
