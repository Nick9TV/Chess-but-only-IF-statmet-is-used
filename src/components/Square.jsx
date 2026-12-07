import { colOf, fileLetter, isLightSquare, pieceSymbol, rankNumber, rowOf } from '../logic/board.js'

function Square({ index, piece, isSelected, isTarget, isChecked, onClick }) {
  const row = rowOf(index)
  const col = colOf(index)

  let className = 'square dark'
  if (isLightSquare(index)) {
    className = 'square light'
  }
  if (isSelected) {
    className = className + ' selected'
  }
  if (isChecked) {
    className = className + ' in-check'
  }

  let pieceClass = 'piece'
  if (piece[0] === 'w') {
    pieceClass = 'piece white'
  }
  if (piece[0] === 'b') {
    pieceClass = 'piece black'
  }

  // Dot on empty squares you can move to, ring on pieces you can capture.
  let marker = null
  if (isTarget) {
    if (piece === '') {
      marker = <span className="move-dot" />
    }
    if (piece !== '') {
      marker = <span className="capture-ring" />
    }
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
      {marker}
    </div>
  )
}

export default Square
