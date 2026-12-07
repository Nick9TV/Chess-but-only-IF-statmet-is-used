import { colOf, colorOf, rowOf } from './board.js'

// Math.abs? Nah, we have an if for that.
function abs(x) {
  if (x < 0) {
    return -x
  }
  return x
}

// Returns -1, 0 or 1. Used to know which way a rook/bishop/queen is sliding.
function sign(x) {
  if (x > 0) {
    return 1
  }
  if (x < 0) {
    return -1
  }
  return 0
}

// Walks one step at a time from (row, col) towards (toRow, toCol)
// and checks that every square in between is empty. Recursion instead of a loop.
function isPathClear(board, row, col, toRow, toCol, stepRow, stepCol) {
  const nextRow = row + stepRow
  const nextCol = col + stepCol
  if (nextRow === toRow) {
    if (nextCol === toCol) {
      return true
    }
  }
  if (board[nextRow * 8 + nextCol] !== '') {
    return false
  }
  return isPathClear(board, nextRow, nextCol, toRow, toCol, stepRow, stepCol)
}

function canSlide(board, from, to) {
  const fromRow = rowOf(from)
  const fromCol = colOf(from)
  const toRow = rowOf(to)
  const toCol = colOf(to)
  return isPathClear(board, fromRow, fromCol, toRow, toCol, sign(toRow - fromRow), sign(toCol - fromCol))
}

function canPawnMove(board, from, to, color) {
  let direction = -1
  let startRow = 6
  if (color === 'b') {
    direction = 1
    startRow = 1
  }

  const rowDiff = rowOf(to) - rowOf(from)
  const colDiff = colOf(to) - colOf(from)

  // Straight ahead: only onto empty squares.
  if (colDiff === 0) {
    if (rowDiff === direction) {
      if (board[to] === '') {
        return true
      }
      return false
    }
    if (rowDiff === 2 * direction) {
      if (rowOf(from) === startRow) {
        if (board[from + direction * 8] === '') {
          if (board[to] === '') {
            return true
          }
        }
      }
    }
    return false
  }

  // Diagonal: only when capturing.
  if (abs(colDiff) === 1) {
    if (rowDiff === direction) {
      if (board[to] !== '') {
        return true
      }
    }
  }
  return false
}

function canKnightMove(rowDist, colDist) {
  if (rowDist === 1) {
    if (colDist === 2) {
      return true
    }
  }
  if (rowDist === 2) {
    if (colDist === 1) {
      return true
    }
  }
  return false
}

function canKingMove(rowDist, colDist) {
  if (rowDist <= 1) {
    if (colDist <= 1) {
      return true
    }
  }
  return false
}

function canRookMove(board, from, to, rowDist, colDist) {
  if (rowDist === 0) {
    return canSlide(board, from, to)
  }
  if (colDist === 0) {
    return canSlide(board, from, to)
  }
  return false
}

function canBishopMove(board, from, to, rowDist, colDist) {
  if (rowDist === colDist) {
    return canSlide(board, from, to)
  }
  return false
}

// Can the piece on `from` move to `to` following the basic piece rules?
// (Check, castling, en passant and promotion come in later stages.)
export function canMove(board, from, to) {
  const piece = board[from]
  if (piece === '') {
    return false
  }
  if (from === to) {
    return false
  }

  const color = colorOf(piece)
  if (colorOf(board[to]) === color) {
    return false // can't capture your own piece
  }

  const type = piece[1]
  const rowDist = abs(rowOf(to) - rowOf(from))
  const colDist = abs(colOf(to) - colOf(from))

  if (type === 'P') {
    return canPawnMove(board, from, to, color)
  }
  if (type === 'N') {
    return canKnightMove(rowDist, colDist)
  }
  if (type === 'K') {
    return canKingMove(rowDist, colDist)
  }
  if (type === 'R') {
    return canRookMove(board, from, to, rowDist, colDist)
  }
  if (type === 'B') {
    return canBishopMove(board, from, to, rowDist, colDist)
  }
  if (type === 'Q') {
    if (canRookMove(board, from, to, rowDist, colDist)) {
      return true
    }
    return canBishopMove(board, from, to, rowDist, colDist)
  }
  return false
}

// All squares the piece on `from` can move to, as an object like { 36: true, 44: true }.
// Checks every square 0..63 with recursion.
export function moveTargets(board, from, to, targets) {
  if (to === 64) {
    return targets
  }
  if (canMove(board, from, to)) {
    targets[to] = true
  }
  return moveTargets(board, from, to + 1, targets)
}
