// Real pieces of the game's code, shown on the website next to the game.
// Each one is copied word for word from src/logic/ or src/bot/ (only the indentation is removed).
// `npm test` (tests/snippets.test.js) fails if a snippet no longer matches the real code,
// so after changing the game logic, update the snippet here too.
//
// `lines` = names for lines of `code` that can be highlighted (counted from 0).

export const SNIPPETS = {
  pawnStep: {
    file: 'src/logic/moves.js',
    code: `// Straight ahead: only onto empty squares.
if (colDiff === 0) {
  if (rowDiff === direction) {
    if (board[to] === '') {
      return true
    }
    return false
  }`,
    lines: { oneStep: 2, blocked: 3 },
  },
  pawnDouble: {
    file: 'src/logic/moves.js',
    code: `if (rowDiff === 2 * direction) {
  if (rowOf(from) === startRow) {
    if (board[from + direction * 8] === '') {
      if (board[to] === '') {
        return true
      }
    }
  }
}
return false`,
    lines: { twoSteps: 0, notOnStart: 1 },
  },
  pawnCapture: {
    file: 'src/logic/moves.js',
    code: `// Diagonal: only when capturing.
if (abs(colDiff) === 1) {
  if (rowDiff === direction) {
    if (board[to] !== '') {
      return true
    }
  }
}
return false`,
    lines: { diagonal: 1, needsPiece: 3 },
  },
  knight: {
    file: 'src/logic/moves.js',
    code: `function canKnightMove(rowDist, colDist) {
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
}`,
    lines: { oneRowTwoCols: 1, twoRowsOneCol: 6, notAnL: 11 },
  },
  bishop: {
    file: 'src/logic/moves.js',
    code: `function canBishopMove(board, from, to, rowDist, colDist) {
  if (rowDist === colDist) {
    return canSlide(board, from, to)
  }
  return false
}`,
    lines: { diagonal: 1, notDiagonal: 4 },
  },
  rook: {
    file: 'src/logic/moves.js',
    code: `function canRookMove(board, from, to, rowDist, colDist) {
  if (rowDist === 0) {
    return canSlide(board, from, to)
  }
  if (colDist === 0) {
    return canSlide(board, from, to)
  }
  return false
}`,
    lines: { sameRow: 1, sameCol: 4, notStraight: 7 },
  },
  queen: {
    file: 'src/logic/moves.js',
    code: `if (type === 'Q') {
  if (canRookMove(board, from, to, rowDist, colDist)) {
    return true
  }
  return canBishopMove(board, from, to, rowDist, colDist)
}`,
    lines: { likeRook: 1, likeBishop: 4 },
  },
  king: {
    file: 'src/logic/moves.js',
    code: `function canKingMove(rowDist, colDist) {
  if (rowDist <= 1) {
    if (colDist <= 1) {
      return true
    }
  }
  return false
}`,
    lines: { oneSquare: 1, tooFar: 6 },
  },
  path: {
    file: 'src/logic/moves.js',
    code: `function isPathClear(board, row, col, toRow, toCol, stepRow, stepCol) {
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
}`,
    lines: { reached: 3, blocked: 8 },
  },
  kingSafety: {
    file: 'src/logic/rules.js',
    code: `// Your own king may not be left in check.
const after = makeMove(position, from, to, 'Q')
if (isInCheck(after.board, position.turn)) {
  return false
}
return true`,
    lines: { kingInCheck: 2 },
  },
  castlingShort: {
    file: 'src/logic/rules.js',
    code: `if (!position.castling[color + 'K']) {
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
}`,
    lines: { rights: 0 },
  },
  castlingLong: {
    file: 'src/logic/rules.js',
    code: `if (!position.castling[color + 'Q']) {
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
}`,
    lines: { rights: 0 },
  },
  enPassant: {
    file: 'src/logic/rules.js',
    code: `export function isEnPassant(position, from, to) {
  const piece = position.board[from]
  if (piece[1] !== 'P') {
    return false
  }
  if (to !== position.enPassant) {
    return false
  }
  return pawnAttacks(from, to, colorOf(piece))
}`,
    lines: { rightSquare: 5 },
  },
  promotion: {
    file: 'src/logic/rules.js',
    code: `export function isPromotion(position, from, to) {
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
}`,
    lines: { rank8: 5, rank1: 8 },
  },
  status: {
    file: 'src/logic/rules.js',
    code: `const inCheck = isInCheck(position.board, position.turn)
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
return 'playing'`,
    lines: { checkmate: 4, stalemate: 7, check: 9 },
  },
  botRandom: {
    file: 'src/bot/engine.js',
    code: `// Weak bot: sometimes it just plays any legal move.
if (Math.random() < level.randomMoveChance) {
  return answer(pickRandom(moves), 'random', 0, 0)
}`,
    lines: { random: 1 },
  },
  botSearch: {
    file: 'src/bot/engine.js',
    code: `function tryMoves(moves, i, depth, alpha, beta, ply, search) {
  if (i === moves.length) {
    return alpha
  }
  const score = -negamax(moves[i].next, depth - 1, -beta, -alpha, ply + 1, search)
  if (score >= beta) {
    return beta // the opponent would never allow this line
  }
  let best = alpha
  if (score > best) {
    best = score
  }
  return tryMoves(moves, i + 1, depth, best, beta, ply, search)
}`,
    lines: { cutoff: 5, better: 9 },
  },
  botMate: {
    file: 'src/bot/engine.js',
    code: `if (moves.length === 0) {
  // No moves: checkmate (sooner is worse) or stalemate (a draw).
  if (isKingAttacked(position.board, position.turn)) {
    return -MATE + ply
  }
  return 0
}`,
    lines: { mate: 2 },
  },
}
