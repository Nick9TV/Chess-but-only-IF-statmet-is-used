import { colOf, fileLetter, isLightSquare, pieceSymbol, rankNumber, rowOf } from '../logic/board.js'

function Square({ index, piece, isSelected, onClick }) {
  const row = rowOf(index)
  const col = colOf(index)

  let className = 'square dark'
  if (isLightSquare(index)) {
    className = 'square light'
  }
  if (isSelected) {
    className = className + ' selected'
  }

  let pieceClass = 'piece'
  if (piece[0] === 'w') {
    pieceClass = 'piece white'
  }
  if (piece[0] === 'b') {
    pieceClass = 'piece black'
  }

  // Coordinates: rank numbers on the left edge, file letters on the bottom edge.
  let rankLabel = null
  if (col === 0) {
    rankLabel = <span className="coord rank">{rankNumber(row)}</span>
  }

  let fileLabel = null
  if (row === 7) {
    fileLabel = <span className="coord file">{fileLetter(col)}</span>
  }

  return (
    <div className={className} onClick={onClick}>
      {rankLabel}
      {fileLabel}
      <span className={pieceClass}>{pieceSymbol(piece)}</span>
    </div>
  )
}

export default Square
