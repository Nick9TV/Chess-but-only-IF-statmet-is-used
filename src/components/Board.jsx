import Square from './Square.jsx'

// No .map() allowed, so the 64 squares are rendered with recursion:
// draw square number `place`, then ask for the rest, and stop with an `if` at 64.
// When the board is flipped (you play Black), the squares are drawn in reverse order.
function renderSquares(props, place, squares) {
  if (place === 64) {
    return squares
  }

  let index = place
  if (props.flipped) {
    index = 63 - place
  }

  let isSelected = false
  if (index === props.selected) {
    isSelected = true
  }

  let isTarget = false
  if (props.targets[index] === true) {
    isTarget = true
  }

  let isChecked = false
  if (index === props.checkedKing) {
    isChecked = true
  }

  let isLastMove = false
  if (props.lastMove !== null) {
    if (index === props.lastMove.from) {
      isLastMove = true
    }
    if (index === props.lastMove.to) {
      isLastMove = true
    }
  }

  squares.push(
    <Square
      key={index}
      index={index}
      piece={props.board[index]}
      isSelected={isSelected}
      isTarget={isTarget}
      isChecked={isChecked}
      isLastMove={isLastMove}
      flipped={props.flipped}
      onClick={() => props.onSquareClick(index)}
    />,
  )
  return renderSquares(props, place + 1, squares)
}

function Board(props) {
  return <div className="board">{renderSquares(props, 0, [])}</div>
}

export default Board
