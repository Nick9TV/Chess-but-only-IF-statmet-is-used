// Decides WHICH piece of code explains what the game just did,
// e.g. "the knight moved 2 rows and 1 column, so this `if` let it through".
// Every function returns an event { title, snippet, line } (or null) for sendCode().
// `title` is in both languages: { pl: 'Sprawdzam ruch skoczka', en: 'Checking knight move' }.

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
import { bothLanguages, pieceWords } from '../i18n.js'

function abs(x) {
  if (x < 0) {
    return -x
  }
  return x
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

// Fills in the piece name ("skoczka" / "knight") in a title.
function titleWithPiece(key, type, form) {
  const words = pieceWords(type, form)
  return bothLanguages(key, { pl: { piece: words.pl }, en: { piece: words.en } })
}

// A piece was picked up: the game now checks where it can go.
export function describeSelection(position, square) {
  const type = position.board[square][1]
  const result = mainSnippet(type)
  result.title = titleWithPiece('checkingMoves', type, 'whose')
  return result
}

// The player tried to move `from` -> `to`. Explains why it is (or isn't) allowed.
export function describeAttempt(position, from, to) {
  const type = position.board[from][1]

  if (!followsPieceRules(position, from, to)) {
    const rule = pieceRule(position.board, from, to)
    if (rule.title === 'blocked') {
      rule.title = titleWithPiece('pathBlocked', type, 'whose')
      return rule
    }
    rule.title = titleWithPiece('illegalMove', type, 'whose')
    return rule
  }

  if (!isLegalMove(position, from, to)) {
    return event(bothLanguages('kingInCheck'), 'kingSafety', 'kingInCheck')
  }

  if (isCastling(position, from, to)) {
    if (colOf(to) === 6) {
      return event(bothLanguages('castleShort'), 'castlingShort', 'rights')
    }
    return event(bothLanguages('castleLong'), 'castlingLong', 'rights')
  }

  if (isEnPassant(position, from, to)) {
    return event(bothLanguages('enPassant'), 'enPassant', 'rightSquare')
  }

  const rule = pieceRule(position.board, from, to)
  rule.title = titleWithPiece('checkingMove', type, 'whose')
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
  return event(titleWithPiece('promotion', pieceType, 'into'), 'promotion', line)
}

// After a move: is it check, mate or stalemate for the player to move now?
export function describeStatus(position) {
  const status = gameStatus(position)
  if (status === 'check') {
    return event(bothLanguages('check'), 'status', 'check')
  }
  if (status === 'checkmate') {
    // The player to move is mated, so the other side wins.
    let winner = { pl: 'białe', en: 'White' }
    if (position.turn === 'w') {
      winner = { pl: 'czarne', en: 'Black' }
    }
    const values = { pl: { color: winner.pl }, en: { color: winner.en } }
    return event(bothLanguages('checkmate', values), 'status', 'checkmate')
  }
  if (status === 'stalemate') {
    return event(bothLanguages('stalemate'), 'status', 'stalemate')
  }
  return null
}

// "1 posunięcie", "3 posunięcia", "5 posunięć": Polish plural, with ifs of course.
function polishMovesWord(count) {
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

function englishMovesWord(count) {
  if (count === 1) {
    return 'move'
  }
  return 'moves'
}

// The bot just chose `move` (from src/bot/engine.js chooseMove).
export function describeBotMove(levelName, move) {
  const name = LEVELS[levelName].name
  const byName = { pl: { name }, en: { name } }
  if (move.reason === 'random') {
    return event(bothLanguages('botRandom', byName), 'botRandom', 'random')
  }
  if (move.score > MATE - 1000) {
    return event(bothLanguages('botMate', byName), 'botMate', 'mate')
  }
  const values = {
    pl: { name, count: move.depth + ' ' + polishMovesWord(move.depth) },
    en: { name, count: move.depth + ' ' + englishMovesWord(move.depth) },
  }
  return event(bothLanguages('botSearch', values), 'botSearch', 'cutoff')
}
