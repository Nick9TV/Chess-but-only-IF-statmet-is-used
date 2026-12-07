import { colOf, fileLetter, rankNumber, rowOf } from './board.js'
import { gameStatus, isLegalMove, makeMove } from './rules.js'

export function squareName(index) {
  return fileLetter(colOf(index)) + rankNumber(rowOf(index))
}

function abs(x) {
  if (x < 0) {
    return -x
  }
  return x
}

// If two knights (or rooks...) can both reach `to`, chess notation adds the file or rank
// of the one that moved, like "Nbd2". This looks for such a twin, square by square.
// Returns { found, sameFile, sameRank }.
function findTwins(position, from, to, index, result) {
  if (index === 64) {
    return result
  }
  if (index !== from) {
    if (position.board[index] === position.board[from]) {
      if (isLegalMove(position, index, to)) {
        result.found = true
        if (colOf(index) === colOf(from)) {
          result.sameFile = true
        }
        if (rowOf(index) === rowOf(from)) {
          result.sameRank = true
        }
      }
    }
  }
  return findTwins(position, from, to, index + 1, result)
}

function disambiguation(position, from, to) {
  const twins = findTwins(position, from, to, 0, { found: false, sameFile: false, sameRank: false })
  if (!twins.found) {
    return ''
  }
  if (!twins.sameFile) {
    return fileLetter(colOf(from))
  }
  if (!twins.sameRank) {
    return rankNumber(rowOf(from))
  }
  return squareName(from)
}

// Standard chess notation for a move, e.g. "e4", "Nf3", "exd5", "O-O", "e8=Q+", "Qh4#".
// Must be called with the position BEFORE the move.
export function moveToText(position, from, to, promotion) {
  const piece = position.board[from]
  const type = piece[1]
  let text = ''

  let isCapture = false
  if (position.board[to] !== '') {
    isCapture = true
  }

  if (type === 'K') {
    if (abs(to - from) === 2) {
      if (to > from) {
        text = 'O-O'
      }
      if (to < from) {
        text = 'O-O-O'
      }
    }
  }

  if (text === '') {
    if (type === 'P') {
      // A pawn moving diagonally is always a capture (also en passant).
      if (colOf(from) !== colOf(to)) {
        isCapture = true
        text = fileLetter(colOf(from))
      }
    }
    if (type !== 'P') {
      text = type + disambiguation(position, from, to)
    }
    if (isCapture) {
      text = text + 'x'
    }
    text = text + squareName(to)
    if (type === 'P') {
      if (rowOf(to) === 0) {
        text = text + '=' + promotion
      }
      if (rowOf(to) === 7) {
        text = text + '=' + promotion
      }
    }
  }

  const status = gameStatus(makeMove(position, from, to, promotion))
  if (status === 'check') {
    text = text + '+'
  }
  if (status === 'checkmate') {
    text = text + '#'
  }
  return text
}
