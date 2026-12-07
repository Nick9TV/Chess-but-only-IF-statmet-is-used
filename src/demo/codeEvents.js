// Decides WHICH piece of code explains what the game just did,
// e.g. "the knight moved 2 rows and 1 column, so this `if` let it through".
// Every function returns an event { title, snippet, line } (or null) for sendCode().

import { colOf, rowOf } from '../logic/board.js'
import { LEVELS, MATE } from '../bot/engine.js'
import { canMove } from '../logic/moves.js'
import {
  followsPieceRules,
  gameStatus,
  isCastling,
  isEnPassant,
  isLegalMove,
  isPromotion,
} from '../logic/rules.js'

function abs(x) {
  if (x < 0) {
    return -x
  }
  return x
}

// "ruch skoczka", "ruch wieży"... Polish needs the genitive form.
function pieceGenitive(type) {
  if (type === 'P') { return 'pionka' }
  if (type === 'N') { return 'skoczka' }
  if (type === 'B') { return 'gońca' }
  if (type === 'R') { return 'wieży' }
  if (type === 'Q') { return 'hetmana' }
  if (type === 'K') { return 'króla' }
  return 'figury'
}

function pieceNominative(type) {
  if (type === 'Q') { return 'hetmana' }
  if (type === 'R') { return 'wieżę' }
  if (type === 'B') { return 'gońca' }
  if (type === 'N') { return 'skoczka' }
  return 'figurę'
}

function event(title, snippet, line) {
  return { title, snippet, line }
}

// The main rule of each piece (shown when the piece is picked up).
function mainSnippet(type) {
  if (type === 'P') { return event('', 'pawnStep', 'oneStep') }
  if (type === 'N') { return event('', 'knight', 'oneRowTwoCols') }
  if (type === 'B') { return event('', 'bishop', 'diagonal') }
  if (type === 'R') { return event('', 'rook', 'sameRow') }
  if (type === 'Q') { return event('', 'queen', 'likeRook') }
  return event('', 'king', 'oneSquare')
}

// Which `if` inside the piece's rule decided about this move?
function pieceRule(board, from, to) {
  const type = board[from][1]
  const rowDiff = rowOf(to) - rowOf(from)
  const rowDist = abs(rowDiff)
  const colDist = abs(colOf(to) - colOf(from))
  const allowed = canMove(board, from, to)

  if (type === 'P') {
    if (colDist !== 0) {
      if (board[to] === '') {
        return event('', 'pawnCapture', 'needsPiece')
      }
      return event('', 'pawnCapture', 'diagonal')
    }
    if (rowDist === 2) {
      if (allowed) {
        return event('', 'pawnDouble', 'twoSteps')
      }
      return event('', 'pawnDouble', 'notOnStart')
    }
    if (board[to] !== '') {
      return event('', 'pawnStep', 'blocked')
    }
    return event('', 'pawnStep', 'oneStep')
  }

  if (type === 'N') {
    if (rowDist === 1) {
      if (colDist === 2) {
        return event('', 'knight', 'oneRowTwoCols')
      }
    }
    if (rowDist === 2) {
      if (colDist === 1) {
        return event('', 'knight', 'twoRowsOneCol')
      }
    }
    return event('', 'knight', 'notAnL')
  }

  if (type === 'K') {
    if (allowed) {
      return event('', 'king', 'oneSquare')
    }
    return event('', 'king', 'tooFar')
  }

  // Rook, bishop and queen slide: right direction but not allowed = something is in the way.
  let straight = false
  if (rowDist === 0) {
    straight = true
  }
  if (colDist === 0) {
    straight = true
  }
  let diagonal = false
  if (rowDist === colDist) {
    diagonal = true
  }

  let rightDirection = false
  if (type === 'R') {
    if (straight) {
      rightDirection = true
    }
  }
  if (type === 'B') {
    if (diagonal) {
      rightDirection = true
    }
  }
  if (type === 'Q') {
    if (straight) {
      rightDirection = true
    }
    if (diagonal) {
      rightDirection = true
    }
  }
  if (rightDirection) {
    if (!allowed) {
      return event('blocked', 'path', 'blocked')
    }
  }

  if (type === 'R') {
    if (rowDist === 0) {
      return event('', 'rook', 'sameRow')
    }
    if (colDist === 0) {
      return event('', 'rook', 'sameCol')
    }
    return event('', 'rook', 'notStraight')
  }
  if (type === 'B') {
    if (diagonal) {
      return event('', 'bishop', 'diagonal')
    }
    return event('', 'bishop', 'notDiagonal')
  }
  if (straight) {
    return event('', 'queen', 'likeRook')
  }
  return event('', 'queen', 'likeBishop')
}

