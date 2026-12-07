// The board is an array of 64 squares.
// Index 0 is a8 (top-left), index 63 is h1 (bottom-right).
// Each square is '' (empty) or a two-letter piece code:
//   first letter = colour ('w' white, 'b' black)
//   second letter = type  ('K' king, 'Q' queen, 'R' rook, 'B' bishop, 'N' knight, 'P' pawn)

export function initialBoard() {
  return [
    'bR', 'bN', 'bB', 'bQ', 'bK', 'bB', 'bN', 'bR',
    'bP', 'bP', 'bP', 'bP', 'bP', 'bP', 'bP', 'bP',
    '', '', '', '', '', '', '', '',
    '', '', '', '', '', '', '', '',
    '', '', '', '', '', '', '', '',
    '', '', '', '', '', '', '', '',
    'wP', 'wP', 'wP', 'wP', 'wP', 'wP', 'wP', 'wP',
    'wR', 'wN', 'wB', 'wQ', 'wK', 'wB', 'wN', 'wR',
  ]
}

export function rowOf(index) {
  return Math.floor(index / 8)
}

export function colOf(index) {
  return index % 8
}

export function isLightSquare(index) {
  if ((rowOf(index) + colOf(index)) % 2 === 0) {
    return true
  }
  return false
}

// Both colours use the solid glyphs; CSS paints white pieces white.
export function pieceSymbol(piece) {
  if (piece === 'wK') { return '♚' }
  if (piece === 'wQ') { return '♛' }
  if (piece === 'wR') { return '♜' }
  if (piece === 'wB') { return '♝' }
  if (piece === 'wN') { return '♞' }
  if (piece === 'wP') { return '♟' }
  if (piece === 'bK') { return '♚' }
  if (piece === 'bQ') { return '♛' }
  if (piece === 'bR') { return '♜' }
  if (piece === 'bB') { return '♝' }
  if (piece === 'bN') { return '♞' }
  if (piece === 'bP') { return '♟' }
  return ''
}

export function fileLetter(col) {
  if (col === 0) { return 'a' }
  if (col === 1) { return 'b' }
  if (col === 2) { return 'c' }
  if (col === 3) { return 'd' }
  if (col === 4) { return 'e' }
  if (col === 5) { return 'f' }
  if (col === 6) { return 'g' }
  if (col === 7) { return 'h' }
  return '?'
}

export function rankNumber(row) {
  return String(8 - row)
}

export function colorOf(piece) {
  if (piece === '') {
    return ''
  }
  return piece[0]
}

export function otherColor(color) {
  if (color === 'w') {
    return 'b'
  }
  return 'w'
}

// Returns a NEW board with the piece moved (no rules checked yet).
export function movePiece(board, from, to) {
  const next = board.slice()
  next[to] = next[from]
  next[from] = ''
  return next
}
