import Square from './Square.jsx'

// No .map() allowed, so the 64 squares are rendered with recursion:
// draw square `index`, then ask for the rest, and stop with an `if` at 64.
function renderSquares(props, index, squares) {
  if (index === 64) {
    return squares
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

  squares.push(
    <Square
      key={index}
      index={index}
      piece={props.board[index]}
      isSelected={isSelected}
      isTarget={isTarget}
      isChecked={isChecked}
      onClick={() => props.onSquareClick(index)}
    />,
  )
  return renderSquares(props, index + 1, squares)
}

function Board(props) {
  return <div className="board">{renderSquares(props, 0, [])}</div>
}

export default Board