// A piece was picked up: the game now checks where it can go.
export function describeSelection(position, square) {
  const type = position.board[square][1]
  const result = mainSnippet(type)
  result.title = 'Sprawdzam ruchy ' + pieceGenitive(type)
  return result
}

// The player tried to move `from` -> `to`. Explains why it is (or isn't) allowed.
export function describeAttempt(position, from, to) {
  const type = position.board[from][1]
  const name = pieceGenitive(type)

  if (!followsPieceRules(position, from, to)) {
    const rule = pieceRule(position.board, from, to)
    if (rule.title === 'blocked') {
      rule.title = 'Droga ' + name + ' jest zablokowana'
      return rule
    }
    rule.title = 'Niedozwolony ruch ' + name
    return rule
  }

  if (!isLegalMove(position, from, to)) {
    return event('Ten ruch zostawiłby króla w szachu', 'kingSafety', 'kingInCheck')
  }

  if (isCastling(position, from, to)) {
    if (colOf(to) === 6) {
      return event('Roszada krótka', 'castlingShort', 'rights')
    }
    return event('Roszada długa', 'castlingLong', 'rights')
  }

  if (isEnPassant(position, from, to)) {
    return event('Bicie w przelocie', 'enPassant', 'rightSquare')
  }

  const rule = pieceRule(position.board, from, to)
  rule.title = 'Sprawdzam ruch ' + name
  return rule
}

// A pawn reached the last rank and became `pieceType`.
export function describePromotion(position, from, to, pieceType) {
  if (!isPromotion(position, from, to)) {
    return null
  }
  let line = 'rank8'
  if (rowOf(to) === 7) {
    line = 'rank1'
  }
  return event('Promocja pionka na ' + pieceNominative(pieceType), 'promotion', line)
}

// After a move: is it check, mate or stalemate for the player to move now?
export function describeStatus(position) {
  const status = gameStatus(position)
  if (status === 'check') {
    return event('Szach!', 'status', 'check')
  }
  if (status === 'checkmate') {
    // The player to move is mated, so the other side wins.
    let winner = 'białe'
    if (position.turn === 'w') {
      winner = 'czarne'
    }
    return event('Mat! Wygrywają ' + winner, 'status', 'checkmate')
  }
  if (status === 'stalemate') {
    return event('Pat — remis', 'status', 'stalemate')
  }
  return null
}

// "1 posunięcie", "3 posunięcia", "5 posunięć": Polish plural, with ifs of course.
function movesWord(count) {
  if (count === 1) {
    return 'posunięcie'
  }
  const lastDigit = count % 10
  const lastTwo = count % 100
  if (lastDigit >= 2) {
    if (lastDigit <= 4) {
      if (lastTwo < 12) {
        return 'posunięcia'
      }
      if (lastTwo > 14) {
        return 'posunięcia'
      }
    }
  }
  return 'posunięć'
}

// The bot just chose `move` (from src/bot/engine.js chooseMove).
export function describeBotMove(levelName, move) {
  const name = LEVELS[levelName].name
  if (move.reason === 'random') {
    return event(name + ' gra losowy ruch', 'botRandom', 'random')
  }
  if (move.score > MATE - 1000) {
    return event(name + ' widzi mata!', 'botMate', 'mate')
  }
  return event(name + ' sprawdza ' + move.depth + ' ' + movesWord(move.depth) + ' naprzód', 'botSearch', 'cutoff')
}
