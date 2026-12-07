import Square from './Square.jsx'

// No .map() allowed, so the 64 squares are rendered with recursion:
// draw square `index`, then ask for the rest, and stop with an `if` at 64.
function renderSquares(board, index, squares) {
  if (index === 64) {
    return squares
  }
  squares.push(<Square key={index} index={index} piece={board[index]} />)
  return renderSquares(board, index + 1, squares)
}

function Board({ board }) {
  return <div className="board">{renderSquares(board, 0, [])}</div>
}

export default Board
